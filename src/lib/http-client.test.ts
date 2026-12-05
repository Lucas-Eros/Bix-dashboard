import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  API_PATHS,
  createDemoHttpClient,
  createFetchHttpClient,
  createHttpClient,
  HttpError,
} from "./http-client";

function jsonResponse(body: string, status = 200) {
  return new Response(body, { status, headers: { "Content-Type": "application/json" } });
}

describe("live mode (fetch)", () => {
  it("GETs the base URL plus the path, keeping the base path, and parses JSON", async () => {
    const fetchFn = jest.fn(async () => jsonResponse('[{"id":1}]'));
    const client = createFetchHttpClient({
      baseUrl: "https://api.example.com/v1/",
      headers: { "X-Api-Key": "test" },
      fetchFn,
    });

    await expect(client.getJson("/transactions")).resolves.toEqual([{ id: 1 }]);

    const [url, init] = fetchFn.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.example.com/v1/transactions");
    expect(init).toMatchObject({
      method: "GET",
      headers: { Accept: "application/json", "X-Api-Key": "test" },
    });
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it("turns non-2xx responses into an HttpError with the status", async () => {
    const client = createFetchHttpClient({
      baseUrl: "https://api.example.com",
      fetchFn: async () => jsonResponse("{}", 503),
    });

    const error = await client.getJson("/transactions").catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(HttpError);
    expect(error).toMatchObject({ status: 503, url: "https://api.example.com/transactions" });
  });

  it("turns network failures and invalid JSON into an HttpError", async () => {
    const offline = createFetchHttpClient({
      baseUrl: "https://api.example.com",
      fetchFn: async () => {
        throw new TypeError("fetch failed");
      },
    });
    await expect(offline.getJson("/x")).rejects.toThrow(
      "Request to https://api.example.com/x failed",
    );

    const broken = createFetchHttpClient({
      baseUrl: "https://api.example.com",
      fetchFn: async () => jsonResponse("not json"),
    });
    await expect(broken.getJson("/x")).rejects.toThrow(/not valid JSON/);
  });
});

describe("demo mode (local files)", () => {
  it("answers a known path with the content of its file", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "bix-demo-"));
    const file = path.join(directory, "transactions.json");
    await writeFile(file, JSON.stringify([{ amount: "100" }]));

    const client = createDemoHttpClient({ "/transactions": file });
    await expect(client.getJson("/transactions")).resolves.toEqual([{ amount: "100" }]);
  });

  it("answers unknown paths with a 404 HttpError", async () => {
    const client = createDemoHttpClient({});
    await expect(client.getJson("/nope")).rejects.toMatchObject({ name: "HttpError", status: 404 });
    await expect(client.getJson("toString")).rejects.toMatchObject({ status: 404 });
  });

  it("serves the bundled dataset for /transactions by default", async () => {
    const payload = await createDemoHttpClient().getJson(API_PATHS.transactions);
    expect(Array.isArray(payload) && payload.length).toBe(50000);
  });
});

describe("createHttpClient", () => {
  it("never touches the network in demo mode", async () => {
    const fetchSpy = jest.spyOn(globalThis, "fetch");
    const client = createHttpClient({ kind: "demo" });

    await client.getJson(API_PATHS.transactions);

    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });

  it("calls the configured API in live mode", async () => {
    const fetchSpy = jest.spyOn(globalThis, "fetch").mockResolvedValue(jsonResponse("[]"));
    const client = createHttpClient({ kind: "live", baseUrl: "https://api.example.com" });

    await expect(client.getJson(API_PATHS.transactions)).resolves.toEqual([]);
    expect(fetchSpy).toHaveBeenCalledWith(
      "https://api.example.com/transactions",
      expect.objectContaining({ method: "GET" }),
    );
    fetchSpy.mockRestore();
  });
});
