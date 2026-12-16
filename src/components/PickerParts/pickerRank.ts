import type { PickerOptionBase } from "./pickerOptions";

/** Separators of the label's words: every character that is not a letter or a digit. */
const WORD_SEPARATOR = /[^\p{L}\p{N}]+/u;

/**
 * How well an option label matches a lower-cased search term (user text search only; the value
 * is never parsed). 0: the label or its first word equals the term; 1: the label or its first word
 * starts with the term; 2: another word starts with the term; 3: any other match.
 */
export function labelSearchRank(label: string, term: string): number {
  const text = label.toLowerCase();
  const words = text.split(WORD_SEPARATOR).filter(Boolean);
  const first = words[0] ?? "";
  if (text === term || first === term) return 0;
  if (text.startsWith(term) || first.startsWith(term)) return 1;
  if (words.some((word) => word.startsWith(term))) return 2;
  return 3;
}

/** The options by `labelSearchRank` of `term`; equal ranks by label, then provider. */
export function rankOptions<T extends PickerOptionBase>(options: readonly T[], term: string): T[] {
  return options
    .map((option) => ({ option, rank: labelSearchRank(option.label, term) }))
    .sort(
      (left, right) =>
        left.rank - right.rank ||
        left.option.label.localeCompare(right.option.label) ||
        left.option.provider.label.localeCompare(right.option.provider.label),
    )
    .map(({ option }) => option);
}
