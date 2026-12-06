import { Response } from "express";
import { IApiResponse } from "../interfaces/IApiResponse";
import { ErrorCode } from "../enums/ErrorCode";

const STATUS_BY_CODE: Record<ErrorCode, number> = {
    [ErrorCode.VALIDATION]: 400,
    [ErrorCode.UNAUTHORIZED]: 401,
    [ErrorCode.NOT_FOUND]: 404,
    [ErrorCode.BUSINESS_RULE]: 422,
    [ErrorCode.RATE_LIMITED]: 429,
    [ErrorCode.INTERNAL]: 500,
    [ErrorCode.EXTERNAL_SERVICE]: 502,
};

// único lugar que decide o status HTTP de uma resposta da API
export function sendResponse<T>(res: Response, result: IApiResponse<T>, successStatus = 200): void{

    const status = result.success ? successStatus : STATUS_BY_CODE[result.code ?? ErrorCode.INTERNAL];

    res.status(status).json(result);
}
