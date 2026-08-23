export function registrationFromEventDocument<T extends object>(eventId: string, registrationId: string, payload: T) {
  return { ...payload, id: registrationId, eventId };
}
