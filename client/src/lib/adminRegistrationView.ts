export type RegistrationEventLike = {
  id: string;
  eventDate?: { toMillis?: () => number };
};

export type EventRegistrationLike = {
  eventId: string;
};

export function orderEventsForRegistrationView<T extends RegistrationEventLike>(events: T[]): T[] {
  return [...events].sort((left, right) => {
    const leftMillis = left.eventDate?.toMillis?.() ?? Number.MAX_SAFE_INTEGER;
    const rightMillis = right.eventDate?.toMillis?.() ?? Number.MAX_SAFE_INTEGER;
    return leftMillis - rightMillis || left.id.localeCompare(right.id);
  });
}

export function registrationsForEvent<T extends EventRegistrationLike>(records: T[], eventId: string): T[] {
  return records.filter((record) => record.eventId === eventId);
}
