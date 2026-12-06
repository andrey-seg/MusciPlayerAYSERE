import { createCipheriv, createDecipheriv, randomBytes } from "crypto";

// formato persistido no banco (atividade/criptografia.md): v1.<iv>.<tag>.<ciphertext>, cada parte em base64url
const VERSION = "v1";
const ALGORITHM = "aes-256-gcm";
const KEY_BYTES = 32;
const IV_BYTES = 12;
const TAG_BYTES = 16;

export function encrypt(plainText: string, key: Buffer): string{

    assertKey(key);

    const iv = randomBytes(IV_BYTES);
    const cipher = createCipheriv(ALGORITHM, key, iv, { authTagLength: TAG_BYTES });
    const cipherText = Buffer.concat([cipher.update(plainText, "utf8"), cipher.final()]);
    const tag = cipher.getAuthTag();

    return [VERSION, iv.toString("base64url"), tag.toString("base64url"), cipherText.toString("base64url")].join(".");
}

export function decrypt(payload: string, key: Buffer): string{

    assertKey(key);

    const parts = payload.split(".");

    if(parts.length !== 4 || parts[0] !== VERSION){
        throw new Error(`Invalid encrypted payload`);
    }

    const iv = Buffer.from(parts[1], "base64url");
    const tag = Buffer.from(parts[2], "base64url");
    const cipherText = Buffer.from(parts[3], "base64url");

    if(iv.length !== IV_BYTES || tag.length !== TAG_BYTES){
        throw new Error(`Invalid encrypted payload`);
    }

    try{
        const decipher = createDecipheriv(ALGORITHM, key, iv, { authTagLength: TAG_BYTES });

        decipher.setAuthTag(tag);

        return Buffer.concat([decipher.update(cipherText), decipher.final()]).toString("utf8");
    }catch{
        // texto, iv, tag ou chave adulterados: a mensagem não carrega nada do payload
        throw new Error(`Invalid encrypted payload`);
    }
}

function assertKey(key: Buffer): void{

    if(key.length !== KEY_BYTES){
        throw new Error(`Encryption key must have 32 bytes`);
    }
}
