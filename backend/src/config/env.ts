import path from "path";

// configuração validada uma única vez, na inicialização (seção 3.3 e atividade/configuracao.md)
export interface AppConfig{
    nodeEnv: string;
    isProduction: boolean;
    port: number;
    databaseUrl: string | null;
    jwtSecret: string;
    jwtExpiresIn: string;
    sessionMaxAgeMs: number;
    encryptionKey: Buffer;
    appUrl: string;
    signupEnabled: boolean;
    google: { clientId: string; clientSecret: string } | null;
    smtp: { host: string; port: number; user: string; pass: string; from: string } | null;
    frontendDistPath: string;
}

// valores fixos de desenvolvimento: em produção a ausência das variáveis é erro
export const DEV_JWT_SECRET = "aysere-player-development-jwt-secret-not-for-production";
export const DEV_ENCRYPTION_KEY = Buffer.from("aysere-player-dev-encryption-key", "utf8");

const DEFAULT_PORT = 3000;
const DEFAULT_JWT_EXPIRES_IN = "7d";
const DEFAULT_APP_URL = "http://localhost:5173";
const MIN_JWT_SECRET_LENGTH = 32;
const ENCRYPTION_KEY_BYTES = 32;
const SMTP_VARIABLES = ["SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASS", "SMTP_FROM"];
const MS_BY_UNIT: Record<string, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
};

// único lugar que lê variáveis de ambiente; os erros são reunidos e lançados juntos (fail fast)
export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig{

    const nodeEnv = readVariable(env, "NODE_ENV") ?? "development";
    const isProduction = nodeEnv === "production";
    const errors: string[] = [];

    const port = readPort(env, errors);
    const databaseUrl = readDatabaseUrl(env, isProduction, errors);
    const jwtSecret = readJwtSecret(env, isProduction, errors);
    const jwtExpiresIn = readVariable(env, "JWT_EXPIRES_IN") ?? DEFAULT_JWT_EXPIRES_IN;
    const sessionMaxAgeMs = readSessionMaxAgeMs(jwtExpiresIn, errors);
    const encryptionKey = readEncryptionKey(env, isProduction, errors);
    const appUrl = readAppUrl(env, isProduction, errors);
    const signupEnabled = readVariable(env, "SIGNUP_ENABLED")?.toLowerCase() === "true";
    const google = readGoogle(env, isProduction, errors);
    const smtp = readSmtp(env, errors);
    // config/env.ts fica três níveis abaixo da raiz, tanto em src/ quanto em dist/
    const frontendDistPath = path.resolve(__dirname, "../../../frontend/dist");

    if(errors.length > 0){
        throw new Error(`Invalid environment configuration: ${errors.join("; ")}`);
    }

    return{
        nodeEnv,
        isProduction,
        port,
        databaseUrl,
        jwtSecret,
        jwtExpiresIn,
        sessionMaxAgeMs,
        encryptionKey,
        appUrl,
        signupEnabled,
        google,
        smtp,
        frontendDistPath,
    };
}

// As funções abaixo registram o erro na lista e devolvem um valor de reserva, que nunca chega
// ao AppConfig: com qualquer erro, loadConfig lança antes de montar o retorno.
// Avisos e erros citam só o nome da variável, nunca o valor.

// "definido" = presente e não vazio depois de trim()
function readVariable(env: NodeJS.ProcessEnv, name: string): string | null{

    const value = env[name]?.trim();

    if(value === undefined || value === ""){
        return null;
    }

    return value;
}

// inteiro de 1 a 65535 (PORT e SMTP_PORT)
function parsePort(value: string): number | null{

    const port = Number(value);

    if(!/^\d+$/.test(value) || port < 1 || port > 65535){
        return null;
    }

    return port;
}

function readPort(env: NodeJS.ProcessEnv, errors: string[]): number{

    const value = readVariable(env, "PORT");

    if(value === null){
        return DEFAULT_PORT;
    }

    const port = parsePort(value);

    if(port === null){
        errors.push(`PORT must be an integer between 1 and 65535`);
        return DEFAULT_PORT;
    }

    return port;
}

// sem banco fora de produção: o container usa os repositórios em memória (Parte 03)
function readDatabaseUrl(env: NodeJS.ProcessEnv, isProduction: boolean, errors: string[]): string | null{

    const value = readVariable(env, "DATABASE_URL");

    if(value === null && isProduction){
        errors.push(`DATABASE_URL is required in production`);
    }

    return value;
}

function readJwtSecret(env: NodeJS.ProcessEnv, isProduction: boolean, errors: string[]): string{

    const value = readVariable(env, "JWT_SECRET");

    if(value === null){
        if(isProduction){
            errors.push(`JWT_SECRET is required in production`);
            return "";
        }

        console.warn(`[config] JWT_SECRET is not set: using the development secret. Never use it in production.`);
        return DEV_JWT_SECRET;
    }

    if(value.length < MIN_JWT_SECRET_LENGTH){
        if(isProduction){
            errors.push(`JWT_SECRET must have at least 32 characters`);
            return "";
        }

        console.warn(`[config] JWT_SECRET has less than 32 characters: use a longer random secret in production.`);
    }

    return value;
}

// validade do JWT e do cookie (seção 3.5): número inteiro seguido de s, m, h ou d
function readSessionMaxAgeMs(jwtExpiresIn: string, errors: string[]): number{

    const match = /^(\d+)([smhd])$/.exec(jwtExpiresIn);

    if(match === null){
        errors.push(`JWT_EXPIRES_IN must look like 7d, 12h, 30m or 3600s`);
        return 0;
    }

    return Number(match[1]) * MS_BY_UNIT[match[2]];
}

function readEncryptionKey(env: NodeJS.ProcessEnv, isProduction: boolean, errors: string[]): Buffer{

    const value = readVariable(env, "ENCRYPTION_KEY");

    if(value === null){
        if(isProduction){
            errors.push(`ENCRYPTION_KEY is required in production`);
            return Buffer.alloc(0);
        }

        console.warn(`[config] ENCRYPTION_KEY is not set: using the development key. Never use it in production.`);
        return DEV_ENCRYPTION_KEY;
    }

    const key = Buffer.from(value, "base64");

    // Buffer.from ignora caracteres inválidos: só aceita se a volta para base64 reproduz o texto
    if(key.length !== ENCRYPTION_KEY_BYTES || key.toString("base64") !== value){
        errors.push(`ENCRYPTION_KEY must be 32 bytes encoded in base64`);
        return Buffer.alloc(0);
    }

    return key;
}

function readAppUrl(env: NodeJS.ProcessEnv, isProduction: boolean, errors: string[]): string{

    const value = readVariable(env, "APP_URL");

    if(value === null){
        if(isProduction){
            errors.push(`APP_URL is required in production`);
            return "";
        }

        return DEFAULT_APP_URL;
    }

    if(!/^https?:\/\//.test(value)){
        errors.push(`APP_URL must start with http:// or https://`);
        return "";
    }

    return value.replace(/\/+$/, "");
}

// sem as duas variáveis fora de produção: o container usa o FakeGoogleDriveClient (Parte 06)
function readGoogle(env: NodeJS.ProcessEnv, isProduction: boolean, errors: string[]): AppConfig["google"]{

    const clientId = readVariable(env, "GOOGLE_CLIENT_ID");
    const clientSecret = readVariable(env, "GOOGLE_CLIENT_SECRET");

    if(clientId !== null && clientSecret !== null){
        return{ clientId, clientSecret };
    }

    const missing: string[] = [];

    if(clientId === null){
        missing.push("GOOGLE_CLIENT_ID");
    }

    if(clientSecret === null){
        missing.push("GOOGLE_CLIENT_SECRET");
    }

    if(isProduction){
        for(const name of missing){
            errors.push(`${name} is required in production`);
        }

        return null;
    }

    // só uma definida: configuração pela metade, provavelmente esquecida
    if(missing.length === 1){
        console.warn(`[config] Google OAuth ignored: ${missing[0]} is not set.`);
    }

    return null;
}

// sem as cinco variáveis: o container usa o ConsoleEmailProvider (Parte 04), inclusive em produção
function readSmtp(env: NodeJS.ProcessEnv, errors: string[]): AppConfig["smtp"]{

    const host = readVariable(env, "SMTP_HOST");
    const port = readVariable(env, "SMTP_PORT");
    const user = readVariable(env, "SMTP_USER");
    const pass = readVariable(env, "SMTP_PASS");
    const from = readVariable(env, "SMTP_FROM");

    if(host !== null && port !== null && user !== null && pass !== null && from !== null){

        const smtpPort = parsePort(port);

        if(smtpPort === null){
            errors.push(`SMTP_PORT must be an integer between 1 and 65535`);
            return null;
        }

        return{ host, port: smtpPort, user, pass, from };
    }

    const missing = SMTP_VARIABLES.filter((name) => readVariable(env, name) === null);

    // nenhuma definida não gera aviso aqui (o container avisa); algumas é configuração pela metade
    if(missing.length < SMTP_VARIABLES.length){
        console.warn(`[config] SMTP ignored: ${missing.join(", ")} not set. E-mails will be written to the log.`);
    }

    return null;
}
