/** Natural heights of the column's slots, px; null for a slot with nothing in it. */
export interface MascotColumnRoomInput {
  /** The most the column may grow (its `maxHeight`), px. */
  room: number;
  /** Space between two shown slots, px. */
  gap: number;
  composer: number | null;
  confirm: number | null;
  /** The status in full, and its main block alone (the row and the app's actions). */
  status: { full: number; main: number } | null;
  /** The answer in full (`Infinity` for the chat card, which takes all room), and its header and footer alone. */
  answer: { full: number; min: number } | null;
  notices: number | null;
}

/** What each slot gets: a cap (null: its natural height), and whether it shows. */
export interface MascotColumnRoom {
  /** The confirm card scrolls inside this height, starting at its title. */
  confirmMaxHeight: number | null;
  status: boolean;
  /** The status is clipped to this height: its tool lines go first. */
  statusMaxHeight: number | null;
  answer: boolean;
  notices: boolean;
}

export const MASCOT_COLUMN_FULL_ROOM: MascotColumnRoom = {
  confirmMaxHeight: null,
  status: true,
  statusMaxHeight: null,
  answer: true,
  notices: true,
};

export function sameMascotColumnRoom(a: MascotColumnRoom, b: MascotColumnRoom): boolean {
  return (
    a.confirmMaxHeight === b.confirmMaxHeight &&
    a.status === b.status &&
    a.statusMaxHeight === b.statusMaxHeight &&
    a.answer === b.answer &&
    a.notices === b.notices
  );
}

/**
 * Shares the column's room among its slots by priority. The confirm card and the composer
 * always show; when they alone are taller than the room, only the confirm scrolls. Then, as far
 * as they fit, the status row, the answer's header, the notices (hidden ones stay in the home
 * badge), the answer's body (it scrolls inside and shrinks to its header) and last the status
 * tool lines. So when the room is short, the tool lines give way first, then the answer body,
 * the notices, the answer and the status.
 */
export function mascotColumnRoom(input: MascotColumnRoomInput): MascotColumnRoom {
  let rest = input.room;
  let shown = 0;
  const cost = (height: number): number => height + (shown > 0 ? input.gap : 0);
  const take = (height: number): void => {
    rest -= cost(height);
    shown += 1;
  };
  const fits = (height: number): boolean => cost(height) <= rest;

  if (input.composer !== null) take(input.composer);
  let confirmMaxHeight: number | null = null;
  if (input.confirm !== null) {
    const free = Math.max(0, rest - (shown > 0 ? input.gap : 0));
    if (input.confirm > free) confirmMaxHeight = Math.floor(free);
    take(Math.min(input.confirm, free));
  }
  const status = input.status !== null && fits(input.status.main);
  if (status && input.status !== null) take(input.status.main);
  const answer = input.answer !== null && fits(input.answer.min);
  if (answer && input.answer !== null) take(input.answer.min);
  const notices = input.notices !== null && fits(input.notices);
  if (notices && input.notices !== null) take(input.notices);
  if (answer && input.answer !== null) {
    rest -= Math.min(input.answer.full - input.answer.min, Math.max(0, rest));
  }
  let statusMaxHeight: number | null = null;
  if (status && input.status !== null) {
    const lines = input.status.full - input.status.main;
    if (lines > Math.max(0, rest)) {
      statusMaxHeight = Math.floor(input.status.main + Math.max(0, rest));
    }
  }
  return {
    confirmMaxHeight,
    status: input.status === null || status,
    statusMaxHeight,
    answer: input.answer === null || answer,
    notices: input.notices === null || notices,
  };
}
