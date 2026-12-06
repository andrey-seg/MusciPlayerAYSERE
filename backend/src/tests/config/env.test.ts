// diagrama: docs/diagramas/atividade/configuracao.md
import path from "path";
import { loadConfig, DEV_JWT_SECRET, DEV_ENCRYPTION_KEY } from "../../config/env";

const VALID_SECRET = "s".repeat(32);
const VALID_KEY_BYTES = Buffer.alloc(32, 1);
const VALID_KEY = VALID_KEY_BYTES.toString("base64");

// ambiente de produção completo; cada teste tira ou troca só o que verifica
function productionEnv(overrides: NodeJS.ProcessEnv = {}): NodeJS.ProcessEnv{

    return{
        NODE_ENV: "production",
        DATABASE_URL: "postgres://user:pass@ep-teste-pooler.sa-east-1.aws.neon.tech/aysere?sslmode=require",
        JWT_SECRET: VALID_SECRET,
        ENCRYPTION_KEY: VALID_KEY,
        APP_URL: "https://aysere-player.onrender.com",
        GOOGLE_CLIENT_ID: "client-id.apps.googleusercontent.com",
        GOOGLE_CLIENT_SECRET: "client-secret",
        ...overrides,
    };
}

// ambiente de desenvolvimento sem avisos: segredos válidos já definidos
function developmentEnv(overrides: NodeJS.ProcessEnv = {}): NodeJS.ProcessEnv{

    return{
        NODE_ENV: "development",
        JWT_SECRET: VALID_SECRET,
        ENCRYPTION_KEY: VALID_KEY,
        ...overrides,
    };
}

function captureErrorMessage(env: NodeJS.ProcessEnv): string{

    try{
        loadConfig(env);
    }catch(error){
        return (error as Error).message;
    }

    return "";
}

describe("env", () => {

    let warnSpy: jest.SpyInstance;

    beforeEach(() => {
        jest.clearAllMocks();
        warnSpy = jest.spyOn(console, "warn").mockImplementation(() => undefined);
    });

    afterEach(() => {
        warnSpy.mockRestore();
    });

    describe("loadConfig", () => {

        describe("NODE_ENV", () => {

            it("should mark the config as production when NODE_ENV is production", () => {
                // ARRANGE
                const env = productionEnv();

                // ACT
                const config = loadConfig(env);

                // ASSERT
                expect(config.isProduction).toBe(true);
                expect(config.nodeEnv).toBe("production");
            });

            it("should follow the development rules when NODE_ENV is test", () => {
                // ARRANGE
                const env = developmentEnv({ NODE_ENV: "test" });

                // ACT
                const config = loadConfig(env);

                // ASSERT
                expect(config.isProduction).toBe(false);
                expect(config.nodeEnv).toBe("test");
            });

            it("should default nodeEnv to development when NODE_ENV is not set", () => {
                // ARRANGE
                const env = developmentEnv({ NODE_ENV: undefined });

                // ACT
                const config = loadConfig(env);

                // ASSERT
                expect(config.isProduction).toBe(false);
                expect(config.nodeEnv).toBe("development");
            });
        });

        describe("PORT", () => {

            // decisão "PORT definido?" → não
            it("should use port 3000 when PORT is not set", () => {
                // ARRANGE
                const env = developmentEnv();

                // ACT
                const config = loadConfig(env);

                // ASSERT
                expect(config.port).toBe(3000);
            });

            // decisão "inteiro de 1 a 65535?" → sim
            it("should use PORT when it is an integer between 1 and 65535", () => {
                // ARRANGE
                const env = developmentEnv({ PORT: "8080" });

                // ACT
                const config = loadConfig(env);

                // ASSERT
                expect(config.port).toBe(8080);
            });

            // decisão "inteiro de 1 a 65535?" → não
            it.each(["abc", "0", "70000", "80.5"])("should report an error when PORT is %s", (port) => {
                // ARRANGE
                const env = developmentEnv({ PORT: port });

                // ACT
                const message = captureErrorMessage(env);

                // ASSERT
                expect(message).toContain("PORT must be an integer between 1 and 65535");
            });
        });

        describe("DATABASE_URL", () => {

            // decisão "DATABASE_URL definido?" → sim
            it("should keep DATABASE_URL when it is set", () => {
                // ARRANGE
                const env = developmentEnv({ DATABASE_URL: "postgres://localhost/aysere" });

                // ACT
                const config = loadConfig(env);

                // ASSERT
                expect(config.databaseUrl).toBe("postgres://localhost/aysere");
            });

            // decisão "produção?" → sim
            it("should report an error when DATABASE_URL is missing in production", () => {
                // ARRANGE
                const env = productionEnv({ DATABASE_URL: undefined });

                // ACT
                const message = captureErrorMessage(env);

                // ASSERT
                expect(message).toContain("DATABASE_URL is required in production");
            });

            // decisão "produção?" → não
            it("should use null when DATABASE_URL is missing outside production", () => {
                // ARRANGE
                const env = developmentEnv();

                // ACT
                const config = loadConfig(env);

                // ASSERT
                expect(config.databaseUrl).toBeNull();
            });

            // "definido" = presente e não vazio depois de trim()
            it("should treat a blank DATABASE_URL as not set", () => {
                // ARRANGE
                const env = productionEnv({ DATABASE_URL: "   " });

                // ACT
                const message = captureErrorMessage(env);

                // ASSERT
                expect(message).toContain("DATABASE_URL is required in production");
            });
        });

        describe("JWT_SECRET", () => {

            // decisão "JWT_SECRET definido?" → não, "produção?" → sim
            it("should report an error when JWT_SECRET is missing in production", () => {
                // ARRANGE
                const env = productionEnv({ JWT_SECRET: undefined });

                // ACT
                const message = captureErrorMessage(env);

                // ASSERT
                expect(message).toContain("JWT_SECRET is required in production");
            });

            // decisão "JWT_SECRET definido?" → não, "produção?" → não
            it("should use DEV_JWT_SECRET with a warning when JWT_SECRET is missing outside production", () => {
                // ARRANGE
                const env = developmentEnv({ JWT_SECRET: undefined });

                // ACT
                const config = loadConfig(env);

                // ASSERT
                expect(config.jwtSecret).toBe(DEV_JWT_SECRET);
                expect(DEV_JWT_SECRET.length).toBeGreaterThanOrEqual(32);
                expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining("JWT_SECRET"));
            });

            // decisão "32 caracteres ou mais?" → sim
            it("should keep JWT_SECRET when it has 32 characters or more", () => {
                // ARRANGE
                const env = productionEnv();

                // ACT
                const config = loadConfig(env);

                // ASSERT
                expect(config.jwtSecret).toBe(VALID_SECRET);
            });

            // decisão "32 caracteres ou mais?" → não, "produção?" → sim
            it("should report an error when JWT_SECRET is shorter than 32 characters in production", () => {
                // ARRANGE
                const env = productionEnv({ JWT_SECRET: "curto" });

                // ACT
                const message = captureErrorMessage(env);

                // ASSERT
                expect(message).toContain("JWT_SECRET must have at least 32 characters");
            });

            // decisão "32 caracteres ou mais?" → não, "produção?" → não
            it("should keep a short JWT_SECRET with a warning outside production", () => {
                // ARRANGE
                const env = developmentEnv({ JWT_SECRET: "segredo-curto" });

                // ACT
                const config = loadConfig(env);

                // ASSERT
                expect(config.jwtSecret).toBe("segredo-curto");
                expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining("JWT_SECRET"));
                expect(warnSpy).not.toHaveBeenCalledWith(expect.stringContaining("segredo-curto"));
            });
        });

        describe("JWT_EXPIRES_IN", () => {

            // decisão "JWT_EXPIRES_IN definido?" → não
            it("should default to 7d and a session of 7 days when JWT_EXPIRES_IN is not set", () => {
                // ARRANGE
                const env = developmentEnv();

                // ACT
                const config = loadConfig(env);

                // ASSERT
                expect(config.jwtExpiresIn).toBe("7d");
                expect(config.sessionMaxAgeMs).toBe(7 * 24 * 60 * 60 * 1000);
            });

            // decisão "inteiro seguido de s, m, h ou d?" → sim
            it.each([
                ["3600s", 3600 * 1000],
                ["30m", 30 * 60 * 1000],
                ["12h", 12 * 60 * 60 * 1000],
                ["1d", 24 * 60 * 60 * 1000],
            ])("should keep %s and convert it to %d ms", (expiresIn, expectedMs) => {
                // ARRANGE
                const env = developmentEnv({ JWT_EXPIRES_IN: expiresIn });

                // ACT
                const config = loadConfig(env);

                // ASSERT
                expect(config.jwtExpiresIn).toBe(expiresIn);
                expect(config.sessionMaxAgeMs).toBe(expectedMs);
            });

            // decisão "inteiro seguido de s, m, h ou d?" → não
            it.each(["7", "7 days", "1w", "-1d"])("should report an error when JWT_EXPIRES_IN is %s", (expiresIn) => {
                // ARRANGE
                const env = developmentEnv({ JWT_EXPIRES_IN: expiresIn });

                // ACT
                const message = captureErrorMessage(env);

                // ASSERT
                expect(message).toContain("JWT_EXPIRES_IN must look like 7d, 12h, 30m or 3600s");
            });
        });

        describe("ENCRYPTION_KEY", () => {

            // decisão "ENCRYPTION_KEY definido?" → não, "produção?" → sim
            it("should report an error when ENCRYPTION_KEY is missing in production", () => {
                // ARRANGE
                const env = productionEnv({ ENCRYPTION_KEY: undefined });

                // ACT
                const message = captureErrorMessage(env);

                // ASSERT
                expect(message).toContain("ENCRYPTION_KEY is required in production");
            });

            // decisão "ENCRYPTION_KEY definido?" → não, "produção?" → não
            it("should use DEV_ENCRYPTION_KEY with a warning when ENCRYPTION_KEY is missing outside production", () => {
                // ARRANGE
                const env = developmentEnv({ ENCRYPTION_KEY: undefined });

                // ACT
                const config = loadConfig(env);

                // ASSERT
                expect(config.encryptionKey.equals(DEV_ENCRYPTION_KEY)).toBe(true);
                expect(config.encryptionKey).toHaveLength(32);
                expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining("ENCRYPTION_KEY"));
            });

            // decisão "base64 que decodifica para exatamente 32 bytes?" → sim
            it("should decode a base64 ENCRYPTION_KEY of 32 bytes", () => {
                // ARRANGE
                const env = productionEnv();

                // ACT
                const config = loadConfig(env);

                // ASSERT
                expect(config.encryptionKey.equals(VALID_KEY_BYTES)).toBe(true);
            });

            // decisão "base64 que decodifica para exatamente 32 bytes?" → não
            it.each([
                ["16 bytes", Buffer.alloc(16, 1).toString("base64")],
                ["33 bytes", Buffer.alloc(33, 1).toString("base64")],
                ["texto que não é base64", "chave-curta"],
            ])("should report an error when ENCRYPTION_KEY has %s", (description, key) => {
                // ARRANGE
                const env = developmentEnv({ ENCRYPTION_KEY: key });

                // ACT
                const message = captureErrorMessage(env);

                // ASSERT
                expect(message).toContain("ENCRYPTION_KEY must be 32 bytes encoded in base64");
            });
        });

        describe("APP_URL", () => {

            // decisão "APP_URL definido?" → não, "produção?" → sim
            it("should report an error when APP_URL is missing in production", () => {
                // ARRANGE
                const env = productionEnv({ APP_URL: undefined });

                // ACT
                const message = captureErrorMessage(env);

                // ASSERT
                expect(message).toContain("APP_URL is required in production");
            });

            // decisão "APP_URL definido?" → não, "produção?" → não
            it("should default to the Vite address outside production", () => {
                // ARRANGE
                const env = developmentEnv();

                // ACT
                const config = loadConfig(env);

                // ASSERT
                expect(config.appUrl).toBe("http://localhost:5173");
            });

            // decisão "começa com http:// ou https://?" → sim
            it.each([
                ["https://aysere-player.onrender.com", "https://aysere-player.onrender.com"],
                ["https://aysere-player.onrender.com/", "https://aysere-player.onrender.com"],
                ["http://localhost:3000//", "http://localhost:3000"],
            ])("should keep %s without trailing slashes", (appUrl, expected) => {
                // ARRANGE
                const env = developmentEnv({ APP_URL: appUrl });

                // ACT
                const config = loadConfig(env);

                // ASSERT
                expect(config.appUrl).toBe(expected);
            });

            // decisão "começa com http:// ou https://?" → não
            it.each(["ftp://aysere.player", "aysere-player.onrender.com"])("should report an error when APP_URL is %s", (appUrl) => {
                // ARRANGE
                const env = developmentEnv({ APP_URL: appUrl });

                // ACT
                const message = captureErrorMessage(env);

                // ASSERT
                expect(message).toContain("APP_URL must start with http:// or https://");
            });
        });

        describe("SIGNUP_ENABLED", () => {

            // decisão "SIGNUP_ENABLED, sem espaços e em minúsculas, é 'true'?" → sim e não
            it.each([
                ["true", true],
                [" TRUE ", true],
                ["false", false],
                ["yes", false],
                [undefined, false],
            ])("should turn SIGNUP_ENABLED=%s into %s", (value, expected) => {
                // ARRANGE
                const env = developmentEnv({ SIGNUP_ENABLED: value });

                // ACT
                const config = loadConfig(env);

                // ASSERT
                expect(config.signupEnabled).toBe(expected);
            });
        });

        describe("GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET", () => {

            // decisão "GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET definidos?" → os dois
            it("should build the google config when both variables are set", () => {
                // ARRANGE
                const env = developmentEnv({ GOOGLE_CLIENT_ID: "id", GOOGLE_CLIENT_SECRET: "secret" });

                // ACT
                const config = loadConfig(env);

                // ASSERT
                expect(config.google).toEqual({ clientId: "id", clientSecret: "secret" });
            });

            // decisão → nenhum ou só um, "produção?" → sim
            it("should report one error for each missing Google variable in production", () => {
                // ARRANGE
                const env = productionEnv({ GOOGLE_CLIENT_ID: undefined, GOOGLE_CLIENT_SECRET: undefined });

                // ACT
                const message = captureErrorMessage(env);

                // ASSERT
                expect(message).toContain("GOOGLE_CLIENT_ID is required in production");
                expect(message).toContain("GOOGLE_CLIENT_SECRET is required in production");
            });

            it("should report only the missing Google variable in production", () => {
                // ARRANGE
                const env = productionEnv({ GOOGLE_CLIENT_SECRET: undefined });

                // ACT
                const message = captureErrorMessage(env);

                // ASSERT
                expect(message).toContain("GOOGLE_CLIENT_SECRET is required in production");
                expect(message).not.toContain("GOOGLE_CLIENT_ID is required");
            });

            // decisão "só um definido?" → não (nenhum): o aviso fica com o container (Parte 06)
            it("should use null without warnings when no Google variable is set outside production", () => {
                // ARRANGE
                const env = developmentEnv();

                // ACT
                const config = loadConfig(env);

                // ASSERT
                expect(config.google).toBeNull();
                expect(warnSpy).not.toHaveBeenCalled();
            });

            // decisão "só um definido?" → sim
            it("should use null with a warning naming the missing variable when only one is set outside production", () => {
                // ARRANGE
                const env = developmentEnv({ GOOGLE_CLIENT_ID: "id" });

                // ACT
                const config = loadConfig(env);

                // ASSERT
                expect(config.google).toBeNull();
                expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining("GOOGLE_CLIENT_SECRET"));
            });
        });

        describe("SMTP_*", () => {

            const smtpEnv: NodeJS.ProcessEnv = {
                SMTP_HOST: "smtp.gmail.com",
                SMTP_PORT: "465",
                SMTP_USER: "conta@gmail.com",
                SMTP_PASS: "senha-de-app",
                SMTP_FROM: "aysere.player <conta@gmail.com>",
            };

            // decisão "quantas das 5 variáveis..." → todas, "SMTP_PORT inteiro?" → sim
            it("should build the smtp config when the five variables are set", () => {
                // ARRANGE
                const env = developmentEnv(smtpEnv);

                // ACT
                const config = loadConfig(env);

                // ASSERT
                expect(config.smtp).toEqual({
                    host: "smtp.gmail.com",
                    port: 465,
                    user: "conta@gmail.com",
                    pass: "senha-de-app",
                    from: "aysere.player <conta@gmail.com>",
                });
            });

            // decisão "SMTP_PORT inteiro de 1 a 65535?" → não
            it("should report an error when SMTP_PORT is not a valid port", () => {
                // ARRANGE
                const env = developmentEnv({ ...smtpEnv, SMTP_PORT: "porta" });

                // ACT
                const message = captureErrorMessage(env);

                // ASSERT
                expect(message).toContain("SMTP_PORT must be an integer between 1 and 65535");
            });

            // decisão → nenhuma: o aviso do ConsoleEmailProvider fica com o container (Parte 04)
            it("should use null without warnings when no SMTP variable is set", () => {
                // ARRANGE
                const env = productionEnv();

                // ACT
                const config = loadConfig(env);

                // ASSERT
                expect(config.smtp).toBeNull();
                expect(warnSpy).not.toHaveBeenCalled();
            });

            // decisão → algumas
            it("should use null with a warning naming the missing variables when only some are set", () => {
                // ARRANGE
                const env = productionEnv({ SMTP_HOST: "smtp.gmail.com", SMTP_USER: "conta@gmail.com" });

                // ACT
                const config = loadConfig(env);

                // ASSERT
                expect(config.smtp).toBeNull();
                expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining("SMTP_PASS"));
                expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining("SMTP_PORT"));
                expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining("SMTP_FROM"));
            });
        });

        describe("frontendDistPath", () => {

            it("should resolve frontendDistPath to frontend/dist at the root of the repository", () => {
                // ARRANGE
                const env = developmentEnv();

                // ACT
                const config = loadConfig(env);

                // ASSERT
                expect(config.frontendDistPath).toBe(path.resolve(__dirname, "../../../../frontend/dist"));
            });
        });

        describe("erros reunidos", () => {

            // decisão "erros.length > 0?" → sim
            it("should list every missing required variable in a single error in production", () => {
                // ARRANGE
                const env: NodeJS.ProcessEnv = { NODE_ENV: "production" };

                // ACT
                const message = captureErrorMessage(env);

                // ASSERT
                expect(message).toContain("Invalid environment configuration");
                expect(message).toContain("DATABASE_URL");
                expect(message).toContain("JWT_SECRET");
                expect(message).toContain("ENCRYPTION_KEY");
                expect(message).toContain("APP_URL");
                expect(message).toContain("GOOGLE_CLIENT_ID");
                expect(message).toContain("GOOGLE_CLIENT_SECRET");
            });

            // decisão "erros.length > 0?" → não
            it("should return the complete config for a valid production environment", () => {
                // ARRANGE
                const env = productionEnv();

                // ACT
                const config = loadConfig(env);

                // ASSERT
                expect(config).toEqual({
                    nodeEnv: "production",
                    isProduction: true,
                    port: 3000,
                    databaseUrl: "postgres://user:pass@ep-teste-pooler.sa-east-1.aws.neon.tech/aysere?sslmode=require",
                    jwtSecret: VALID_SECRET,
                    jwtExpiresIn: "7d",
                    sessionMaxAgeMs: 7 * 24 * 60 * 60 * 1000,
                    encryptionKey: VALID_KEY_BYTES,
                    appUrl: "https://aysere-player.onrender.com",
                    signupEnabled: false,
                    google: { clientId: "client-id.apps.googleusercontent.com", clientSecret: "client-secret" },
                    smtp: null,
                    frontendDistPath: path.resolve(__dirname, "../../../../frontend/dist"),
                });
            });

            it("should never include secret values in errors or warnings", () => {
                // ARRANGE
                const env = productionEnv({ JWT_SECRET: "segredo-curto", ENCRYPTION_KEY: "chave-invalida" });

                // ACT
                const message = captureErrorMessage(env);

                // ASSERT
                expect(message).toContain("JWT_SECRET");
                expect(message).not.toContain("segredo-curto");
                expect(message).not.toContain("chave-invalida");
            });
        });
    });
});
