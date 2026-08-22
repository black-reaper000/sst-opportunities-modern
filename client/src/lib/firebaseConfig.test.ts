/* Firebase configuration unit tests: keep the email-domain guard and required public configuration contract explicit. */
import { describe, expect, it } from "vitest";
import { hasAdminAccess, hasFirebaseConfig, isOwner, isOwnerEmail, isSstEmail, OWNER_EMAIL, resolvePlatformRole } from "./firebaseConfig";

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

  it("bootstraps the permanent owner while centralizing role hierarchy", () => {
    expect(isOwnerEmail(OWNER_EMAIL)).toBe(true);
    expect(resolvePlatformRole(OWNER_EMAIL, "student")).toBe("owner");
    expect(resolvePlatformRole("admin@sst.scaler.com", "admin")).toBe("admin");
    expect(resolvePlatformRole("student@sst.scaler.com", "owner")).toBe("student");
    expect(hasAdminAccess("owner")).toBe(true);
    expect(hasAdminAccess("admin")).toBe(true);
    expect(hasAdminAccess("student")).toBe(false);
    expect(isOwner("owner")).toBe(true);
    expect(isOwner("admin")).toBe(false);
  });
});
