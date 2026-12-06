// diagrama: docs/diagramas/atividade/aparencia.md
import { ReactNode } from "react";
import { act, renderHook } from "@testing-library/react";
import { AppearanceProvider, useAppearance } from "../../shared/appearance/AppearanceContext";
import { WallpaperBackdrop } from "../../shared/appearance/WallpaperBackdrop";

type BundleName = "desktop" | "mobile";

interface BundleDefaults{
    bundle: BundleName;
    blur: number;
    dim: number;
}

// padrões de tokens.json (glass.userControls)
const BUNDLE_DEFAULTS: BundleDefaults[] = [
    { bundle: "desktop", blur: 18, dim: 0.35 },
    { bundle: "mobile", blur: 14, dim: 0.2 },
];

// o provider do bundle com o fundo, como o AppLayout monta
function renderAppearance(bundle: BundleName){

    function Wrapper({ children }: { children: ReactNode }){
        return(
            <AppearanceProvider bundle={bundle}>
                <WallpaperBackdrop />
                {children}
            </AppearanceProvider>
        );
    }

    return renderHook(() => useAppearance(), { wrapper: Wrapper });
}

function cssVariable(name: string): string{
    return document.documentElement.style.getPropertyValue(name);
}

function backdropImage(): string | null{

    const backdrop = document.querySelector<HTMLElement>(".wallpaper-backdrop");

    return backdrop ? backdrop.style.backgroundImage : null;
}

function imageFile(name = "praia.png"): File{
    return new File(["png"], name, { type: "image/png" });
}

// modo privado, cota cheia ou acesso bloqueado: o Storage lança
function blockStorageRead(): void{
    jest.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
        throw new DOMException("The operation is insecure.", "SecurityError");
    });
}

function blockStorageWrite(): void{
    jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
        throw new DOMException("The quota has been exceeded.", "QuotaExceededError");
    });
}

describe("AppearanceContext", () => {

    beforeEach(() => {
        jest.clearAllMocks();
        localStorage.clear();
        jest.mocked(URL.createObjectURL).mockReturnValue("blob:aysere-1");
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe("AppearanceProvider", () => {

        // decisão "bundle": nada salvo → padrões do bundle e --gblur/--gdim no html
        it.each(BUNDLE_DEFAULTS)("should start the $bundle bundle with cromado, blur $blur and dim $dim when nothing is saved", ({ bundle, blur, dim }) => {
            // ARRANGE
            const expectedBlur = `${blur}px`;

            // ACT
            const { result } = renderAppearance(bundle);

            // ASSERT
            expect(result.current.wallpaperId).toBe("cromado");
            expect(result.current.customWallpaperUrl).toBeNull();
            expect(result.current.wallpaperUrl).toBe("/wallpapers/cromado.jpg");
            expect(result.current.blur).toBe(blur);
            expect(result.current.dim).toBe(dim);
            expect(cssVariable("--gblur")).toBe(expectedBlur);
            expect(cssVariable("--gdim")).toBe(String(dim));
        });

        // decisão "localStorage respondeu?" → não: lançou
        it.each(BUNDLE_DEFAULTS)("should use every default of the $bundle bundle when localStorage throws on read", ({ bundle, blur, dim }) => {
            // ARRANGE
            localStorage.setItem("aysere.wallpaper", "neve");
            localStorage.setItem("aysere.blur", "25");
            localStorage.setItem("aysere.dim", "0.5");
            blockStorageRead();

            // ACT
            const { result } = renderAppearance(bundle);

            // ASSERT
            expect(result.current.wallpaperId).toBe("cromado");
            expect(result.current.blur).toBe(blur);
            expect(result.current.dim).toBe(dim);
        });

        // decisão "localStorage respondeu?" → não: até o acesso a window.localStorage lança
        it("should use the defaults and keep working when window.localStorage itself throws", () => {
            // ARRANGE
            jest.spyOn(window, "localStorage", "get").mockImplementation(() => {
                throw new DOMException("The operation is insecure.", "SecurityError");
            });

            // ACT
            const { result } = renderAppearance("desktop");
            act(() => {
                result.current.setBlur(30);
            });

            // ASSERT
            expect(result.current.wallpaperId).toBe("cromado");
            expect(result.current.dim).toBe(0.35);
            expect(result.current.blur).toBe(30);
        });

        // decisão "aysere.wallpaper é um dos 5 ids?" → sim
        it.each(["cromado", "floresta", "neve", "jardim", "preto"])("should use the saved wallpaper %s", (wallpaperId) => {
            // ARRANGE
            localStorage.setItem("aysere.wallpaper", wallpaperId);

            // ACT
            const { result } = renderAppearance("desktop");

            // ASSERT
            expect(result.current.wallpaperId).toBe(wallpaperId);
        });

        // → não
        it.each(["azul", "CROMADO", ""])("should fall back to cromado when the saved wallpaper is %p", (saved) => {
            // ARRANGE
            localStorage.setItem("aysere.wallpaper", saved);

            // ACT
            const { result } = renderAppearance("desktop");

            // ASSERT
            expect(result.current.wallpaperId).toBe("cromado");
        });

        // decisão "aysere.blur é inteiro de 0 a 40?" → sim
        it.each([
            { saved: "0", expected: 0 },
            { saved: "25", expected: 25 },
            { saved: "40", expected: 40 },
        ])("should use the saved blur $saved", ({ saved, expected }) => {
            // ARRANGE
            localStorage.setItem("aysere.blur", saved);

            // ACT
            const { result } = renderAppearance("desktop");

            // ASSERT
            expect(result.current.blur).toBe(expected);
            expect(cssVariable("--gblur")).toBe(`${expected}px`);
        });

        // → não: o padrão do bundle
        it.each(["41", "-1", "12.5", "abc", "", "1e1"])("should use the desktop default blur when the saved blur is %p", (saved) => {
            // ARRANGE
            localStorage.setItem("aysere.blur", saved);

            // ACT
            const { result } = renderAppearance("desktop");

            // ASSERT
            expect(result.current.blur).toBe(18);
        });

        it("should use the mobile default blur when the saved blur is invalid", () => {
            // ARRANGE
            localStorage.setItem("aysere.blur", "99");

            // ACT
            const { result } = renderAppearance("mobile");

            // ASSERT
            expect(result.current.blur).toBe(14);
        });

        // decisão "aysere.dim é número de 0 a 0,8?" → sim
        it.each([
            { saved: "0", expected: 0 },
            { saved: "0.5", expected: 0.5 },
            { saved: "0.8", expected: 0.8 },
        ])("should use the saved dim $saved", ({ saved, expected }) => {
            // ARRANGE
            localStorage.setItem("aysere.dim", saved);

            // ACT
            const { result } = renderAppearance("desktop");

            // ASSERT
            expect(result.current.dim).toBe(expected);
            expect(cssVariable("--gdim")).toBe(String(expected));
        });

        // → não: o padrão do bundle
        it.each(["0.9", "-0.1", "abc", "", "1e-1"])("should use the desktop default dim when the saved dim is %p", (saved) => {
            // ARRANGE
            localStorage.setItem("aysere.dim", saved);

            // ACT
            const { result } = renderAppearance("desktop");

            // ASSERT
            expect(result.current.dim).toBe(0.35);
        });

        it("should use the mobile default dim when the saved dim is invalid", () => {
            // ARRANGE
            localStorage.setItem("aysere.dim", "2");

            // ACT
            const { result } = renderAppearance("mobile");

            // ASSERT
            expect(result.current.dim).toBe(0.2);
        });

        // as chaves são as mesmas nos dois bundles: o bundle só preenche o que ficou sem valor válido
        it("should use the saved values in the mobile bundle too", () => {
            // ARRANGE
            localStorage.setItem("aysere.wallpaper", "floresta");
            localStorage.setItem("aysere.blur", "22");
            localStorage.setItem("aysere.dim", "0.5");

            // ACT
            const { result } = renderAppearance("mobile");

            // ASSERT
            expect(result.current.wallpaperId).toBe("floresta");
            expect(result.current.blur).toBe(22);
            expect(result.current.dim).toBe(0.5);
            expect(cssVariable("--gblur")).toBe("22px");
            expect(cssVariable("--gdim")).toBe("0.5");
        });
    });

    describe("WallpaperBackdrop", () => {

        // decisão "há imagem enviada?" → não; "wallpaper é Preto?" → não
        it("should paint the file of the chosen wallpaper", () => {
            // ARRANGE
            localStorage.setItem("aysere.wallpaper", "floresta");

            // ACT
            renderAppearance("desktop");

            // ASSERT
            expect(backdropImage()).toBe("url(\"/wallpapers/floresta.jpg\")");
        });

        // → Preto: sem imagem
        it("should paint no image for the Preto wallpaper", () => {
            // ARRANGE
            localStorage.setItem("aysere.wallpaper", "preto");

            // ACT
            const { result } = renderAppearance("desktop");

            // ASSERT
            expect(result.current.wallpaperUrl).toBeNull();
            expect(backdropImage()).toBe("none");
        });

        // → sim: a URL temporária
        it("should paint the uploaded image", () => {
            // ARRANGE
            const { result } = renderAppearance("desktop");

            // ACT
            act(() => {
                result.current.uploadWallpaper(imageFile());
            });

            // ASSERT
            expect(backdropImage()).toBe("url(\"blob:aysere-1\")");
        });

        it("should render the wallpaper and the dim layers hidden from assistive technology", () => {
            // ARRANGE
            const selector = ".wallpaper-backdrop, .wallpaper-dim";

            // ACT
            renderAppearance("desktop");

            // ASSERT
            const layers = Array.from(document.querySelectorAll(selector));
            expect(layers).toHaveLength(2);
            layers.forEach((layer) => expect(layer).toHaveAttribute("aria-hidden", "true"));
        });
    });

    describe("selectWallpaper", () => {

        it("should choose the wallpaper and save its id", () => {
            // ARRANGE
            const { result } = renderAppearance("desktop");

            // ACT
            act(() => {
                result.current.selectWallpaper("neve");
            });

            // ASSERT
            expect(result.current.wallpaperId).toBe("neve");
            expect(result.current.wallpaperUrl).toBe("/wallpapers/neve.jpg");
            expect(localStorage.getItem("aysere.wallpaper")).toBe("neve");
            expect(backdropImage()).toBe("url(\"/wallpapers/neve.jpg\")");
        });

        // decisão "há imagem enviada?" → sim
        it("should revoke and drop the uploaded image when a wallpaper of the list is chosen", () => {
            // ARRANGE
            const { result } = renderAppearance("desktop");
            act(() => {
                result.current.uploadWallpaper(imageFile());
            });

            // ACT
            act(() => {
                result.current.selectWallpaper("jardim");
            });

            // ASSERT
            expect(URL.revokeObjectURL).toHaveBeenCalledTimes(1);
            expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:aysere-1");
            expect(result.current.customWallpaperUrl).toBeNull();
            expect(result.current.wallpaperUrl).toBe("/wallpapers/jardim.jpg");
        });

        // → não
        it("should not revoke anything when there is no uploaded image", () => {
            // ARRANGE
            const { result } = renderAppearance("desktop");

            // ACT
            act(() => {
                result.current.selectWallpaper("neve");
            });

            // ASSERT
            expect(URL.revokeObjectURL).not.toHaveBeenCalled();
        });

        // decisão "gravou?" → não: lançou
        it("should apply the wallpaper for this session when localStorage throws on write", () => {
            // ARRANGE
            blockStorageWrite();
            const { result } = renderAppearance("desktop");

            // ACT
            act(() => {
                result.current.selectWallpaper("neve");
            });

            // ASSERT
            expect(result.current.wallpaperId).toBe("neve");
            expect(backdropImage()).toBe("url(\"/wallpapers/neve.jpg\")");
        });
    });

    describe("uploadWallpaper", () => {

        // decisão "file.type começa com image/?" → não
        it("should return false and change nothing for a file that is not an image", () => {
            // ARRANGE
            const { result } = renderAppearance("desktop");
            const file = new File(["texto"], "notas.txt", { type: "text/plain" });
            let accepted = true;

            // ACT
            act(() => {
                accepted = result.current.uploadWallpaper(file);
            });

            // ASSERT
            expect(accepted).toBe(false);
            expect(URL.createObjectURL).not.toHaveBeenCalled();
            expect(result.current.customWallpaperUrl).toBeNull();
            expect(result.current.wallpaperUrl).toBe("/wallpapers/cromado.jpg");
        });

        // → sim; "havia imagem enviada?" → não (D15: nada vai para o localStorage nem para o servidor)
        it("should use a temporary URL, return true and save nothing", () => {
            // ARRANGE
            const { result } = renderAppearance("desktop");
            const file = imageFile();
            const setItem = jest.spyOn(Storage.prototype, "setItem");
            let accepted = false;

            // ACT
            act(() => {
                accepted = result.current.uploadWallpaper(file);
            });

            // ASSERT
            expect(accepted).toBe(true);
            expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
            expect(URL.createObjectURL).toHaveBeenCalledWith(file);
            expect(URL.revokeObjectURL).not.toHaveBeenCalled();
            expect(result.current.customWallpaperUrl).toBe("blob:aysere-1");
            expect(result.current.wallpaperUrl).toBe("blob:aysere-1");
            expect(setItem).not.toHaveBeenCalled();
        });

        // → sim; "havia imagem enviada?" → sim
        it("should revoke the previous uploaded image when another one is sent", () => {
            // ARRANGE
            jest.mocked(URL.createObjectURL).mockReturnValueOnce("blob:aysere-1").mockReturnValueOnce("blob:aysere-2");
            const { result } = renderAppearance("desktop");
            act(() => {
                result.current.uploadWallpaper(imageFile("praia.png"));
            });

            // ACT
            act(() => {
                result.current.uploadWallpaper(imageFile("serra.jpg"));
            });

            // ASSERT
            expect(URL.revokeObjectURL).toHaveBeenCalledTimes(1);
            expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:aysere-1");
            expect(result.current.customWallpaperUrl).toBe("blob:aysere-2");
        });

        // D15: a imagem enviada some ao recarregar; vale o último wallpaper gravado
        it("should forget the uploaded image after a reload and keep the last saved wallpaper", () => {
            // ARRANGE
            const firstVisit = renderAppearance("desktop");
            act(() => {
                firstVisit.result.current.selectWallpaper("floresta");
            });
            act(() => {
                firstVisit.result.current.uploadWallpaper(imageFile());
            });
            firstVisit.unmount();

            // ACT
            const { result } = renderAppearance("desktop");

            // ASSERT
            expect(result.current.customWallpaperUrl).toBeNull();
            expect(result.current.wallpaperId).toBe("floresta");
            expect(result.current.wallpaperUrl).toBe("/wallpapers/floresta.jpg");
        });
    });

    describe("setBlur", () => {

        it("should apply the blur to the glass and save it", () => {
            // ARRANGE
            const { result } = renderAppearance("desktop");

            // ACT
            act(() => {
                result.current.setBlur(30);
            });

            // ASSERT
            expect(result.current.blur).toBe(30);
            expect(cssVariable("--gblur")).toBe("30px");
            expect(localStorage.getItem("aysere.blur")).toBe("30");
        });

        // arredonda para inteiro e limita a 0–40
        it.each([
            { value: 55, expected: 40 },
            { value: -5, expected: 0 },
            { value: 12.6, expected: 13 },
        ])("should turn $value into $expected", ({ value, expected }) => {
            // ARRANGE
            const { result } = renderAppearance("desktop");

            // ACT
            act(() => {
                result.current.setBlur(value);
            });

            // ASSERT
            expect(result.current.blur).toBe(expected);
            expect(cssVariable("--gblur")).toBe(`${expected}px`);
            expect(localStorage.getItem("aysere.blur")).toBe(String(expected));
        });

        // decisão "gravou?" → não: vale só nesta sessão, sem erro
        it("should apply the blur for this session when localStorage throws on write", () => {
            // ARRANGE
            blockStorageWrite();
            const { result } = renderAppearance("desktop");

            // ACT
            act(() => {
                result.current.setBlur(30);
            });

            // ASSERT
            expect(result.current.blur).toBe(30);
            expect(cssVariable("--gblur")).toBe("30px");
        });
    });

    describe("setDim", () => {

        it("should apply the dim to the background and save it", () => {
            // ARRANGE
            const { result } = renderAppearance("desktop");

            // ACT
            act(() => {
                result.current.setDim(0.6);
            });

            // ASSERT
            expect(result.current.dim).toBe(0.6);
            expect(cssVariable("--gdim")).toBe("0.6");
            expect(localStorage.getItem("aysere.dim")).toBe("0.6");
        });

        // arredonda para duas casas e limita a 0–0,8
        it.each([
            { value: 0.95, expected: 0.8 },
            { value: -1, expected: 0 },
            { value: 0.333, expected: 0.33 },
        ])("should turn $value into $expected", ({ value, expected }) => {
            // ARRANGE
            const { result } = renderAppearance("desktop");

            // ACT
            act(() => {
                result.current.setDim(value);
            });

            // ASSERT
            expect(result.current.dim).toBe(expected);
            expect(cssVariable("--gdim")).toBe(String(expected));
            expect(localStorage.getItem("aysere.dim")).toBe(String(expected));
        });

        // decisão "gravou?" → não
        it("should apply the dim for this session when localStorage throws on write", () => {
            // ARRANGE
            blockStorageWrite();
            const { result } = renderAppearance("desktop");

            // ACT
            act(() => {
                result.current.setDim(0.6);
            });

            // ASSERT
            expect(result.current.dim).toBe(0.6);
            expect(cssVariable("--gdim")).toBe("0.6");
        });
    });

    describe("unmount", () => {

        it("should revoke the uploaded image and remove the CSS variables from html", () => {
            // ARRANGE
            const { result, unmount } = renderAppearance("desktop");
            act(() => {
                result.current.uploadWallpaper(imageFile());
            });

            // ACT
            unmount();

            // ASSERT
            expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:aysere-1");
            expect(cssVariable("--gblur")).toBe("");
            expect(cssVariable("--gdim")).toBe("");
        });
    });

    describe("useAppearance", () => {

        it("should throw when used outside AppearanceProvider", () => {
            // ARRANGE
            jest.spyOn(console, "error").mockImplementation(() => undefined);

            // ACT
            const renderOutside = () => renderHook(() => useAppearance());

            // ASSERT
            expect(renderOutside).toThrow("useAppearance must be used inside AppearanceProvider");
        });
    });
});
