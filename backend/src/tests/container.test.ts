// complementar: container.ts mínimo da Parte 01 (a escolha entre memória e Postgres entra na Parte 03)
import { buildDependencies } from "../container";
import { buildTestConfig } from "./helpers/testConfig";

describe("container", () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe("buildDependencies", () => {

        it("should keep the same config and start without repositories or integrations", () => {
            // ARRANGE
            const config = buildTestConfig();

            // ACT
            const deps = buildDependencies(config);

            // ASSERT
            expect(deps.config).toBe(config);
            expect(deps.repositories).toEqual({});
            expect(deps.integrations).toEqual({});
        });
    });
});
