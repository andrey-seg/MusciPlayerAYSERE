import { AppConfig } from "./config/env";

// repositórios da aplicação, em memória ou Postgres: cada parte acrescenta os seus (Parte 03 em diante)
export interface AppRepositories{}

// clientes de serviços externos (Google, e-mail): Partes 04 e 06
export interface AppIntegrations{}

export interface AppDeps{
    config: AppConfig;
    repositories: AppRepositories;
    integrations: AppIntegrations;
}

// único lugar que cria infraestrutura: Pool, repositórios e clientes de integrações
export function buildDependencies(config: AppConfig): AppDeps{

    return{
        config,
        repositories: {},
        integrations: {},
    };
}
