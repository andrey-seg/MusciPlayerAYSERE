// diagrama: docs/diagramas/fluxo/bundles.md
import { chooseBundle } from "../chooseBundle";

const DESKTOP_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
// o Safari do iPadOS se apresenta como Mac por padrão
const IPADOS_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15";
const IPHONE_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";

describe("chooseBundle", () => {

    describe("width", () => {

        // decisão "width ≤ 700", com user-agent de computador
        it.each([
            { width: 1440, expected: "desktop" },
            { width: 834, expected: "desktop" },
            { width: 701, expected: "desktop" },
            { width: 700, expected: "mobile" },
            { width: 390, expected: "mobile" },
        ])("should return $expected for a desktop user agent at $width px", ({ width, expected }) => {
            // ARRANGE
            const userAgent = DESKTOP_UA;

            // ACT
            const bundle = chooseBundle(width, userAgent);

            // ASSERT
            expect(bundle).toBe(expected);
        });
    });

    describe("userAgent", () => {

        // decisão "user-agent móvel": cada termo da expressão sozinho, numa janela larga
        it.each([
            { term: "Android", userAgent: "TestBrowser/1.0 (Linux; Android 14; SM-X710)" },
            { term: "iPhone", userAgent: "TestBrowser/1.0 (iPhone; CPU OS 18_1)" },
            { term: "iPad", userAgent: "TestBrowser/1.0 (iPad; CPU OS 17_0)" },
            { term: "iPod", userAgent: "TestBrowser/1.0 (iPod touch; CPU OS 15_0)" },
            { term: "Mobile", userAgent: "TestBrowser/1.0 (X11; Linux x86_64) Mobile" },
            { term: "lowercase android", userAgent: "testbrowser/1.0 (linux; android 14)" },
        ])("should return mobile for a $term user agent even at 1440 px", ({ userAgent }) => {
            // ARRANGE
            const width = 1440;

            // ACT
            const bundle = chooseBundle(width, userAgent);

            // ASSERT
            expect(bundle).toBe("mobile");
        });

        it("should return desktop for the tablet at 834 px with the iPadOS user agent", () => {
            // ARRANGE
            const width = 834;

            // ACT
            const bundle = chooseBundle(width, IPADOS_UA);

            // ASSERT
            expect(bundle).toBe("desktop");
        });

        it("should return mobile for an iPhone at 390 px", () => {
            // ARRANGE
            const width = 390;

            // ACT
            const bundle = chooseBundle(width, IPHONE_UA);

            // ASSERT
            expect(bundle).toBe("mobile");
        });
    });
});
