// diagrama: docs/diagramas/sequencia/tratamento-de-erros.md
import express, { NextFunction, Request, Response } from "express";
import request from "supertest";
import { errorHandler } from "../../middlewares/errorHandler";

// app mínimo com o mesmo express.json do app.ts e o errorHandler no fim
function buildApp(){

    const app = express();

    app.use(express.json({ limit: "256kb" }));

    app.post("/eco", (req, res) => {
        res.status(200).json({ success: true, data: req.body });
    });

    app.get("/quebra", () => {
        throw new Error("detalhe interno que não pode vazar");
    });

    app.get("/quebra-assincrona", async () => {
        throw new Error("falha assíncrona interna");
    });

    app.use(errorHandler);

    return app;
}

describe("errorHandler", () => {

    let errorSpy: jest.SpyInstance;

    beforeEach(() => {
        jest.clearAllMocks();
        errorSpy = jest.spyOn(console, "error").mockImplementation(() => undefined);
    });

    afterEach(() => {
        errorSpy.mockRestore();
    });

    describe("errorHandler", () => {

        // ramo "express.json falha: JSON malformado"
        it("should answer 400 VALIDATION Malformed JSON when the body is not valid JSON", async () => {
            // ARRANGE
            const app = buildApp();

            // ACT
            const response = await request(app).post("/eco").set("Content-Type", "application/json").send("{ruim");

            // ASSERT
            expect(response.status).toBe(400);
            expect(response.body).toEqual({ success: false, error: "Malformed JSON", code: "VALIDATION" });
            expect(errorSpy).not.toHaveBeenCalled();
        });

        // ramo "express.json falha: corpo acima de 256kb"
        it("should answer 400 VALIDATION Payload too large when the body passes 256kb", async () => {
            // ARRANGE
            const app = buildApp();
            const body = JSON.stringify({ texto: "x".repeat(300 * 1024) });

            // ACT
            const response = await request(app).post("/eco").set("Content-Type", "application/json").send(body);

            // ASSERT
            expect(response.status).toBe(400);
            expect(response.body).toEqual({ success: false, error: "Payload too large", code: "VALIDATION" });
            expect(errorSpy).not.toHaveBeenCalled();
        });

        // ramo "express.json falha: outro erro 4xx do corpo"
        it("should answer 400 VALIDATION Invalid request body for other client errors of the body parser", async () => {
            // ARRANGE
            const app = buildApp();

            // ACT
            const response = await request(app).post("/eco").set("Content-Type", "application/json; charset=klingon").send("{}");

            // ASSERT
            expect(response.status).toBe(400);
            expect(response.body).toEqual({ success: false, error: "Invalid request body", code: "VALIDATION" });
        });

        // ramo "exceção inesperada" → "resposta ainda não começou"
        it("should log and answer 500 INTERNAL without exposing the error", async () => {
            // ARRANGE
            const app = buildApp();

            // ACT
            const response = await request(app).get("/quebra");

            // ASSERT
            expect(response.status).toBe(500);
            expect(response.body).toEqual({ success: false, error: "Internal server error", code: "INTERNAL" });
            expect(JSON.stringify(response.body)).not.toContain("detalhe interno");
            expect(errorSpy).toHaveBeenCalledTimes(1);
            expect(errorSpy).toHaveBeenCalledWith(expect.any(Error));
        });

        // ramo "exceção inesperada": rejeição de handler assíncrono (Express 5)
        it("should answer 500 INTERNAL when an async handler rejects", async () => {
            // ARRANGE
            const app = buildApp();

            // ACT
            const response = await request(app).get("/quebra-assincrona");

            // ASSERT
            expect(response.status).toBe(500);
            expect(response.body).toEqual({ success: false, error: "Internal server error", code: "INTERNAL" });
            expect(errorSpy).toHaveBeenCalledTimes(1);
        });

        // ramo "exceção inesperada" → "resposta já começou (res.headersSent)"
        it("should pass the same error to the next error handler when the response already started", async () => {
            // ARRANGE
            const original = new Error("falhou depois do envio");
            const delegated: unknown[] = [];
            const app = express();

            app.get("/parcial", (req, res, next) => {
                res.status(200);
                res.write("parcial");
                next(original);
            });
            // o errorHandler é chamado explicitamente: se ele lançar ou responder, o erro que chega abaixo muda
            app.use((error: unknown, req: Request, res: Response, next: NextFunction) => {
                errorHandler(error, req, res, next);
            });
            app.use((error: unknown, req: Request, res: Response, next: NextFunction) => {
                delegated.push(error);
                res.end();
            });

            // ACT
            const response = await request(app).get("/parcial");

            // ASSERT
            expect(response.status).toBe(200);
            expect(response.text).toBe("parcial");
            expect(delegated).toHaveLength(1);
            expect(delegated[0]).toBe(original);
            expect(errorSpy).not.toHaveBeenCalled();
        });
    });
});
