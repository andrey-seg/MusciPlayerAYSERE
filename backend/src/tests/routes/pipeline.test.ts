// diagrama: docs/diagramas/fluxo/pipeline-requisicao.md
import fs from "fs";
import os from "os";
import path from "path";
import request from "supertest";
import { createApp } from "../../app";
import { buildTestDeps } from "../helpers/testApp";

const IMMUTABLE_CACHE = "public, max-age=31536000, immutable";

// separa a CSP em diretivas para comparar cada uma por inteiro
function cspDirectives(header: unknown): string[]{

    return String(header).split(";").map((directive) => directive.trim()).filter((directive) => directive.length > 0);
}

describe("createApp", () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe("pipeline", () => {

        // passo 1: app.set("trust proxy", 1)
        it("should trust the first proxy (Render)", () => {
            // ARRANGE
            const app = createApp(buildTestDeps());

            // ACT
            const trustProxy = app.get("trust proxy");

            // ASSERT
            expect(trustProxy).toBe(1);
        });

        // passo 2: helmet com a CSP da seção 3.8
        it("should send the Content-Security-Policy of section 3.8", async () => {
            // ARRANGE
            const app = createApp(buildTestDeps());

            // ACT
            const response = await request(app).get("/api/health");
            const directives = cspDirectives(response.headers["content-security-policy"]);

            // ASSERT
            expect(directives).toContain("default-src 'self'");
            expect(directives).toContain("connect-src 'self' https://www.googleapis.com");
            expect(directives).toContain("media-src 'self' blob:");
            expect(directives).toContain("img-src 'self' data: blob:");
            expect(directives).toContain("font-src 'self'");
            expect(directives).toContain("form-action 'self' https://accounts.google.com");
        });

        it("should keep the other helmet defaults", async () => {
            // ARRANGE
            const app = createApp(buildTestDeps());

            // ACT
            const response = await request(app).get("/api/health");

            // ASSERT
            expect(response.headers["x-content-type-options"]).toBe("nosniff");
            expect(response.headers["x-powered-by"]).toBeUndefined();
            expect(cspDirectives(response.headers["content-security-policy"])).toContain("object-src 'none'");
        });

        // passo 3: express.json({ limit: "256kb" }) aceita o corpo e o pipeline segue
        it("should parse JSON bodies under 256kb and keep going through the pipeline", async () => {
            // ARRANGE
            const app = createApp(buildTestDeps());
            const body = { texto: "x".repeat(200 * 1024) };

            // ACT
            const response = await request(app).post("/api/rota-que-nao-existe").send(body);

            // ASSERT
            expect(response.status).toBe(404);
            expect(response.body.code).toBe("NOT_FOUND");
        });

        // passo 3 → errorHandler: JSON malformado
        it("should answer 400 Malformed JSON before any route", async () => {
            // ARRANGE
            const app = createApp(buildTestDeps());

            // ACT
            const response = await request(app).post("/api/health").set("Content-Type", "application/json").send("{ruim");

            // ASSERT
            expect(response.status).toBe(400);
            expect(response.body).toEqual({ success: false, error: "Malformed JSON", code: "VALIDATION" });
        });

        // passo 3 → errorHandler: corpo acima de 256kb
        it("should answer 400 Payload too large for bodies over 256kb", async () => {
            // ARRANGE
            const app = createApp(buildTestDeps());
            const body = JSON.stringify({ texto: "x".repeat(300 * 1024) });

            // ACT
            const response = await request(app).post("/api/health").set("Content-Type", "application/json").send(body);

            // ASSERT
            expect(response.status).toBe(400);
            expect(response.body).toEqual({ success: false, error: "Payload too large", code: "VALIDATION" });
        });

        // passo 8: app.use("/api", notFound), sem exigir sessão (proposta do ponto de orientação 1)
        it.each(["/api", "/api/rota-que-nao-existe", "/api/recurso/inexistente/123"])("should answer 404 NOT_FOUND for %s without a session", async (apiPath) => {
            // ARRANGE
            const app = createApp(buildTestDeps());

            // ACT
            const response = await request(app).get(apiPath);

            // ASSERT
            expect(response.status).toBe(404);
            expect(response.body).toEqual({ success: false, error: "Route not found", code: "NOT_FOUND" });
        });
    });

    describe("frontend estático", () => {

        let distPath: string;

        beforeAll(() => {
            distPath = fs.mkdtempSync(path.join(os.tmpdir(), "aysere-dist-"));
            fs.mkdirSync(path.join(distPath, "assets"));
            fs.mkdirSync(path.join(distPath, "fonts"));
            fs.mkdirSync(path.join(distPath, "wallpapers"));
            fs.writeFileSync(path.join(distPath, "index.html"), "<!doctype html><title>aysere.player</title>");
            fs.writeFileSync(path.join(distPath, "assets", "index-abc123.js"), "console.log(\"app\");");
            fs.writeFileSync(path.join(distPath, "fonts", "Roboto-Regular.woff2"), "fonte");
            fs.writeFileSync(path.join(distPath, "wallpapers", "cromado.jpg"), "imagem");
            fs.writeFileSync(path.join(distPath, "robots.txt"), "User-agent: *");
        });

        afterAll(() => {
            fs.rmSync(distPath, { recursive: true, force: true });
        });

        // decisão "pasta do arquivo" → /assets/ · /fonts/ · /wallpapers/
        it.each(["/assets/index-abc123.js", "/fonts/Roboto-Regular.woff2", "/wallpapers/cromado.jpg"])("should serve %s with the immutable cache", async (filePath) => {
            // ARRANGE
            const app = createApp(buildTestDeps({ frontendDistPath: distPath }));

            // ACT
            const response = await request(app).get(filePath);

            // ASSERT
            expect(response.status).toBe(200);
            expect(response.headers["cache-control"]).toBe(IMMUTABLE_CACHE);
        });

        // decisão "pasta do arquivo" → index.html
        it("should serve index.html with no-cache when it is requested by name", async () => {
            // ARRANGE
            const app = createApp(buildTestDeps({ frontendDistPath: distPath }));

            // ACT
            const response = await request(app).get("/index.html");

            // ASSERT
            expect(response.status).toBe(200);
            expect(response.text).toContain("aysere.player");
            expect(response.headers["cache-control"]).toBe("no-cache");
        });

        // decisão "pasta do arquivo" → outro arquivo
        it("should keep the default cache of express.static for other files", async () => {
            // ARRANGE
            const app = createApp(buildTestDeps({ frontendDistPath: distPath }));

            // ACT
            const response = await request(app).get("/robots.txt");

            // ASSERT
            expect(response.status).toBe(200);
            expect(response.headers["cache-control"]).not.toContain("immutable");
            expect(response.headers["cache-control"]).not.toBe("no-cache");
        });

        // decisão "arquivo existe?" → não, "método GET ou HEAD?" → sim (fallback SPA)
        it.each(["/", "/busca", "/album/album-123", "/recuperar-senha"])("should answer %s with index.html and no-cache", async (spaPath) => {
            // ARRANGE
            const app = createApp(buildTestDeps({ frontendDistPath: distPath }));

            // ACT
            const response = await request(app).get(spaPath);

            // ASSERT
            expect(response.status).toBe(200);
            expect(response.text).toContain("aysere.player");
            expect(response.headers["cache-control"]).toBe("no-cache");
        });

        it("should answer HEAD on a SPA route with 200", async () => {
            // ARRANGE
            const app = createApp(buildTestDeps({ frontendDistPath: distPath }));

            // ACT
            const response = await request(app).head("/perfil");

            // ASSERT
            expect(response.status).toBe(200);
        });

        // decisão "método GET ou HEAD?" → não
        it("should not fall back to index.html for methods other than GET and HEAD", async () => {
            // ARRANGE
            const app = createApp(buildTestDeps({ frontendDistPath: distPath }));

            // ACT
            const response = await request(app).post("/busca").send({});

            // ASSERT
            expect(response.status).toBe(404);
            expect(response.text).not.toContain("aysere.player");
        });

        // /api nunca cai no fallback: o notFound vem antes dos estáticos
        it("should answer unknown /api routes with the JSON notFound even with the frontend built", async () => {
            // ARRANGE
            const app = createApp(buildTestDeps({ frontendDistPath: distPath }));

            // ACT
            const response = await request(app).get("/api/rota-que-nao-existe");

            // ASSERT
            expect(response.status).toBe(404);
            expect(response.body).toEqual({ success: false, error: "Route not found", code: "NOT_FOUND" });
        });

        // decisão "config.frontendDistPath existe?" → não
        it("should not serve the frontend when frontendDistPath does not exist", async () => {
            // ARRANGE
            const app = createApp(buildTestDeps());

            // ACT
            const response = await request(app).get("/");

            // ASSERT
            expect(response.status).toBe(404);
            expect(response.text).not.toContain("aysere.player");
        });
    });
});
