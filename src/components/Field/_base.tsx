import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../utils/cn";

/** Square corners by design (first release): no `rounded-*` on field controls. */
export const fieldControlVariants = cva(
  "w-full rounded-none border border-gray-700 bg-gray-800 text-white placeholder:text-gray-400 transition-colors focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/20 disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      // One control standard: every size is the 36px Trade field.
      fieldSize: {
        md: "px-2.5 py-0 text-sm",
        sm: "px-2.5 py-0 text-sm",
        xs: "px-2.5 py-0 text-sm",
      },
      variant: {
        // The Trade page field: square, near-black, gray-700 border.
        default: "rounded-none bg-[#0b0d0f] text-gray-100",
        trading:
          "rounded-none border-gray-300 bg-white text-gray-900 placeholder:text-gray-500 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100 dark:placeholder:text-gray-500",
      },
      invalid: {
        true: "border-rose-400 focus:border-rose-400 focus:ring-rose-400/20",
        false: "",
      },
      inputGroup: {
        true: "h-full min-w-0 rounded-none border-transparent bg-transparent focus:border-transparent focus:ring-0",
        false: "",
      },
      control: {
        input: "",
        select: "",
        textarea: "",
      },
      numeric: {
        true: "text-right font-mono placeholder:text-right",
        false: "",
      },
      monospace: {
        true: "font-mono",
        false: "",
      },
      resize: {
        none: "resize-none",
        vertical: "resize-y",
      },
      verificationCode: {
        true: "text-center font-mono text-lg tracking-widest",
        false: "",
      },
    },
    compoundVariants: [
      {
        // A fixed height, so a global `font: inherit` cannot change it.
        control: ["input", "select"],
        inputGroup: false,
        className: "h-9",
      },
      {
        control: "textarea",
        className: "py-2",
      },
      {
        inputGroup: true,
        control: "select",
        className: "w-auto border-l border-l-gray-700 focus:border-l-gray-700",
      },
    ],
    defaultVariants: {
      fieldSize: "md",
      variant: "default",
      invalid: false,
      inputGroup: false,
      control: "input",
      numeric: false,
      monospace: false,
      resize: "none",
      verificationCode: false,
    },
  },
);

export type FieldSize = NonNullable<VariantProps<typeof fieldControlVariants>["fieldSize"]>;

/** The label of every kit field: the form fields, `DateRangeField` and the autocompletes. */
export const fieldLabelVariants = cva("block font-medium", {
  variants: {
    fieldSize: {
      md: "mb-2 text-sm",
      sm: "mb-1.5 text-xs",
      xs: "mb-1 text-[10px]",
    },
    variant: {
      default: "text-white",
      trading: "text-gray-600 dark:text-gray-400",
    },
  },
  defaultVariants: {
    fieldSize: "md",
    variant: "default",
  },
});
export type FieldVariant = NonNullable<VariantProps<typeof fieldControlVariants>["variant"]>;
export type FieldControlKind = NonNullable<VariantProps<typeof fieldControlVariants>["control"]>;

export interface InputControlClassOptions {
  fieldSize: FieldSize;
  error?: string;
  variant?: FieldVariant;
  inputGroup?: boolean;
  control?: FieldControlKind;
  numeric?: boolean;
  monospace?: boolean;
  resize?: "none" | "vertical";
  verificationCode?: boolean;
}

export function inputControlClassName({
  fieldSize,
  error,
  variant = "default",
  inputGroup = false,
  control = "input",
  numeric = false,
  monospace = false,
  resize = "none",
  verificationCode = false,
}: InputControlClassOptions) {
  return cn(
    fieldControlVariants({
      fieldSize,
      variant,
      invalid: Boolean(error),
      inputGroup,
      control,
      numeric,
      monospace,
      resize,
      verificationCode,
    }),
  );
}
