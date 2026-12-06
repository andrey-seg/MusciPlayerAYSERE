import { existsSync } from "fs";
import path from "path";
import express, { Express, Response } from "express";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { AppDeps } from "./container";
import { createHealthRouter } from "./routes/healthRoutes";
import { notFound } from "./middlewares/notFound";
import { errorHandler } from "./middlewares/errorHandler";

// arquivos com hash do Vite (/assets/) e os que nunca mudam no mesmo endereço (seção 3.1)
const IMMUTABLE_FOLDERS = ["assets", "fonts", "wallpapers"];
const IMMUTABLE_CACHE = "public, max-age=31536000, immutable";
const NO_CACHE = "no-cache";

// ordem de montagem de fluxo/pipeline-requisicao.md; não chama listen nem lê process.env
export function createApp(deps: AppDeps): Express{

    const app = express();

    app.set("trust proxy", 1);
    app.use(helmet({
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                connectSrc: ["'self'", "https://www.googleapis.com"],
                mediaSrc: ["'self'", "blob:"],
                imgSrc: ["'self'", "data:", "blob:"],
                fontSrc: ["'self'"],
                formAction: ["'self'", "https://accounts.google.com"],
            },
        },
    }));
    app.use(express.json({ limit: "256kb" }));
    app.use(cookieParser());

    // rotas públicas
    app.use("/api/health", createHealthRouter());

    // rotas protegidas: authenticate na montagem de cada router (Parte 04 em diante)

    app.use("/api", notFound);

    serveFrontend(app, deps.config.frontendDistPath);

    app.use(errorHandler);

    return app;
}

// front-end buildado: estáticos com cache e fallback SPA para GET/HEAD fora de /api
function serveFrontend(app: Express, distPath: string): void{

    if(!existsSync(distPath)){
        return;
    }

    const indexPath = path.join(distPath, "index.html");

    app.use(express.static(distPath, {
        index: false,
        setHeaders: (res, filePath) => setCacheHeaders(res, distPath, filePath),
    }));

    app.use((req, res, next) => {

        const isRead = req.method === "GET" || req.method === "HEAD";

        if(!isRead || req.path === "/api" || req.path.startsWith("/api/")){
            next();
            return;
        }

        res.setHeader("Cache-Control", NO_CACHE);
        res.sendFile(indexPath);
    });
}

function setCacheHeaders(res: Response, distPath: string, filePath: string): void{

    const relativePath = path.relative(distPath, filePath);
    const folder = relativePath.split(path.sep)[0];

    if(IMMUTABLE_FOLDERS.includes(folder)){
        res.setHeader("Cache-Control", IMMUTABLE_CACHE);
        return;
    }

    if(relativePath === "index.html"){
        res.setHeader("Cache-Control", NO_CACHE);
    }
}
