// diagrama: docs/diagramas/sequencia/tratamento-de-erros.md
import express from "express";
import request from "supertest";
import { sendResponse } from "../../common/sendResponse";
import { ErrorCode } from "../../enums/ErrorCode";
import { IApiResponse } from "../../interfaces/IApiResponse";

// app mínimo: a rota só repassa o resultado para o sendResponse
function buildApp(result: IApiResponse<unknown>, successStatus?: number){

    const app = express();

    app.get("/resultado", (req, res) => {
        sendResponse(res, result, successStatus);
    });

    return app;
}

describe("sendResponse", () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe("sendResponse", () => {

        // ramo "result.success"
        it("should answer 200 with the result when the result is a success", async () => {
            // ARRANGE
            const result: IApiResponse<{ status: string }> = { success: true, data: { status: "ok" } };

            // ACT
            const response = await request(buildApp(result)).get("/resultado");

            // ASSERT
            expect(response.status).toBe(200);
            expect(response.body).toEqual(result);
        });

        // ramo "result.success" com o status de criação
        it("should answer the given successStatus when the result is a success", async () => {
            // ARRANGE
            const result: IApiResponse<{ id: string }> = { success: true, data: { id: "track-1" } };

            // ACT
            const response = await request(buildApp(result, 201)).get("/resultado");

            // ASSERT
            expect(response.status).toBe(201);
            expect(response.body).toEqual(result);
        });

        // ramo "falha com code": STATUS_BY_CODE
        it.each([
            [ErrorCode.VALIDATION, 400],
            [ErrorCode.UNAUTHORIZED, 401],
            [ErrorCode.NOT_FOUND, 404],
            [ErrorCode.BUSINESS_RULE, 422],
            [ErrorCode.RATE_LIMITED, 429],
            [ErrorCode.INTERNAL, 500],
            [ErrorCode.EXTERNAL_SERVICE, 502],
        ])("should answer %s with status %d", async (code, status) => {
            // ARRANGE
            const result: IApiResponse<never> = { success: false, error: "Something failed", code };

            // ACT
            const response = await request(buildApp(result)).get("/resultado");

            // ASSERT
            expect(response.status).toBe(status);
            expect(response.body).toEqual(result);
        });

        it("should ignore successStatus when the result is a failure", async () => {
            // ARRANGE
            const result: IApiResponse<never> = { success: false, error: "Cannot find track.", code: ErrorCode.NOT_FOUND };

            // ACT
            const response = await request(buildApp(result, 201)).get("/resultado");

            // ASSERT
            expect(response.status).toBe(404);
        });

        // ramo "falha sem code"
        it("should answer 500 when a failure has no code", async () => {
            // ARRANGE
            const result: IApiResponse<never> = { success: false, error: "Something failed" };

            // ACT
            const response = await request(buildApp(result)).get("/resultado");

            // ASSERT
            expect(response.status).toBe(500);
            expect(response.body).toEqual(result);
        });
    });
});
