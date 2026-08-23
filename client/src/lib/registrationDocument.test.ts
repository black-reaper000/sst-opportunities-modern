import { describe, expect, it } from "vitest";
import { registrationFromEventDocument } from "./registrationDocument";

describe("registrationFromEventDocument", () => {
  it("uses the authoritative event document path when a legacy registration has no eventId field", () => {
    expect(registrationFromEventDocument("event-1", "student-1", { uid: "student-1", name: "Student" })).toEqual({ id: "student-1", eventId: "event-1", uid: "student-1", name: "Student" });
  });

  it("does not let an old or mismatched payload eventId override the event document path", () => {
    expect(registrationFromEventDocument("event-1", "student-1", { eventId: "stale-event", uid: "student-1" }).eventId).toBe("event-1");
  });
});
