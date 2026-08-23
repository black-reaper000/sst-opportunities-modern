export type EventOrder = "nearest" | "latest";

type TimestampLike = { toMillis?: () => number } | undefined;

export type OrganizableEvent = {
  id: string;
  club: string;
  eventDate?: TimestampLike;
  createdAt?: TimestampLike;
};

function timestampValue(value: TimestampLike) {
  return value?.toMillis?.() ?? 0;
}

export function sortEventItems<T extends OrganizableEvent>(events: T[], order: EventOrder = "nearest") {
  return [...events].sort((first, second) => order === "latest"
    ? timestampValue(second.createdAt) - timestampValue(first.createdAt)
    : timestampValue(first.eventDate) - timestampValue(second.eventDate));
}

export function groupEventsByClub<T extends OrganizableEvent>(events: T[], clubOrder: readonly string[], order: EventOrder = "nearest") {
  const grouped = new Map<string, T[]>();
  events.forEach((event) => grouped.set(event.club, [...(grouped.get(event.club) ?? []), event]));
  const position = (club: string) => {
    const index = clubOrder.indexOf(club);
    return index === -1 ? clubOrder.length : index;
  };

  return Array.from(grouped.entries())
    .sort(([first], [second]) => position(first) - position(second) || first.localeCompare(second))
    .map(([club, clubEvents]) => ({ club, events: sortEventItems(clubEvents, order) }));
}
