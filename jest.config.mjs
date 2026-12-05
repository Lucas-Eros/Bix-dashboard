import nextJest from "next/jest.js";

const createJestConfig = nextJest({ dir: "./" });

/** @type {import('jest').Config} */
const config = {
  // Server code is the majority; component tests opt into jsdom with a docblock.
  testEnvironment: "node",
  setupFilesAfterEnv: ["<rootDir>/src/test/setup.ts"],
  testMatch: ["<rootDir>/src/**/*.test.{ts,tsx}"],
  moduleNameMapper: {
    // `server-only` throws outside the React Server bundle; tests run in plain Node.
    "^server-only$": "<rootDir>/src/test/empty-module.ts",
    "^@/(.*)$": "<rootDir>/src/$1",
  },
  coverageProvider: "v8",
  collectCoverageFrom: [
    "src/services/**/*.{ts,tsx}",
    "src/lib/**/*.{ts,tsx}",
    "src/i18n/**/*.{ts,tsx}",
    "src/proxy-handlers/**/*.{ts,tsx}",
    "!src/**/*.test.{ts,tsx}",
  ],
};

export default createJestConfig(config);
