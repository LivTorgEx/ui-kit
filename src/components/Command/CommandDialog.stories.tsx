import { useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useHotkey } from "../../hooks/useHotkey";
import {
  DIRECTORY_FAILING_QUERY,
  searchDirectory,
  type DirectoryPerson,
} from "../../stories/searchDirectory";
import { Button } from "../Button/Button";
import { Kbd } from "../Kbd/Kbd";
import { Text } from "../Text/Text";
import { CommandEmpty } from "./CommandEmpty";
import { CommandGroup } from "./CommandGroup";
import { CommandInput } from "./CommandInput";
import { CommandItem } from "./CommandItem";
import { CommandList } from "./CommandList";
import { CommandDialog } from "./CommandDialog";

const PAGES: readonly string[] = ["Overview", "People", "Projects", "Reports", "Settings"];

/**
 * A command menu in the kit `Dialog`. Focus starts in the search field, stays inside the dialog
 * and returns to the opening button on close. Arrow keys move, Enter selects, Esc closes. The
 * Default story also opens it with Ctrl+K (Cmd+K on Apple platforms) through `useHotkey`.
 */
const meta: Meta<typeof CommandDialog> = {
  title: "Components/CommandDialog",
  component: CommandDialog,
  tags: ["autodocs"],
  argTypes: {
    open: { control: false },
    onOpenChange: { control: false },
    children: { control: false },
    footer: { control: false },
  },
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;
type Story = StoryObj<typeof CommandDialog>;

const footer = (
  <>
    <span className="flex items-center gap-1">
      <Kbd>↑</Kbd>
      <Kbd>↓</Kbd> move
    </span>
    <span className="flex items-center gap-1">
      <Kbd>Enter</Kbd> open
    </span>
    <span className="flex items-center gap-1">
      <Kbd>Esc</Kbd> close
    </span>
  </>
);

/** Items filtered in the browser (`shouldFilter`, the default). */
export const Default: Story = {
  render: function DefaultStory() {
    const [open, setOpen] = useState(false);
    const [last, setLast] = useState("Nothing opened yet.");
    useHotkey(
      "mod+k",
      (event) => {
        event.preventDefault();
        setOpen(true);
      },
      { allowInInputs: true },
    );

    return (
      <div className="flex flex-col items-start gap-3 p-6">
        <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
          Open menu
        </Button>
        <Text variant="body-sm" tone="muted">
          Or press <Kbd>Ctrl</Kbd> <Kbd>K</Kbd>. {last}
        </Text>
        <CommandDialog open={open} onOpenChange={setOpen} label="Go to" footer={footer}>
          <CommandInput placeholder="Page name" />
          <CommandList>
            <CommandEmpty>No pages match.</CommandEmpty>
            <CommandGroup heading="Pages">
              {PAGES.map((page) => (
                <CommandItem
                  key={page}
                  value={page}
                  onSelect={() => {
                    setLast(`Opened ${page}.`);
                    setOpen(false);
                  }}
                >
                  {page}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </CommandDialog>
      </div>
    );
  },
};

/**
 * Results matched by a (fake) server search: `shouldFilter={false}`, with the request aborted on
 * every keystroke. Type "an", "#31" or "region b"; "error" fails.
 */
export const ServerSearch: Story = {
  render: function ServerSearchStory() {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<readonly DirectoryPerson[]>([]);
    const [failed, setFailed] = useState(false);
    const [last, setLast] = useState("Nothing opened yet.");
    const requestRef = useRef<AbortController | null>(null);

    const search = (text: string) => {
      setQuery(text);
      setFailed(false);
      requestRef.current?.abort();
      requestRef.current = null;
      if (text.trim() === "") {
        setResults([]);
        return;
      }
      const request = new AbortController();
      requestRef.current = request;
      searchDirectory(text.trim(), request.signal, 300).then(setResults, () => {
        if (!request.signal.aborted) setFailed(true);
      });
    };

    const changeOpen = (next: boolean) => {
      setOpen(next);
      if (!next) search("");
    };

    return (
      <div className="flex flex-col items-start gap-3 p-6">
        <Button variant="secondary" size="sm" onClick={() => changeOpen(true)}>
          Search
        </Button>
        <Text variant="body-sm" tone="muted">
          {last} Type &quot;{DIRECTORY_FAILING_QUERY}&quot; for a failed search.
        </Text>
        <CommandDialog
          open={open}
          onOpenChange={changeOpen}
          label="Search"
          shouldFilter={false}
          footer={footer}
        >
          <CommandInput placeholder="Email, name or #id" value={query} onValueChange={search} />
          <CommandList>
            {query.trim() !== "" && !failed && results.length === 0 ? (
              <CommandEmpty>No matches for &quot;{query.trim()}&quot;.</CommandEmpty>
            ) : null}
            {failed ? (
              <CommandEmpty>Search failed. Edit the text to try again.</CommandEmpty>
            ) : null}
            {results.length > 0 ? (
              <CommandGroup heading="People">
                {results.map((person) => (
                  <CommandItem
                    key={person.value}
                    value={String(person.value)}
                    onSelect={() => {
                      setLast(`Opened ${person.label}.`);
                      changeOpen(false);
                    }}
                  >
                    <span className="min-w-0 flex-1 truncate">{person.label}</span>
                    <Text as="span" variant="caption" tone="muted">
                      {person.hint}
                    </Text>
                  </CommandItem>
                ))}
              </CommandGroup>
            ) : null}
          </CommandList>
        </CommandDialog>
      </div>
    );
  },
};
