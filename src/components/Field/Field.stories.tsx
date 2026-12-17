import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../Button/Button";
import { GroupButton } from "./GroupButton";
import { TextField } from "./TextField";
import { TextareaField } from "./TextareaField";
import { PasswordField } from "./PasswordField";
import { SelectField } from "./SelectField";
import { ToggleField } from "./ToggleField";

// ─── TextField ────────────────────────────────────────────────────────────────

const textMeta: Meta<typeof TextField> = {
  title: "Components/Field/TextField",
  component: TextField,
  tags: ["autodocs"],
  argTypes: {
    label: { control: "text" },
    placeholder: { control: "text" },
    hint: { control: "text" },
    error: { control: "text" },
    disabled: { control: "boolean" },
    fieldSize: { control: "select", options: ["md", "sm"] },
  },
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="max-w-sm bg-gray-950 p-6 rounded-2xl border border-gray-800">
        <Story />
      </div>
    ),
  ],
};

export default textMeta;
type TextStory = StoryObj<typeof TextField>;

export const Default: TextStory = {
  args: { label: "API Key", placeholder: "Enter your API key" },
};

export const WithHint: TextStory = {
  args: { label: "Amount", placeholder: "0.00", hint: "Minimum order: $10" },
};

export const WithError: TextStory = {
  args: {
    label: "Email",
    defaultValue: "invalid-email",
    error: "Please enter a valid email address.",
  },
};

export const Disabled: TextStory = {
  args: { label: "Read only", defaultValue: "Cannot edit", disabled: true },
};

export const Small: TextStory = {
  args: { label: "Symbol", placeholder: "BTC-USDT", fieldSize: "sm" },
};

/**
 * The label points at the control with `htmlFor`. The visible hint or error is linked through the
 * control's `aria-describedby`, and an error also sets `aria-invalid`. Ids come from `useId`, or
 * from the caller's `id` (the "Email" field uses `id="account-email"`). A group of buttons keeps
 * its `aria-labelledby` label and links its hint or error the same way.
 */
export const LinkedLabelAndMessages: StoryObj = {
  name: "Linked label, hint and error",
  render: function LinkedLabelAndMessagesStory() {
    const [side, setSide] = useState("long");
    return (
      <div className="space-y-5">
        <TextField label="Amount" placeholder="0.00" hint="Minimum order: $10" />
        <TextField
          id="account-email"
          label="Email"
          defaultValue="invalid-email"
          error="Please enter a valid email address."
        />
        <TextareaField label="Notes" hint="Plain text only" rows={2} />
        <PasswordField label="Password" hint="At least 12 characters." />
        <SelectField
          label="Exchange"
          error="Selection required."
          options={[{ value: "", label: "Choose…" }]}
        />
        <GroupButton
          label="Side"
          hint="Long enters on a bullish signal."
          value={side}
          onChange={setSide}
          options={[
            { value: "long", label: "Long" },
            { value: "short", label: "Short" },
          ]}
        />
      </div>
    );
  },
};

/**
 * `wrap`: the options fill the width and wrap onto more rows in a narrow container, with dividers
 * between the rows as well as between the options.
 */
export const GroupButtonWrap: StoryObj<typeof GroupButton> = {
  name: "GroupButton wrap",
  render: function GroupButtonWrapStory() {
    const [amount, setAmount] = useState("25");
    return (
      <div className="w-72">
        <GroupButton
          ariaLabel="Amount"
          size="xs"
          wrap
          value={amount}
          onChange={setAmount}
          options={["10", "25", "100", "2500", "50000"].map((value) => ({
            value,
            label: `$${Number(value).toLocaleString("en-US")}`,
          }))}
        />
      </div>
    );
  },
};

// ─── TextareaField ─────────────────────────────────────────────────────────────

export const Textarea: StoryObj<typeof TextareaField> = {
  name: "TextareaField",
  render: () => (
    <div className="max-w-sm bg-gray-950 p-6 rounded-2xl border border-gray-800 space-y-4">
      <TextareaField label="Description" placeholder="Describe your strategy…" rows={4} />
      <TextareaField label="Notes" defaultValue="Some notes here" hint="Plain text only" rows={3} />
      <TextareaField
        label="Error state"
        defaultValue="bad value"
        error="This field is required."
        rows={2}
      />
    </div>
  ),
};

/**
 * `autoResize` grows the field with its text, from `minRows` to `maxRows` lines, then it scrolls.
 * It works controlled (clearing the value shrinks it back) and uncontrolled.
 */
export const TextareaAutoResize: StoryObj<typeof TextareaField> = {
  name: "TextareaField auto-resize",
  render: function TextareaAutoResizeStory() {
    const [text, setText] = useState("");
    return (
      <div className="max-w-sm bg-gray-950 p-6 rounded-2xl border border-gray-800 space-y-4">
        <TextareaField
          label="Comment"
          placeholder="Write a comment"
          autoResize={{ minRows: 2, maxRows: 8 }}
          value={text}
          onChange={(event) => setText(event.target.value)}
          fieldSize="sm"
        />
        <div className="flex gap-2">
          <Button
            type="button"
            variant="secondary"
            size="xs"
            onClick={() =>
              setText(Array.from({ length: 12 }, (_, index) => `Line ${index + 1}`).join("\n"))
            }
          >
            Fill 12 lines
          </Button>
          <Button type="button" variant="ghost" size="xs" onClick={() => setText("")}>
            Clear
          </Button>
        </div>
        <TextareaField
          label="Uncontrolled"
          defaultValue={"First line\nSecond line\nThird line"}
          autoResize={{ minRows: 1, maxRows: 4 }}
          fieldSize="sm"
        />
      </div>
    );
  },
};

// ─── PasswordField ─────────────────────────────────────────────────────────────

export const Password: StoryObj<typeof PasswordField> = {
  name: "PasswordField",
  render: () => (
    <div className="max-w-sm bg-gray-950 p-6 rounded-2xl border border-gray-800 space-y-4">
      <PasswordField label="Password" placeholder="Enter password" />
      <PasswordField
        label="Confirm password"
        defaultValue="secret"
        error="Passwords do not match."
      />
    </div>
  ),
};

// ─── SelectField ───────────────────────────────────────────────────────────────

export const Select: StoryObj<typeof SelectField> = {
  name: "SelectField",
  render: () => (
    <div className="max-w-sm bg-gray-950 p-6 rounded-2xl border border-gray-800 space-y-4">
      <SelectField
        label="Exchange"
        options={[
          { value: "OKX", label: "OKX" },
          { value: "Binance", label: "Binance" },
          { value: "BingX", label: "BingX" },
        ]}
      />
      <SelectField
        label="Direction"
        hint="Long enters on bullish signal"
        options={[
          { value: "long", label: "Long" },
          { value: "short", label: "Short" },
        ]}
      />
      <SelectField
        label="Error"
        error="Selection required."
        options={[{ value: "", label: "Choose…" }]}
      />
    </div>
  ),
};

// ─── ToggleField ───────────────────────────────────────────────────────────────

export const Toggle: StoryObj<typeof ToggleField> = {
  name: "ToggleField",
  render: () => (
    <div className="max-w-sm bg-gray-950 p-6 rounded-2xl border border-gray-800">
      <ToggleField label="Enable notifications" description="Receive alerts for fills and errors" />
      <ToggleField label="Auto-compound" defaultChecked />
      <ToggleField label="Disabled toggle" disabled />
    </div>
  ),
};

// ─── All Fields ────────────────────────────────────────────────────────────────

export const AllFields: StoryObj = {
  name: "All Fields",
  render: () => (
    <div className="max-w-sm bg-gray-950 p-6 rounded-2xl border border-gray-800 space-y-5">
      <TextField label="Strategy name" placeholder="My EMA strategy" />
      <TextareaField label="Description" placeholder="Strategy notes…" rows={3} />
      <PasswordField label="API secret" placeholder="••••••••" />
      <SelectField
        label="Exchange"
        options={[
          { value: "OKX", label: "OKX" },
          { value: "Binance", label: "Binance" },
        ]}
      />
      <ToggleField label="Live trading" description="Enable real order execution" />
    </div>
  ),
};
