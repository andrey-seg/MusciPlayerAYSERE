// diagrama: docs/diagramas/fluxo/pipeline-requisicao.md
import { AppDeps } from "../../container";
import { AppConfig } from "../../config/env";
import { buildTestConfig } from "./testConfig";

// dependências de teste do createApp; a partir da Parte 03 os repositórios vêm de createMemoryRepositories()
export function buildTestDeps(configOverrides: Partial<AppConfig> = {}): AppDeps{

    return{
        config: buildTestConfig(configOverrides),
        repositories: {},
        integrations: {},
    };
}
