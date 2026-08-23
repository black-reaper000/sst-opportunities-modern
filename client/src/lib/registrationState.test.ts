/* Registration synchronization tests: event controls and Your events share one deduplicated per-event state. */
import { describe, expect, it } from "vitest";
import { removeRegistration, upsertRegistration } from "./registrationState";

describe("registration state", () => {
  const first = { id: "event-a", eventId: "event-a" };
  const second = { id: "event-b", eventId: "event-b" };

  it("optimistically adds a registration and replaces it when the Firestore snapshot arrives", () => {
    const optimistic = upsertRegistration([], first);
    const confirmed = upsertRegistration(optimistic, { ...first, id: "event-a-confirmed" });
    expect(confirmed).toEqual([{ id: "event-a-confirmed", eventId: "event-a" }]);
  });

  it("retains other events and removes a deleted registration", () => {
    const state = upsertRegistration([first], second);
    expect(removeRegistration(state, "event-a")).toEqual([second]);
  });
});
