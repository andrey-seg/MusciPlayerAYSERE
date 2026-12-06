export enum ErrorCode{
    VALIDATION = "VALIDATION",             // formato inválido do request  → 400
    UNAUTHORIZED = "UNAUTHORIZED",         // sem sessão ou sessão inválida → 401
    NOT_FOUND = "NOT_FOUND",               // entidade inexistente         → 404
    BUSINESS_RULE = "BUSINESS_RULE",       // regra do model violada       → 422
    RATE_LIMITED = "RATE_LIMITED",         // excesso de tentativas        → 429
    INTERNAL = "INTERNAL",                 // erro inesperado              → 500
    EXTERNAL_SERVICE = "EXTERNAL_SERVICE", // falha em serviço externo     → 502
}
