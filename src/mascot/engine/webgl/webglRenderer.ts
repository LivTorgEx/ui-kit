import type { WebglScissor } from "./webglFrame";
import { linkMascotProgram } from "./webglProgram";
import type { WebglMascotProgram, WebglUniforms } from "./webglUniforms";

/** EXT_disjoint_timer_query_webgl2 enums (the extension object is not typed in lib.dom). */
const TIME_ELAPSED_EXT = 0x88bf;
const GPU_DISJOINT_EXT = 0x8fbb;
/**
 * Time one draw in this many (four a second at 60 Hz): the stats show a smoothed value, so a
 * sample is enough, and the GPU readback stays off most frames.
 */
const TIMER_SAMPLE_EVERY = 15;
/** Weight of a new GPU time sample in the smoothed value. */
const TIMER_SMOOTHING = 0.3;

/**
 * One full-screen triangle with a mascot's SDF fragment shader, scissored to the pixels that
 * can show anything this frame. `create` returns null without WebGL2 or when the shader fails.
 */
export class MascotWebglRenderer<V4 extends string, V3 extends string, M3 extends string> {
  private readonly vec4Locations: (readonly [V4, WebGLUniformLocation])[] = [];
  private readonly vec3Locations: (readonly [V3, WebGLUniformLocation])[] = [];
  private readonly mat3Locations: (readonly [M3, WebGLUniformLocation])[] = [];
  private readonly resLocation: WebGLUniformLocation | null;
  private readonly originLocation: WebGLUniformLocation | null;
  private readonly uppLocation: WebGLUniformLocation | null;
  private readonly vao: WebGLVertexArrayObject;
  /** The one reusable timer query (null without the extension); `queryPending` while in flight. */
  private readonly query: WebGLQuery | null;
  private queryPending = false;
  private untilSample = 1;
  private gpuMs: number | null = null;
  /** Device pixels shaded by the last draw. */
  pixels = 0;

  private constructor(
    private readonly gl: WebGL2RenderingContext,
    private readonly glProgram: WebGLProgram,
    program: WebglMascotProgram<V4, V3, M3>,
  ) {
    const names = program.uniforms;
    for (const name of names.vec4) {
      const location = gl.getUniformLocation(glProgram, name);
      if (location !== null) this.vec4Locations.push([name, location]);
    }
    for (const name of names.vec3) {
      const location = gl.getUniformLocation(glProgram, name);
      if (location !== null) this.vec3Locations.push([name, location]);
    }
    for (const name of names.mat3) {
      const location = gl.getUniformLocation(glProgram, name);
      if (location !== null) this.mat3Locations.push([name, location]);
    }
    this.resLocation = gl.getUniformLocation(glProgram, "u_res");
    this.originLocation = gl.getUniformLocation(glProgram, "u_origin");
    this.uppLocation = gl.getUniformLocation(glProgram, "u_upp");
    this.vao = gl.createVertexArray();
    this.query =
      gl.getExtension("EXT_disjoint_timer_query_webgl2") === null ? null : gl.createQuery();
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.clearColor(0, 0, 0, 0);
  }

  static create<V4 extends string, V3 extends string, M3 extends string>(
    canvas: HTMLCanvasElement,
    program: WebglMascotProgram<V4, V3, M3>,
  ): MascotWebglRenderer<V4, V3, M3> | null {
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });
    if (gl === null || gl.isContextLost()) return null;
    const glProgram = linkMascotProgram(gl, program.vertex, program.fragment, program.label);
    if (glProgram !== null) return new MascotWebglRenderer(gl, glProgram, program);
    // No mascot without its shader: release the context now (browsers cap live contexts).
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return null;
  }

  draw(u: WebglUniforms<V4, V3, M3>, width: number, height: number, scissor: WebglScissor): void {
    const gl = this.gl;
    if (gl.isContextLost()) return;
    this.collectQuery();
    gl.viewport(0, 0, width, height);
    gl.disable(gl.SCISSOR_TEST);
    gl.clear(gl.COLOR_BUFFER_BIT);
    this.pixels = scissor[2] * scissor[3];
    if (this.pixels <= 0) return;
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(scissor[0], scissor[1], scissor[2], scissor[3]);
    gl.useProgram(this.glProgram);
    gl.bindVertexArray(this.vao);
    if (this.resLocation !== null) gl.uniform2fv(this.resLocation, u.res);
    if (this.originLocation !== null) gl.uniform2fv(this.originLocation, u.origin);
    if (this.uppLocation !== null) gl.uniform1f(this.uppLocation, u.upp);
    for (const [name, location] of this.mat3Locations) {
      gl.uniformMatrix3fv(location, false, u.mat3[name]);
    }
    for (const [name, location] of this.vec4Locations) gl.uniform4fv(location, u.vec4[name]);
    for (const [name, location] of this.vec3Locations) gl.uniform3fv(location, u.vec3[name]);
    const query = this.sampleQuery();
    if (query !== null) gl.beginQuery(TIME_ELAPSED_EXT, query);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (query !== null) {
      gl.endQuery(TIME_ELAPSED_EXT);
      this.queryPending = true;
    }
  }

  /** Smoothed GPU time of the draw, ms; null without the timer extension. */
  readGpuMs(): number | null {
    return this.gpuMs;
  }

  /**
   * Frees the GPU objects and releases the context itself: browsers cap live contexts, so a
   * remounted mascot must not wait for the garbage collector to drop the old one.
   */
  dispose(): void {
    const gl = this.gl;
    if (this.query !== null) gl.deleteQuery(this.query);
    this.queryPending = false;
    gl.deleteVertexArray(this.vao);
    gl.deleteProgram(this.glProgram);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  }

  /** The timer query to wrap this draw in, or null: one draw in `TIMER_SAMPLE_EVERY` is timed. */
  private sampleQuery(): WebGLQuery | null {
    if (this.query === null) return null;
    if (this.untilSample > 1) {
      this.untilSample -= 1;
      return null;
    }
    // Due: the first draw after the previous result came back is timed.
    if (this.queryPending) return null;
    this.untilSample = TIMER_SAMPLE_EVERY;
    return this.query;
  }

  /** Reads the timed draw once its result arrived (never in the frame that issued it). */
  private collectQuery(): void {
    const query = this.query;
    if (query === null || !this.queryPending) return;
    const gl = this.gl;
    if (gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE) !== true) return;
    this.queryPending = false;
    const disjoint = gl.getParameter(GPU_DISJOINT_EXT) === true;
    const ns = gl.getQueryParameter(query, gl.QUERY_RESULT);
    if (disjoint || typeof ns !== "number") return;
    const ms = ns / 1e6;
    this.gpuMs = this.gpuMs === null ? ms : this.gpuMs + (ms - this.gpuMs) * TIMER_SMOOTHING;
  }
}
