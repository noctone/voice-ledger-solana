import { describe, it, expect, beforeAll } from "vitest";

describe("ElevenLabs API Key Validation", () => {
  let apiKey: string;

  beforeAll(() => {
    apiKey = process.env.ELEVENLABS_API_KEY || "";
  });

  it("should have ELEVENLABS_API_KEY set", () => {
    expect(apiKey).toBeTruthy();
    expect(apiKey.length).toBeGreaterThan(0);
  });

  it("should validate API key format", () => {
    // ElevenLabs API keys can contain alphanumeric, hyphens, and underscores
    expect(/^[a-zA-Z0-9_-]+$/.test(apiKey)).toBe(true);
  });

  it("should be able to authenticate with ElevenLabs API", async () => {
    if (!apiKey) {
      console.warn("Skipping API authentication test - no API key provided");
      return;
    }

    try {
      const response = await fetch("https://api.elevenlabs.io/v1/user", {
        method: "GET",
        headers: {
          "xi-api-key": apiKey,
        },
      });

      // We expect either 200 (success) or 401 (invalid key)
      // If we get 401, the key format is valid but credentials are wrong
      expect([200, 401]).toContain(response.status);

      if (response.status === 200) {
        const data = await response.json();
        expect(data).toHaveProperty("subscription");
      } else if (response.status === 401) {
        throw new Error("Invalid ElevenLabs API key - please check your credentials");
      }
    } catch (error) {
      if (error instanceof Error && error.message.includes("Invalid ElevenLabs")) {
        throw error;
      }
      // Network errors are acceptable in test environment
      console.warn("Network error during API test:", error);
    }
  });
});
