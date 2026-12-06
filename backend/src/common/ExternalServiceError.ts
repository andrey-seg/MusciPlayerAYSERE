// falha em serviço externo (Google, SMTP): o service converte em EXTERNAL_SERVICE (502)
export class ExternalServiceError extends Error{

    constructor(message: string){

        super(message);
        this.name = "ExternalServiceError";
    }
}
