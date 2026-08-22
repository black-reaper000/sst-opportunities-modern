/* Firebase connection validation: call the configured Firestore project endpoint without exposing managed values or mutating data. */
import { describe, expect, it } from "vitest";

describe("managed Firebase configuration", () => {
  it("is accepted by the configured Firestore project endpoint", async () => {
    const apiKey = process.env.VITE_FIREBASE_API_KEY;
    const projectId = process.env.VITE_FIREBASE_PROJECT_ID;

    expect(apiKey).toBeTruthy();
    expect(projectId).toBeTruthy();

    const response = await fetch(
      `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/users/__configuration_validation__?key=${apiKey}`,
    );
    const payload = (await response.json().catch(() => ({}))) as {
      error?: { message?: string };
    };
    const message = payload.error?.message ?? "";

    expect(message).not.toMatch(/api key not valid|api_key_invalid|invalid api key/i);
    expect(response.status).toBeLessThan(500);
  });
});
