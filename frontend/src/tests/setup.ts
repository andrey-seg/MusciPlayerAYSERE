import "@testing-library/jest-dom";
import { TextEncoder, TextDecoder } from "util";

// o jsdom não implementa estas APIs do navegador: polyfills e dublês da seção 7.1
Object.assign(global, { TextEncoder, TextDecoder });

URL.createObjectURL = jest.fn();
URL.revokeObjectURL = jest.fn();

// os testes de visual/ rodam no ambiente node (@jest-environment node), que não tem DOM
if(typeof window !== "undefined"){

    HTMLMediaElement.prototype.play = jest.fn().mockResolvedValue(undefined);
    HTMLMediaElement.prototype.pause = jest.fn();
    HTMLMediaElement.prototype.load = jest.fn();

    Object.defineProperty(window, "matchMedia", {
        writable: true,
        value: jest.fn().mockImplementation((query: string) => ({
            matches: false,
            media: query,
            onchange: null,
            addListener: jest.fn(),
            removeListener: jest.fn(),
            addEventListener: jest.fn(),
            removeEventListener: jest.fn(),
            dispatchEvent: jest.fn(),
        })),
    });

    // sem canvas no jsdom: os efeitos (HoloMosaic, ParticleLogo) caem no modo estático
    HTMLCanvasElement.prototype.getContext = jest.fn().mockReturnValue(null);
}
