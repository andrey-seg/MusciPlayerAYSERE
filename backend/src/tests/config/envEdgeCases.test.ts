// complementar: detalhes de leitura do loadConfig (espaços nas pontas e base64 estrito), sem diagrama próprio
import { loadConfig, DEV_JWT_SECRET } from "../../config/env";

const VALID_SECRET = "s".repeat(32);
const VALID_KEY = Buffer.alloc(32, 1).toString("base64");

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

        it("should ignore spaces around the values", () => {
            // ARRANGE
            const env: NodeJS.ProcessEnv = { JWT_SECRET: VALID_SECRET, ENCRYPTION_KEY: ` ${VALID_KEY} `, PORT: " 8080 ", APP_URL: " https://aysere.example.com/ " };

            // ACT
            const config = loadConfig(env);

            // ASSERT
            expect(config.port).toBe(8080);
            expect(config.appUrl).toBe("https://aysere.example.com");
            expect(config.encryptionKey).toHaveLength(32);
        });

        it("should treat a JWT_SECRET made only of spaces as not set", () => {
            // ARRANGE
            const env: NodeJS.ProcessEnv = { JWT_SECRET: "   ", ENCRYPTION_KEY: VALID_KEY };

            // ACT
            const config = loadConfig(env);

            // ASSERT
            expect(config.jwtSecret).toBe(DEV_JWT_SECRET);
            expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining("JWT_SECRET"));
        });

        it("should report an error when ENCRYPTION_KEY is base64url instead of base64", () => {
            // ARRANGE
            const key = Buffer.alloc(32, 0xfb).toString("base64url");
            const env: NodeJS.ProcessEnv = { JWT_SECRET: VALID_SECRET, ENCRYPTION_KEY: key };

            // ACT
            const message = captureErrorMessage(env);

            // ASSERT
            expect(Buffer.from(key, "base64")).toHaveLength(32);
            expect(message).toContain("ENCRYPTION_KEY must be 32 bytes encoded in base64");
        });
    });
});
