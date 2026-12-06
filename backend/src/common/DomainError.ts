// regra de negócio violada: o service converte em BUSINESS_RULE (422)
export class DomainError extends Error{

    constructor(message: string){

        super(message);
        this.name = "DomainError";
    }
}
