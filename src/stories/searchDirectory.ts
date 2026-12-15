/** Story-only data and a fake server search for the async autocomplete stories. */

export interface DirectoryPerson {
  value: number;
  label: string;
  hint: string;
}

export const DIRECTORY_PEOPLE: readonly DirectoryPerson[] = [
  { value: 12, label: "anna@example.com", hint: "Anna Berg · Region A" },
  { value: 208, label: "annabel@mail.example", hint: "Annabel Cho · Region B" },
  { value: 31, label: "ben@example.com", hint: "Ben Ortiz · Region A" },
  { value: 47, label: "carla@example.com", hint: "Carla Diaz · Region C" },
  { value: 56, label: "dmitri@example.com", hint: "Dmitri Volk · Region B" },
  { value: 63, label: "eva@example.com", hint: "Eva Lind · Region A" },
  { value: 71, label: "farid@example.com", hint: "Farid Haddad · Region C" },
  { value: 88, label: "grace@example.com", hint: "Grace Kim · Region B" },
];

/** Typing this text makes the fake search fail, to show the error text. */
export const DIRECTORY_FAILING_QUERY = "error";

/**
 * Resolves after `delayMs` with the people whose email or name contains `query`, or whose id
 * equals it ("#12" or "12"). Rejects for `DIRECTORY_FAILING_QUERY`, and when `signal` aborts.
 */
export function searchDirectory(
  query: string,
  signal: AbortSignal,
  delayMs = 600,
): Promise<readonly DirectoryPerson[]> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      if (query.toLowerCase() === DIRECTORY_FAILING_QUERY) {
        reject(new Error("The directory is not answering."));
        return;
      }
      const text = query.toLowerCase();
      const id = text.replace(/^#/, "");
      resolve(
        DIRECTORY_PEOPLE.filter(
          (person) =>
            String(person.value) === id ||
            person.label.includes(text) ||
            person.hint.toLowerCase().includes(text),
        ),
      );
    }, delayMs);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(signal.reason);
      },
      { once: true },
    );
  });
}
