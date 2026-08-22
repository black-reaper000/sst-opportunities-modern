/* Firebase configuration unit tests: keep the email-domain guard and required public configuration contract explicit. */
import { describe, expect, it } from "vitest";
import { hasFirebaseConfig, isSstEmail } from "./firebaseConfig";

describe("Firebase access requirements", () => {
  it("allows only SST email addresses", () => {
    expect(isSstEmail("student@sst.scaler.com")).toBe(true);
    expect(isSstEmail("STUDENT@SST.SCALER.COM")).toBe(true);
    expect(isSstEmail("student@example.com")).toBe(false);
  });

  it("requires all core Firebase client configuration values", () => {
    expect(hasFirebaseConfig({ apiKey: "key", authDomain: "domain", projectId: "project", storageBucket: "bucket", messagingSenderId: "sender", appId: "app" })).toBe(true);
    expect(hasFirebaseConfig({ apiKey: "key", projectId: "project" })).toBe(false);
  });
});
