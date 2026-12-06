// diagrama: docs/diagramas/fluxo/bundles.md
import { isDevelopmentBuild } from "../../shared/lib/isDevelopmentBuild";

// no Jest o NODE_ENV é "test"; cada teste troca o valor e o afterEach devolve o original
const ORIGINAL_NODE_ENV = process.env.NODE_ENV;

describe("isDevelopmentBuild", () => {

    afterEach(() => {
        process.env.NODE_ENV = ORIGINAL_NODE_ENV;
    });

    describe("isDevelopmentBuild", () => {

        // o Vite troca process.env.NODE_ENV pelo modo: o /__kit só existe no npm run dev
        it.each([
            { nodeEnv: "development", expected: true },
            { nodeEnv: "production", expected: false },
            { nodeEnv: "test", expected: false },
        ])("should return $expected when NODE_ENV is $nodeEnv", ({ nodeEnv, expected }) => {
            // ARRANGE
            process.env.NODE_ENV = nodeEnv;

            // ACT
            const result = isDevelopmentBuild();

            // ASSERT
            expect(result).toBe(expected);
        });
    });
});
