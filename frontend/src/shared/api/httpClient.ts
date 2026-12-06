import { IApiResponse } from "../types/IApiResponse";

const CONNECTION_ERROR = "Não foi possível conectar ao servidor.";

// nunca lança erro, igual aos services (sequencia/tratamento-de-erros.md)
export async function request<T>(path: string, options: RequestInit = {}): Promise<IApiResponse<T>>{

    try{
        const response = await fetch(`/api${path}`, {
            ...options,
            credentials: "same-origin",
            headers: { "Content-Type": "application/json", ...options.headers },
        });

        return await readBody<T>(response, path);
    }catch{
        return{ success: false, error: CONNECTION_ERROR, code: "INTERNAL" };
    }
}

// capa e avatar: o corpo é o próprio Blob, enviado com o Content-Type dele
export async function requestBinary<T>(path: string, body: Blob, method = "PUT"): Promise<IApiResponse<T>>{

    try{
        const response = await fetch(`/api${path}`, {
            method,
            body,
            credentials: "same-origin",
            headers: { "Content-Type": body.type },
        });

        return await readBody<T>(response, path);
    }catch{
        return{ success: false, error: CONNECTION_ERROR, code: "INTERNAL" };
    }
}

// corpo que não é JSON rejeita aqui e cai no catch de quem chamou
async function readBody<T>(response: Response, path: string): Promise<IApiResponse<T>>{

    const body = (await response.json()) as IApiResponse<T>;

    // sessão caída fora das rotas /auth/: o AuthContext limpa a sessão e o RequireAuth leva ao login
    if(body.code === "UNAUTHORIZED" && !path.startsWith("/auth/")){
        window.dispatchEvent(new Event("auth:unauthorized"));
    }

    return body;
}
