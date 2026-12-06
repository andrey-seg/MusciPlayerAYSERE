// ausência nunca é erro: null, false ou lista vazia; save é upsert
export interface IRepository<T>{
    findById(id: string): Promise<T | null>;
    findAll(): Promise<T[]>;
    save(entity: T): Promise<T>;
    delete(id: string): Promise<boolean>;
}
