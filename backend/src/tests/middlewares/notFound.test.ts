// diagrama: docs/diagramas/sequencia/tratamento-de-erros.md (ramo "nenhuma rota /api atende")
import express from "express";
import request from "supertest";
import { notFound } from "../../middlewares/notFound";

function buildApp(){

    const app = express();

    app.use("/api", notFound);

    return app;
}

describe("notFound", () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe("notFound", () => {

        it("should answer 404 with the standard body for an unknown GET", async () => {
            // ARRANGE
            const app = buildApp();

            // ACT
            const response = await request(app).get("/api/rota-que-nao-existe");

            // ASSERT
            expect(response.status).toBe(404);
            expect(response.body).toEqual({ success: false, error: "Route not found", code: "NOT_FOUND" });
        });

        it("should answer 404 with the standard body for an unknown POST", async () => {
            // ARRANGE
            const app = buildApp();

            // ACT
            const response = await request(app).post("/api/rota-que-nao-existe").send({ any: "body" });

            // ASSERT
            expect(response.status).toBe(404);
            expect(response.body).toEqual({ success: false, error: "Route not found", code: "NOT_FOUND" });
        });
    });
});
