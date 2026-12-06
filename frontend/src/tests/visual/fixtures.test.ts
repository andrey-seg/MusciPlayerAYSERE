/**
 * @jest-environment node
 */
// diagrama: docs/diagramas/atividade/comparacao-visual.md
import { ApiFixtures, resolveApiFixture } from "../../../visual/fixtures";

const FIXTURES: ApiFixtures = {
    "GET /api/health": { status: 200, body: { success: true, data: { status: "ok" } } },
    "POST /api/auth/login": { status: 200, body: { success: true, data: { id: "u1" } } },
};

// igual ao notFound do back-end (Parte 01)
const NOT_FOUND = { status: 404, body: { success: false, error: "Route not found", code: "NOT_FOUND" } };

describe("fixtures", () => {

    describe("resolveApiFixture", () => {

        it.each([
            "http://localhost:4173/api/health?probe=1",
            "/api/health?probe=1",
            "/api/health",
        ])("should find the fixture of GET /api/health for %s", (url) => {
            // ARRANGE
            const expected = FIXTURES["GET /api/health"];

            // ACT
            const fixture = resolveApiFixture("GET", url, FIXTURES);

            // ASSERT
            expect(fixture).toEqual(expected);
        });

        it("should use the method in the key", () => {
            // ARRANGE
            const url = "http://localhost:4173/api/auth/login";

            // ACT
            const post = resolveApiFixture("POST", url, FIXTURES);
            const get = resolveApiFixture("GET", url, FIXTURES);

            // ASSERT
            expect(post).toEqual(FIXTURES["POST /api/auth/login"]);
            expect(get).toEqual(NOT_FOUND);
        });

        it("should answer 404 NOT_FOUND like the back-end when there is no fixture", () => {
            // ARRANGE
            const url = "http://localhost:4173/api/me/tracks?page=1";

            // ACT
            const fixture = resolveApiFixture("GET", url, FIXTURES);

            // ASSERT
            expect(fixture).toEqual(NOT_FOUND);
        });
    });
});
