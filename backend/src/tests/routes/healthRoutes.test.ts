// diagrama: docs/diagramas/sequencia/health.md
import request from "supertest";
import { createApp } from "../../app";
import { buildTestDeps } from "../helpers/testApp";

describe("healthRoutes", () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe("GET /api/health", () => {

        // ramo "GET /api/health"
        it("should answer 200 with status ok", async () => {
            // ARRANGE
            const app = createApp(buildTestDeps());

            // ACT
            const response = await request(app).get("/api/health");

            // ASSERT
            expect(response.status).toBe(200);
            expect(response.body).toEqual({ success: true, data: { status: "ok" } });
        });

        // nota "não acessa banco, repositórios nem integrações"
        it("should answer 200 when no database is configured", async () => {
            // ARRANGE
            const app = createApp(buildTestDeps({ databaseUrl: null }));

            // ACT
            const response = await request(app).get("/api/health");

            // ASSERT
            expect(response.status).toBe(200);
            expect(response.body).toEqual({ success: true, data: { status: "ok" } });
        });

        // rota pública: nenhum cookie de sessão é enviado
        it("should not require a session cookie", async () => {
            // ARRANGE
            const app = createApp(buildTestDeps());

            // ACT
            const response = await request(app).get("/api/health");

            // ASSERT
            expect(response.headers["set-cookie"]).toBeUndefined();
            expect(response.status).toBe(200);
        });

        // ramo "HEAD /api/health"
        it("should answer HEAD with 200 and no body", async () => {
            // ARRANGE
            const app = createApp(buildTestDeps());

            // ACT
            const response = await request(app).head("/api/health");

            // ASSERT
            expect(response.status).toBe(200);
            expect(response.text).toBeFalsy();
        });

        // ramo "outro método"
        it("should answer 404 NOT_FOUND for other methods", async () => {
            // ARRANGE
            const app = createApp(buildTestDeps());

            // ACT
            const response = await request(app).post("/api/health").send({});

            // ASSERT
            expect(response.status).toBe(404);
            expect(response.body).toEqual({ success: false, error: "Route not found", code: "NOT_FOUND" });
        });
    });
});
