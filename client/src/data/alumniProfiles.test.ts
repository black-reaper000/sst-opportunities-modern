/* Alumni source-data tests: preserve record completeness, stable identifiers, and the official directory provenance required by the UI. */
import { describe, expect, it } from "vitest";
import { OFFICIAL_ALUMNI_DIRECTORY } from "./alumniProfiles";

describe("official alumni directory seed", () => {
  it("contains source-backed, uniquely identified profiles", () => {
    expect(OFFICIAL_ALUMNI_DIRECTORY).toHaveLength(15);
    expect(new Set(OFFICIAL_ALUMNI_DIRECTORY.map((profile) => profile.id)).size).toBe(OFFICIAL_ALUMNI_DIRECTORY.length);
    expect(OFFICIAL_ALUMNI_DIRECTORY.every((profile) => profile.name && profile.batch && profile.imageUrl && profile.officialDirectoryUrl.includes("scaler.com"))).toBe(true);
  });

  it("does not claim an unverified professional identity", () => {
    const profile = OFFICIAL_ALUMNI_DIRECTORY.find((item) => item.id === "ashutosh-kumar");
    expect(profile).toMatchObject({ confidence: "Unverified", role: "Directory profile" });
  });
});
