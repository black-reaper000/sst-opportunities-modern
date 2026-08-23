/* Registration state helpers: preserve one current registration per event while Firestore snapshots and optimistic writes converge. */
export type RegistrationStateEntry = { eventId: string; id: string };

export function upsertRegistration<T extends RegistrationStateEntry>(current: T[], next: T) {
  const withoutEvent = current.filter((item) => item.eventId !== next.eventId);
  return [...withoutEvent, next];
}

export function removeRegistration<T extends RegistrationStateEntry>(current: T[], eventId: string) {
  return current.filter((item) => item.eventId !== eventId);
}
