import { describe, expect, it } from "vitest";
import { z } from "zod";

const serverSchema = z.object({
  DATABASE_URL: z.string().url(),
  DIRECT_URL: z.string().url(),
  BETTER_AUTH_SECRET: z.string().min(1),
  BETTER_AUTH_URL: z.string().url(),
  GOOGLE_CLIENT_ID: z.string().min(1),
  GOOGLE_CLIENT_SECRET: z.string().min(1),
});

describe("server env schema", () => {
  it("rejects a missing DATABASE_URL", () => {
    const result = serverSchema.safeParse({
      DATABASE_URL: undefined,
      DIRECT_URL: "postgres://user:pass@host/db",
      BETTER_AUTH_SECRET: "secret",
      BETTER_AUTH_URL: "http://localhost:3000",
      GOOGLE_CLIENT_ID: "id",
      GOOGLE_CLIENT_SECRET: "secret",
    });
    expect(result.success).toBe(false);
  });

  it("accepts a fully populated env", () => {
    const result = serverSchema.safeParse({
      DATABASE_URL: "postgres://user:pass@host/db",
      DIRECT_URL: "postgres://user:pass@host/db",
      BETTER_AUTH_SECRET: "secret",
      BETTER_AUTH_URL: "http://localhost:3000",
      GOOGLE_CLIENT_ID: "id",
      GOOGLE_CLIENT_SECRET: "secret",
    });
    expect(result.success).toBe(true);
  });
});
