import type { Meta, StoryObj } from "@storybook/react-vite";
import { MascotDemoPage } from "../demo/MascotDemoPage";
import { TradingDroneAppDemo } from "./TradingDroneAppDemo";
import { TradingDroneIcon } from "./TradingDroneIcon";
import { tradingDroneMascot } from "./tradingDroneMascot";

/**
 * The trading drone: a 0.32 m dark-glass sphere (54 px on screen) flown by a real flight
 * controller (thrust, tilt, gravity, drag) in the core's SI world, ray-marched in WebGL2 on a
 * small canvas that follows it. `App`: the app's assistant at its home slot, drag anywhere, the
 * menu on hover, right-click or long press. `Playground`: free mode on the shared test page.
 */
const meta: Meta<typeof TradingDroneAppDemo> = {
  title: "Mascot/TradingDrone",
  component: TradingDroneAppDemo,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof TradingDroneAppDemo>;

export const App: Story = {};

export const Playground: Story = {
  render: () => <MascotDemoPage mascot={tradingDroneMascot} initialState="idle" />,
};

export const Icon: Story = {
  parameters: { layout: "centered" },
  render: () => (
    <div className="flex items-center gap-4">
      <TradingDroneIcon size="rail" />
      <TradingDroneIcon size="phone" />
    </div>
  ),
};
