/* Firebase configuration helpers: validate public web configuration and SST-only access without embedding values in source. */
export const clubOptions = [
  "E-CELL",
  "AI ML CLUB",
  "OSC CLUB",
  "CP CLUB",
  "CULTURAL CLUB",
  "SPORTS CLUB",
  "404 MEDIA CLUB",
  "ORATORS SOCIETY",
] as const;

export type Club = (typeof clubOptions)[number];
export const OWNER_EMAIL = "raghav.26bcs10384@sst.scaler.com";
export type PlatformRole = "owner" | "admin" | "student";

export type FirebaseConfigInput = {
  apiKey?: string;
  authDomain?: string;
  projectId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
  measurementId?: string;
};

export function isSstEmail(email?: string | null) {
  return Boolean(email && email.trim().toLowerCase().endsWith("@sst.scaler.com"));
}

export function isOwnerEmail(email?: string | null) {
  return email?.trim().toLowerCase() === OWNER_EMAIL;
}

export function resolvePlatformRole(email?: string | null, storedRole?: unknown): PlatformRole {
  if (isOwnerEmail(email)) return "owner";
  return storedRole === "admin" ? "admin" : "student";
}

export function hasAdminAccess(role?: PlatformRole | null) {
  return role === "owner" || role === "admin";
}

export function isOwner(role?: PlatformRole | null) {
  return role === "owner";
}

export function hasFirebaseConfig(config: FirebaseConfigInput) {
  return Boolean(config.apiKey && config.authDomain && config.projectId && config.storageBucket && config.messagingSenderId && config.appId);
}
