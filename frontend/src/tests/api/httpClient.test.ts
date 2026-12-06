// diagrama: docs/diagramas/sequencia/tratamento-de-erros.md
import { request, requestBinary } from "../../shared/api/httpClient";
import { IApiResponse } from "../../shared/types/IApiResponse";

const CONNECTION_ERROR: IApiResponse<never> = {
    success: false,
    error: "Não foi possível conectar ao servidor.",
    code: "INTERNAL",
};

const mockFetch = jest.fn();

// resposta mínima do fetch: só o que o httpClient usa
function jsonResponse(body: unknown, status = 200){

    return{ status, ok: status >= 200 && status < 300, json: () => Promise.resolve(body) };
}

describe("httpClient", () => {

    let unauthorizedListener: jest.Mock;

    beforeEach(() => {
        jest.clearAllMocks();
        global.fetch = mockFetch;
        unauthorizedListener = jest.fn();
        window.addEventListener("auth:unauthorized", unauthorizedListener);
    });

    afterEach(() => {
        window.removeEventListener("auth:unauthorized", unauthorizedListener);
    });

    describe("request", () => {

        it("should call fetch on /api + path with same-origin credentials and JSON content type", async () => {
            // ARRANGE
            mockFetch.mockResolvedValue(jsonResponse({ success: true, data: { status: "ok" } }));

            // ACT
            await request<{ status: string }>("/health");

            // ASSERT
            expect(mockFetch).toHaveBeenCalledTimes(1);
            expect(mockFetch).toHaveBeenCalledWith("/api/health", expect.objectContaining({
                credentials: "same-origin",
                headers: expect.objectContaining({ "Content-Type": "application/json" }),
            }));
        });

        it("should keep the given method and body and merge extra headers", async () => {
            // ARRANGE
            mockFetch.mockResolvedValue(jsonResponse({ success: true, data: { id: "playlist-1" } }, 201));
            const body = JSON.stringify({ name: "Foco à noite", description: "" });

            // ACT
            await request<{ id: string }>("/playlists", { method: "POST", body, headers: { "X-Extra": "1" } });

            // ASSERT
            const options = mockFetch.mock.calls[0][1];
            expect(options.method).toBe("POST");
            expect(options.body).toBe(body);
            expect(options.headers).toEqual({ "Content-Type": "application/json", "X-Extra": "1" });
        });

        // ramo "resposta recebida com corpo JSON" → sucesso
        it("should return the body of a successful response", async () => {
            // ARRANGE
            const body: IApiResponse<{ status: string }> = { success: true, data: { status: "ok" } };
            mockFetch.mockResolvedValue(jsonResponse(body));

            // ACT
            const result = await request<{ status: string }>("/health");

            // ASSERT
            expect(result).toEqual(body);
            expect(unauthorizedListener).not.toHaveBeenCalled();
        });

        // ramo "outro código": o corpo de erro da API volta sem mudança
        it("should return the error body of the API unchanged", async () => {
            // ARRANGE
            const body: IApiResponse<never> = { success: false, error: "Track already saved", code: "BUSINESS_RULE" };
            mockFetch.mockResolvedValue(jsonResponse(body, 422));

            // ACT
            const result = await request<never>("/tracks", { method: "POST", body: "{}" });

            // ASSERT
            expect(result).toEqual(body);
            expect(unauthorizedListener).not.toHaveBeenCalled();
        });

        // ramo "body.code === UNAUTHORIZED e path não começa com /auth/"
        it("should dispatch auth:unauthorized when a path outside /auth/ answers UNAUTHORIZED", async () => {
            // ARRANGE
            const body: IApiResponse<never> = { success: false, error: "Unauthorized", code: "UNAUTHORIZED" };
            mockFetch.mockResolvedValue(jsonResponse(body, 401));

            // ACT
            const result = await request<never>("/tracks");

            // ASSERT
            expect(result).toEqual(body);
            expect(unauthorizedListener).toHaveBeenCalledTimes(1);
        });

        // ramo "rota /auth/": sem evento
        it.each(["/auth/me", "/auth/login", "/auth/password/reset"])("should not dispatch auth:unauthorized for %s", async (path) => {
            // ARRANGE
            const body: IApiResponse<never> = { success: false, error: "Invalid credentials", code: "UNAUTHORIZED" };
            mockFetch.mockResolvedValue(jsonResponse(body, 401));

            // ACT
            const result = await request<never>(path);

            // ASSERT
            expect(result).toEqual(body);
            expect(unauthorizedListener).not.toHaveBeenCalled();
        });

        // ramo "falha de rede"
        it("should return INTERNAL with the connection message when fetch rejects", async () => {
            // ARRANGE
            mockFetch.mockRejectedValue(new TypeError("Failed to fetch"));

            // ACT
            const result = await request<never>("/health");

            // ASSERT
            expect(result).toEqual(CONNECTION_ERROR);
            expect(unauthorizedListener).not.toHaveBeenCalled();
        });

        // ramo "corpo que não é JSON" (ex.: página de erro do proxy da Render)
        it("should return INTERNAL with the connection message when the body is not JSON", async () => {
            // ARRANGE
            mockFetch.mockResolvedValue({ status: 502, ok: false, json: () => Promise.reject(new SyntaxError("Unexpected token <")) });

            // ACT
            const result = await request<never>("/health");

            // ASSERT
            expect(result).toEqual(CONNECTION_ERROR);
        });
    });

    describe("requestBinary", () => {

        it("should send the blob with its own content type using PUT by default", async () => {
            // ARRANGE
            const blob = new Blob(["imagem"], { type: "image/webp" });
            mockFetch.mockResolvedValue(jsonResponse({ success: true, data: { id: "track-1" } }));

            // ACT
            await requestBinary<{ id: string }>("/tracks/track-1/cover", blob);

            // ASSERT
            const [url, options] = mockFetch.mock.calls[0];
            expect(url).toBe("/api/tracks/track-1/cover");
            expect(options.method).toBe("PUT");
            expect(options.body).toBe(blob);
            expect(options.credentials).toBe("same-origin");
            expect(options.headers).toEqual({ "Content-Type": "image/webp" });
        });

        it("should use the given method", async () => {
            // ARRANGE
            const blob = new Blob(["imagem"], { type: "image/jpeg" });
            mockFetch.mockResolvedValue(jsonResponse({ success: true, data: { id: "user-1" } }));

            // ACT
            await requestBinary<{ id: string }>("/me/avatar", blob, "POST");

            // ASSERT
            expect(mockFetch.mock.calls[0][1].method).toBe("POST");
        });

        it("should return the body of the response", async () => {
            // ARRANGE
            const body: IApiResponse<{ id: string }> = { success: true, data: { id: "track-1" } };
            mockFetch.mockResolvedValue(jsonResponse(body));

            // ACT
            const result = await requestBinary<{ id: string }>("/tracks/track-1/cover", new Blob(["imagem"], { type: "image/webp" }));

            // ASSERT
            expect(result).toEqual(body);
        });

        // ramo "body.code === UNAUTHORIZED e path não começa com /auth/"
        it("should dispatch auth:unauthorized when the API answers UNAUTHORIZED", async () => {
            // ARRANGE
            mockFetch.mockResolvedValue(jsonResponse({ success: false, error: "Unauthorized", code: "UNAUTHORIZED" }, 401));

            // ACT
            await requestBinary<never>("/me/avatar", new Blob(["imagem"], { type: "image/webp" }));

            // ASSERT
            expect(unauthorizedListener).toHaveBeenCalledTimes(1);
        });

        // ramo "falha de rede"
        it("should return INTERNAL with the connection message when fetch rejects", async () => {
            // ARRANGE
            mockFetch.mockRejectedValue(new TypeError("Failed to fetch"));

            // ACT
            const result = await requestBinary<never>("/me/avatar", new Blob(["imagem"], { type: "image/webp" }));

            // ASSERT
            expect(result).toEqual(CONNECTION_ERROR);
        });
    });
});
