import { Request, Response } from "express";
import { sendResponse } from "../common/sendResponse";
import { ErrorCode } from "../enums/ErrorCode";

// montado com app.use("/api", notFound), depois de todas as rotas da API: nunca responde fora de /api
export function notFound(req: Request, res: Response): void{
    sendResponse(res, { success: false, error: `Route not found`, code: ErrorCode.NOT_FOUND });
}
