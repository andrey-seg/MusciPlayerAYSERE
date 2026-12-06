import { ErrorCode } from "../enums/ErrorCode";

export interface IApiResponse<T>{
    success: boolean;
    data?: T;
    error?: string;
    code?: ErrorCode;
}
