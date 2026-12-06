import { IRepository } from "./IRepository";

// entidades de usuário: toda listagem do service filtra pelo dono
export interface IOwnedRepository<T> extends IRepository<T>{
    findAllByUserId(userId: string): Promise<T[]>;
}
