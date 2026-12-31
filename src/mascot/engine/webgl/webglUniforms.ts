/** The uniform names a mascot's shader reads, by type; the renderer binds them in this order. */
export interface WebglUniformNames<V4 extends string, V3 extends string, M3 extends string> {
  readonly vec4: readonly V4[];
  readonly vec3: readonly V3[];
  readonly mat3: readonly M3[];
}

/**
 * Every per-frame shader input of one mascot. The arrays are reused frame to frame (no
 * allocation); a vec4 array of length 4·n fills a `vec4[n]` uniform. `res`, `origin` and `upp`
 * feed the core uniforms `u_res`, `u_origin` (the mascot's anchor, device px, GL origin
 * bottom-left) and `u_upp` (metres per device pixel).
 */
export interface WebglUniforms<V4 extends string, V3 extends string, M3 extends string> {
  readonly vec4: Readonly<Record<V4, Float32Array>>;
  readonly vec3: Readonly<Record<V3, Float32Array>>;
  /** Column-major 3×3 matrices. */
  readonly mat3: Readonly<Record<M3, Float32Array>>;
  readonly res: Float32Array;
  readonly origin: Float32Array;
  upp: number;
}

/** One mascot's shader program: the source pair and the uniforms it reads. */
export interface WebglMascotProgram<V4 extends string, V3 extends string, M3 extends string> {
  /** Tags console warnings: `[mascot/<label>]`. */
  readonly label: string;
  readonly vertex: string;
  readonly fragment: string;
  readonly uniforms: WebglUniformNames<V4, V3, M3>;
}
