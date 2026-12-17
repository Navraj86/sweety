// Made-up readings for the landing page, so visitors can see the app before signing up.
import { addDays, today } from './dates.js';
import { SLOTS } from './slots.js';

// prettier-ignore
const DAYS = [
  [104, 148, 162, 139], [98, 141, 155, 150], [112, 158, null, 146], [109, 163, 171, 152],
  [101, 144, 149, 133], [96, 137, 158, 141], [118, 169, 182, 160], [107, 151, 160, 147],
  [102, 146, 151, 138], [99, 139, 147, null], [null, null, null, null], [114, 157, 168, 155],
  [106, 149, 159, 142], [100, 142, 150, 136], [95, 134, 144, 131], [110, 154, 166, 149],
  [105, 147, 153, 140], [97, 138, 146, 134], [103, 143, 157, 139], [93, 133, 142, 128],
  [99, 140, 148, 135],
];

function toReport(from, days) {
  const readings = days.flatMap((values, day) =>
    values.flatMap((value, index) =>
      value === null ? [] : [{ date: addDays(from, day), slot: SLOTS[index].id, value }],
    ),
  );
  return { from, to: addDays(from, days.length - 1), readings };
}

/** Three weeks that end today. */
export const sampleReport = () => toReport(addDays(today(), 1 - DAYS.length), DAYS);

/** The whole calendar month before this one, a little higher than the current weeks. */
export function samplePreviousMonth() {
  const to = addDays(`${today().slice(0, 7)}-01`, -1);
  const days = Array.from({ length: Number(to.slice(8)) }, (_, index) =>
    DAYS[(index * 4) % DAYS.length].map((value) => value && value + 7),
  );
  return toReport(`${to.slice(0, 7)}-01`, days);
}

export const sampleDay = () => [
  { id: 1, date: today(), slot: 'morning', value: 104 },
  { id: 2, date: today(), slot: 'after_breakfast', value: 148 },
];
