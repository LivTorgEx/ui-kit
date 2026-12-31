import type { Meta, StoryObj } from "@storybook/react-vite";
import { MascotDemoPage } from "../demo/MascotDemoPage";
import { MASCOT_STATES } from "../engine/types";
import { bullLargeMascot, bullMascot } from "./bullMascot";

/**
 * Bull, the bull with candle-banded horns, on the shared core: a 0.45 m body under real gravity
 * in the core's SI world (crouched jumps, ballistic hops between cards, throws that tumble and
 * end dizzy, cards ridden to their place), ray-marched in WebGL2 on the shared core on a canvas
 * that follows it. Horn bands, chart and confetti take the kit's trading tokens.
 */
const meta: Meta<typeof MascotDemoPage> = {
  title: "Mascot/Bull",
  component: MascotDemoPage,
  parameters: { layout: "fullscreen" },
  argTypes: {
    mascot: { table: { disable: true } },
    initialState: { control: "select", options: MASCOT_STATES },
  },
  args: { mascot: bullMascot, initialState: "idle" },
};

export default meta;
type Story = StoryObj<typeof MascotDemoPage>;

export const Bull: Story = {};

export const Large: Story = { args: { mascot: bullLargeMascot } };
