import "dotenv/config";
import { loadConfig } from "./config/env";
import { buildDependencies } from "./container";
import { createApp } from "./app";

// sem try/catch: um erro de configuração encerra o processo antes do listen (fail fast, atividade/configuracao.md)
const config = loadConfig();
const deps = buildDependencies(config);
const app = createApp(deps);

app.listen(config.port, (error) => {

    // o Express 5 entrega aqui a falha do listen (ex.: porta em uso)
    if(error){
        throw error;
    }

    console.log(`aysere.player API listening on http://localhost:${config.port}`);
});
