import { randomUUID } from "crypto";

// recebe a instância (this): o prefixo do id é o nome da classe em minúsculas
export function GenerateCustomId(instance: object): string{

    if(typeof instance === "function"){
        throw new Error(`Pass an instance (this), not a class.`);
    }

    return `${instance.constructor.name.toLowerCase()}-${randomUUID()}`;
}
