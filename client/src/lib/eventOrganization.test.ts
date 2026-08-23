import { describe, expect, it } from "vitest";
import { groupEventsByClub, sortEventItems } from "./eventOrganization";

const at = (value: number) => ({ toMillis: () => value });
const events = [
  { id: "osc-later", club: "OSC CLUB", eventDate: at(40), createdAt: at(10) },
  { id: "ecell-near", club: "E-CELL", eventDate: at(20), createdAt: at(30) },
  { id: "ecell-later", club: "E-CELL", eventDate: at(50), createdAt: at(60) },
  { id: "osc-near", club: "OSC CLUB", eventDate: at(10), createdAt: at(40) },
];

describe("event organization", () => {
  it("sorts event lists by nearest date or most recently added", () => {
    expect(sortEventItems(events, "nearest").map((event) => event.id)).toEqual(["osc-near", "ecell-near", "osc-later", "ecell-later"]);
    expect(sortEventItems(events, "latest").map((event) => event.id)).toEqual(["ecell-later", "osc-near", "ecell-near", "osc-later"]);
  });

  it("groups registrations in the configured club order and sorts within each group", () => {
    const grouped = groupEventsByClub(events, ["E-CELL", "OSC CLUB"], "nearest");
    expect(grouped.map((group) => group.club)).toEqual(["E-CELL", "OSC CLUB"]);
    expect(grouped[0]?.events.map((event) => event.id)).toEqual(["ecell-near", "ecell-later"]);
    expect(grouped[1]?.events.map((event) => event.id)).toEqual(["osc-near", "osc-later"]);
  });
});
