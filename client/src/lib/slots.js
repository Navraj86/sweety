// In the order they happen during the day. The ids match the API.
export const SLOTS = [
  { id: 'morning', label: 'Morning', hint: 'fasting' },
  { id: 'after_breakfast', label: 'After breakfast' },
  { id: 'after_lunch', label: 'After lunch' },
  { id: 'after_dinner', label: 'After dinner' },
];

export function slotLabel(id) {
  const slot = SLOTS.find((item) => item.id === id);
  return slot.hint ? `${slot.label} (${slot.hint})` : slot.label;
}

/** The slot to suggest next. Falls back to the first one when the day is full. */
export function firstEmptySlot(readings) {
  const empty = SLOTS.find(({ id }) => !readings.some((reading) => reading.slot === id));
  return (empty ?? SLOTS[0]).id;
}
