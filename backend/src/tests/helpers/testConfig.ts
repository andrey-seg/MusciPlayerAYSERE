// diagrama: docs/diagramas/atividade/configuracao.md (contrato do AppConfig)
import path from "path";
import { AppConfig } from "../../config/env";

// os testes nunca leem process.env: o AppConfig é montado à mão (seção 3.3)
export function buildTestConfig(overrides: Partial<AppConfig> = {}): AppConfig{

    const config: AppConfig = {
        nodeEnv: "test",
        isProduction: false,
        port: 0,
        databaseUrl: null,
        jwtSecret: "test-jwt-secret-with-more-than-32-characters",
        jwtExpiresIn: "7d",
        sessionMaxAgeMs: 7 * 24 * 60 * 60 * 1000,
        encryptionKey: Buffer.alloc(32, 7),
        appUrl: "http://localhost:5173",
        signupEnabled: false,
        google: null,
        smtp: null,
        // pasta que não existe: quem precisa do front cria uma pasta temporária e sobrescreve
        frontendDistPath: path.join(__dirname, "__frontend-dist-inexistente__"),
    };

    return{ ...config, ...overrides };
}
