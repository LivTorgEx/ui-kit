/** Any value that JSON can represent, for free-form API data shown with `JsonView`. */
export type JsonValue =
  | string
  | number
  | boolean
  | null
  | readonly JsonValue[]
  | { readonly [key: string]: JsonValue };

/** Pretty-prints a JSON value with `indent` spaces per level. */
export function formatJson(value: JsonValue, indent: number): string {
  return JSON.stringify(value, null, indent);
}
