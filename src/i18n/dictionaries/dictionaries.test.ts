import { en } from "./en";
import { ptBR } from "./pt-br";

function collectKeyPaths(value: unknown, prefix = ""): string[] {
  if (value === null || typeof value !== "object") return [prefix];
  return Object.entries(value as Record<string, unknown>)
    .flatMap(([key, child]) => collectKeyPaths(child, prefix ? `${prefix}.${key}` : key))
    .sort();
}

function collectLeaves(value: unknown): unknown[] {
  if (value === null || typeof value !== "object") return [value];
  return Object.values(value as Record<string, unknown>).flatMap(collectLeaves);
}

describe("dictionaries", () => {
  it("have exactly the same keys in every locale", () => {
    expect(collectKeyPaths(en)).toEqual(collectKeyPaths(ptBR));
  });

  it("have no empty messages", () => {
    for (const leaf of [...collectLeaves(en), ...collectLeaves(ptBR)]) {
      expect(typeof leaf).toBe("string");
      expect((leaf as string).trim()).not.toBe("");
    }
  });
});
