import { afterEach, describe, expect, it } from "vitest";
import { env } from "./env";

const VALID_SERVER_ENV = {
  DATABASE_URL: "postgres://user:pass@host/db",
  DIRECT_URL: "postgres://user:pass@host/db",
  BETTER_AUTH_SECRET: "secret",
  BETTER_AUTH_URL: "http://localhost:3000",
  GOOGLE_CLIENT_ID: "id",
  GOOGLE_CLIENT_SECRET: "secret",
};

const VALID_CLIENT_ENV = {
  NEXT_PUBLIC_APP_URL: "http://localhost:3000",
};

const originalEnv = { ...process.env };

function setEnv(vars: Record<string, string | undefined>) {
  for (const [key, value] of Object.entries(vars)) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
}

afterEach(() => {
  process.env = { ...originalEnv };
});

describe("env.server", () => {
  it("returns the validated env when all required vars are present", () => {
    setEnv(VALID_SERVER_ENV);
    expect(env.server()).toEqual(VALID_SERVER_ENV);
  });

  it("throws mentioning the missing field when a required var is absent", () => {
    setEnv({ ...VALID_SERVER_ENV, DATABASE_URL: undefined });
    expect(() => env.server()).toThrowError(/DATABASE_URL/);
  });
});

describe("env.client", () => {
  it("returns the validated env when NEXT_PUBLIC_APP_URL is present", () => {
    setEnv(VALID_CLIENT_ENV);
    expect(env.client()).toEqual(VALID_CLIENT_ENV);
  });

  it("throws mentioning the missing field when NEXT_PUBLIC_APP_URL is absent", () => {
    setEnv({ NEXT_PUBLIC_APP_URL: undefined });
    expect(() => env.client()).toThrowError(/NEXT_PUBLIC_APP_URL/);
  });
});
