/**
 * @jest-environment node
 */
// diagrama: docs/diagramas/fluxo/bundles.md
import fs from "fs";
import path from "path";

const SRC = path.resolve(__dirname, "../..");
const SHARED = path.join(SRC, "shared");
const DESKTOP = path.join(SRC, "app/desktop");
const MOBILE = path.join(SRC, "app/mobile");
const APP = path.join(SRC, "app");
// pastas de shared/ com marcação, criadas na Parte 02 (api/ e types/ vêm da Parte 01)
const SHARED_MARKUP = ["appearance", "cd", "icons", "ui"].map((folder) => path.join(SHARED, folder));

// variantes responsivas do Tailwind (sm:, md:, min-[...]: etc.) dariam regra de largura ao CSS do bundle errado
const RESPONSIVE_VARIANT = /(^|[\s"'`{])(sm|md|lg|xl|2xl|max-sm|max-md|max-lg|max-xl|max-2xl|min-\[[^\]]*\]|max-\[[^\]]*\]):/m;

// arquivos .ts e .tsx de código (sem a pasta de testes)
function sourceFiles(folder: string): string[]{

    if(!fs.existsSync(folder)){
        return [];
    }

    return fs.readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {

        const fullPath = path.join(folder, entry.name);

        if(entry.isDirectory()){
            return entry.name === "tests" ? [] : sourceFiles(fullPath);
        }

        return /\.tsx?$/.test(entry.name) ? [fullPath] : [];
    });
}

// caminhos de import estático, dinâmico e de reexportação
function importsOf(file: string): string[]{

    const content = fs.readFileSync(file, "utf-8");

    return Array.from(content.matchAll(/(?:from\s+|import\s*\(\s*|import\s+)["']([^"']+)["']/g), (match) => match[1]);
}

function importsInto(file: string, folder: string): boolean{
    return importsOf(file).some((specifier) => {

        if(!specifier.startsWith(".")){
            return false;
        }

        const target = path.resolve(path.dirname(file), specifier);

        return target === folder || target.startsWith(folder + path.sep);
    });
}

function relative(files: string[]): string[]{
    return files.map((file) => path.relative(SRC, file));
}

function emptyFolders(folders: string[]): string[]{
    return relative(folders.filter((folder) => sourceFiles(folder).length === 0));
}

describe("bundle boundaries", () => {

    describe("imports", () => {

        it("should not import app/ from shared/", () => {
            // ARRANGE
            const files = sourceFiles(SHARED);

            // ACT
            const violations = files.filter((file) => importsInto(file, APP));

            // ASSERT
            expect(emptyFolders([DESKTOP, MOBILE, ...SHARED_MARKUP])).toEqual([]);
            expect(relative(violations)).toEqual([]);
        });

        it("should not import the mobile bundle from the desktop bundle", () => {
            // ARRANGE
            const files = sourceFiles(DESKTOP);

            // ACT
            const violations = files.filter((file) => importsInto(file, MOBILE));

            // ASSERT
            expect(files.length).toBeGreaterThan(0);
            expect(relative(violations)).toEqual([]);
        });

        it("should not import the desktop bundle from the mobile bundle", () => {
            // ARRANGE
            const files = sourceFiles(MOBILE);

            // ACT
            const violations = files.filter((file) => importsInto(file, DESKTOP));

            // ASSERT
            expect(files.length).toBeGreaterThan(0);
            expect(relative(violations)).toEqual([]);
        });
    });

    describe("shared classes", () => {

        // o CSS desktop não pode ter .tabbar e o celular não pode ter @media de largura mínima
        it("should not use responsive Tailwind variants in shared/", () => {
            // ARRANGE
            const files = sourceFiles(SHARED);

            // ACT
            const violations = files.filter((file) => RESPONSIVE_VARIANT.test(fs.readFileSync(file, "utf-8")));

            // ASSERT
            expect(emptyFolders(SHARED_MARKUP)).toEqual([]);
            expect(relative(violations)).toEqual([]);
        });

        it("should not use the tabbar class in shared/", () => {
            // ARRANGE
            const files = sourceFiles(SHARED);

            // ACT
            const violations = files.filter((file) => /\btabbar\b/.test(fs.readFileSync(file, "utf-8")));

            // ASSERT
            expect(emptyFolders(SHARED_MARKUP)).toEqual([]);
            expect(relative(violations)).toEqual([]);
        });
    });
});
