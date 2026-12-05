import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";

/** SHA-256 of the dataset exactly as it was delivered with the challenge. */
const ORIGINAL_DATASET_SHA256 = "70b3bd8a612ed5e53ade3d5818c4473df339c837d36f551c4c97a9e6e040e8f9";

describe("transactions dataset", () => {
  it("is byte-for-byte identical to the delivered file", async () => {
    const content = await readFile(path.join(process.cwd(), "data", "transactions.json"));
    const digest = createHash("sha256").update(content).digest("hex");

    expect(digest).toBe(ORIGINAL_DATASET_SHA256);
  });
});
