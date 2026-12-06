import { NextFunction, Request, Response } from "express";
import { sendResponse } from "../common/sendResponse";
import { ErrorCode } from "../enums/ErrorCode";

// último middleware do app (sequencia/tratamento-de-erros.md): nunca expõe mensagem nem pilha do erro inesperado
export function errorHandler(error: unknown, req: Request, res: Response, next: NextFunction): void{

    const bodyErrorType = getBodyErrorType(error);

    if(bodyErrorType === "entity.parse.failed"){
        sendResponse(res, { success: false, error: `Malformed JSON`, code: ErrorCode.VALIDATION });
        return;
    }

    if(bodyErrorType === "entity.too.large"){
        sendResponse(res, { success: false, error: `Payload too large`, code: ErrorCode.VALIDATION });
        return;
    }

    if(bodyErrorType !== null){
        sendResponse(res, { success: false, error: `Invalid request body`, code: ErrorCode.VALIDATION });
        return;
    }

    // a resposta já começou: só o Express consegue encerrar a conexão
    if(res.headersSent){
        next(error);
        return;
    }

    console.error(error);
    sendResponse(res, { success: false, error: `Internal server error`, code: ErrorCode.INTERNAL });
}

// erro do leitor de corpo (express.json, body-parser): tem type e status 4xx; null para os demais
function getBodyErrorType(error: unknown): string | null{

    if(typeof error !== "object" || error === null || !("type" in error) || !("status" in error)){
        return null;
    }

    const { type, status } = error;

    if(typeof type !== "string" || typeof status !== "number" || status < 400 || status > 499){
        return null;
    }

    return type;
}
