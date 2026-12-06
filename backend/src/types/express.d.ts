// req.userId é preenchido pelo middleware authenticate (Parte 04), por declaration merging
declare global{
    namespace Express{
        interface Request{
            userId?: string;
        }
    }
}

export {};
