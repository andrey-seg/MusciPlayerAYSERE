/** @type {import("jest").Config} */
module.exports = {
    testEnvironment: "jsdom",
    transform: { "^.+\\.tsx?$": ["ts-jest", { tsconfig: "tsconfig.jest.json" }] },
    moduleNameMapper: { "\\.css$": "identity-obj-proxy" },
    setupFilesAfterEnv: ["<rootDir>/src/tests/setup.ts"],
    testMatch: ["**/src/tests/**/*.test.ts?(x)"],
};
