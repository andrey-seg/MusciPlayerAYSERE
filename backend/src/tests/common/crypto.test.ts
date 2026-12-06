// diagrama: docs/diagramas/atividade/criptografia.md
import { randomBytes } from "crypto";
import { encrypt, decrypt } from "../../common/crypto";

// troca um byte de uma das partes do payload (1 = iv, 2 = tag, 3 = ciphertext)
function tamperPart(payload: string, index: number): string{

    const parts = payload.split(".");
    const bytes = Buffer.from(parts[index], "base64url");

    bytes[0] = bytes[0] ^ 0xff;
    parts[index] = bytes.toString("base64url");

    return parts.join(".");
}

function replacePart(payload: string, index: number, value: string): string{

    const parts = payload.split(".");

    parts[index] = value;

    return parts.join(".");
}

describe("crypto", () => {

    let key: Buffer;

    beforeEach(() => {
        jest.clearAllMocks();
        key = randomBytes(32);
    });

    describe("encrypt", () => {

        // decisão "key tem 32 bytes?" → não
        it("should throw when the key does not have 32 bytes", () => {
            // ARRANGE
            const shortKey = randomBytes(16);

            // ACT
            const act = () => encrypt("1//0refresh-token", shortKey);

            // ASSERT
            expect(act).toThrow("Encryption key must have 32 bytes");
        });

        // decisão "key tem 32 bytes?" → sim
        it("should return a v1 payload with iv, tag and ciphertext in base64url", () => {
            // ARRANGE
            const plainText = "1//0refresh-token";

            // ACT
            const payload = encrypt(plainText, key);
            const parts = payload.split(".");

            // ASSERT
            expect(payload).toMatch(/^v1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*$/);
            expect(parts).toHaveLength(4);
            expect(Buffer.from(parts[1], "base64url")).toHaveLength(12);
            expect(Buffer.from(parts[2], "base64url")).toHaveLength(16);
            expect(payload).not.toContain(plainText);
        });

        it("should return different payloads for the same text because the iv is random", () => {
            // ARRANGE
            const plainText = "1//0refresh-token";

            // ACT
            const first = encrypt(plainText, key);
            const second = encrypt(plainText, key);

            // ASSERT
            expect(first).not.toBe(second);
        });
    });

    describe("decrypt", () => {

        // decisão "decipher.final() autentica?" → sim
        it.each(["1//0refresh-token", "texto com acentuação: ação, ñ, 日本", ""])("should return the original text after a round trip (%p)", (plainText) => {
            // ARRANGE
            const payload = encrypt(plainText, key);

            // ACT
            const result = decrypt(payload, key);

            // ASSERT
            expect(result).toBe(plainText);
        });

        // decisão "key tem 32 bytes?" → não
        it("should throw when the key does not have 32 bytes", () => {
            // ARRANGE
            const payload = encrypt("1//0refresh-token", key);

            // ACT
            const act = () => decrypt(payload, randomBytes(31));

            // ASSERT
            expect(act).toThrow("Encryption key must have 32 bytes");
        });

        // decisão "4 partes, versão 'v1', iv com 12 bytes e tag com 16 bytes?" → não
        it.each([
            ["an empty payload", () => ""],
            ["three parts", (payload: string) => payload.split(".").slice(0, 3).join(".")],
            ["another version", (payload: string) => replacePart(payload, 0, "v2")],
            ["an iv with 8 bytes", (payload: string) => replacePart(payload, 1, randomBytes(8).toString("base64url"))],
            ["a tag with 8 bytes", (payload: string) => replacePart(payload, 2, randomBytes(8).toString("base64url"))],
        ])("should throw Invalid encrypted payload for %s", (description, buildPayload) => {
            // ARRANGE
            const payload = buildPayload(encrypt("1//0refresh-token", key));

            // ACT
            const act = () => decrypt(payload, key);

            // ASSERT
            expect(act).toThrow("Invalid encrypted payload");
        });

        // decisão "decipher.final() autentica?" → não
        it.each([
            ["the iv", 1],
            ["the tag", 2],
            ["the ciphertext", 3],
        ])("should throw Invalid encrypted payload when %s was tampered", (description, index) => {
            // ARRANGE
            const payload = tamperPart(encrypt("1//0refresh-token", key), index);

            // ACT
            const act = () => decrypt(payload, key);

            // ASSERT
            expect(act).toThrow("Invalid encrypted payload");
        });

        it("should throw Invalid encrypted payload when the key is another one", () => {
            // ARRANGE
            const payload = encrypt("1//0refresh-token", key);

            // ACT
            const act = () => decrypt(payload, randomBytes(32));

            // ASSERT
            expect(act).toThrow("Invalid encrypted payload");
        });

        it("should not include the payload in the error message", () => {
            // ARRANGE
            const payload = tamperPart(encrypt("1//0refresh-token", key), 3);
            let message = "";

            // ACT
            try{
                decrypt(payload, key);
            }catch(error){
                message = (error as Error).message;
            }

            // ASSERT
            expect(message).toBe("Invalid encrypted payload");
            expect(message).not.toContain(payload);
        });
    });
});
