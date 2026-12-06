// complementar: types/express.d.ts (req.userId por declaration merging, usado pelo authenticate na Parte 04)
import express from "express";
import request from "supertest";

describe("express.d.ts", () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe("Request.userId", () => {

        it("should let a middleware set req.userId for the next handlers", async () => {
            // ARRANGE
            const app = express();

            app.use((req, res, next) => {
                req.userId = "user-123";
                next();
            });
            app.get("/dono", (req, res) => {
                res.json({ userId: req.userId ?? null });
            });

            // ACT
            const response = await request(app).get("/dono");

            // ASSERT
            expect(response.body).toEqual({ userId: "user-123" });
        });
    });
});
