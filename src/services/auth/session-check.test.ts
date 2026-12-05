import { createSessionCheck } from "./session-check";
import type { SessionReader } from "./session-reader";

const request = new Request("http://localhost/en/dashboard", {
  headers: { cookie: "better-auth.session_token=abc.sig" },
});

describe("createSessionCheck", () => {
  it("accepts the request when the reader finds a session in its headers", async () => {
    const reader: SessionReader = {
      getSessionUser: jest.fn(async () => ({ id: "1", name: "Demo", email: "demo@bix.dev" })),
    };

    expect(await createSessionCheck(reader)(request)).toBe(true);
    expect(reader.getSessionUser).toHaveBeenCalledWith(request.headers);
  });

  it("rejects missing, invalid or expired tokens (the reader returns null)", async () => {
    const reader: SessionReader = { getSessionUser: async () => null };
    expect(await createSessionCheck(reader)(request)).toBe(false);
  });

  it("treats a failing check as signed out", async () => {
    const error = jest.spyOn(console, "error").mockImplementation(() => {});
    const reader: SessionReader = {
      getSessionUser: async () => {
        throw new Error("misconfigured");
      },
    };

    expect(await createSessionCheck(reader)(request)).toBe(false);
    expect(error).toHaveBeenCalled();
    error.mockRestore();
  });
});
