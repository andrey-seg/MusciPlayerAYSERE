// complementar: entradas do errorHandler que não são erros comuns (detalhe de implementação, sem diagrama)
import express from "express";
import request from "supertest";
import { errorHandler } from "../../middlewares/errorHandler";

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

        it("should answer 500 INTERNAL when the thrown value is not an Error", async () => {
            // ARRANGE
            const app = express();

            app.get("/texto", () => {
                throw "falha sem objeto Error";
            });
            app.use(errorHandler);

            // ACT
            const response = await request(app).get("/texto");

            // ASSERT
            expect(response.status).toBe(500);
            expect(response.body).toEqual({ success: false, error: "Internal server error", code: "INTERNAL" });
            expect(errorSpy).toHaveBeenCalledWith("falha sem objeto Error");
        });

        it("should treat an error with a body type but a 5xx status as unexpected", async () => {
            // ARRANGE
            const app = express();

            app.get("/falso", () => {
                throw Object.assign(new Error("falha do servidor"), { type: "entity.parse.failed", status: 500 });
            });
            app.use(errorHandler);

            // ACT
            const response = await request(app).get("/falso");

            // ASSERT
            expect(response.status).toBe(500);
            expect(response.body).toEqual({ success: false, error: "Internal server error", code: "INTERNAL" });
            expect(errorSpy).toHaveBeenCalledTimes(1);
        });
    });
});
