// espelho exato de backend/src/interfaces/IApiResponse.ts e do enum ErrorCode (union, sem enum no front)
export type ErrorCode =
    | "VALIDATION" | "UNAUTHORIZED" | "NOT_FOUND" | "BUSINESS_RULE"
    | "RATE_LIMITED" | "INTERNAL" | "EXTERNAL_SERVICE";

export interface IApiResponse<T>{
    success: boolean;
    data?: T;
    error?: string;
    code?: ErrorCode;
}
