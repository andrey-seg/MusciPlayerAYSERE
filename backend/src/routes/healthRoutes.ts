import { Router } from "express";
import { sendResponse } from "../common/sendResponse";

// Health Check Path da Render (seção 3.6): público e sem tocar no banco; o Express responde HEAD com o GET
export function createHealthRouter(): Router{

    const router = Router();

    router.get("/", (req, res) => {
        sendResponse(res, { success: true, data: { status: "ok" } });
    });

    return router;
}
