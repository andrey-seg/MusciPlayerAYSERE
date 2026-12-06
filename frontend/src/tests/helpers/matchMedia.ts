export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

// dublê de MediaQueryList: o teste decide se a consulta casa e dispara "change" como o navegador
export class FakeMediaQueryList extends EventTarget{

    matches: boolean;
    media: string;
    onchange: ((this: MediaQueryList, event: MediaQueryListEvent) => void) | null = null;
    addListener = jest.fn();
    removeListener = jest.fn();

    constructor(media: string, matches: boolean){

        super();
        this.media = media;
        this.matches = matches;
    }

    change(matches: boolean): void{

        this.matches = matches;
        this.dispatchEvent(Object.assign(new Event("change"), { matches, media: this.media }));
    }
}

// troca o matchMedia do setup: só a consulta de movimento reduzido pode casar
export function mockReducedMotion(reduce: boolean): FakeMediaQueryList{

    const reducedMotion = new FakeMediaQueryList(REDUCED_MOTION_QUERY, reduce);

    jest.mocked(window.matchMedia).mockImplementation((query: string) => {
        return query === REDUCED_MOTION_QUERY ? reducedMotion : new FakeMediaQueryList(query, false);
    });

    return reducedMotion;
}
