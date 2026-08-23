import { describe, expect, it } from "vitest";
import { orderEventsForRegistrationView, registrationsForEvent } from "./adminRegistrationView";

describe("admin registration event view", () => {
  it("orders every event by event date and keeps undated events available at the end", () => {
    const events = [
      { id: "undated" },
      { id: "later", eventDate: { toMillis: () => 2_000 } },
      { id: "first", eventDate: { toMillis: () => 1_000 } },
    ];

    expect(orderEventsForRegistrationView(events).map((event) => event.id)).toEqual(["first", "later", "undated"]);
  });

  it("returns only the selected event's attendee records", () => {
    const records = [
      { eventId: "code-sprint", name: "A" },
      { eventId: "gradient-rush", name: "B" },
      { eventId: "code-sprint", name: "C" },
    ];

    expect(registrationsForEvent(records, "code-sprint").map((record) => record.name)).toEqual(["A", "C"]);
  });
});
