/**
 * @jest-environment node
 */
// diagrama: docs/diagramas/atividade/comparacao-visual.md
import { MAX_DIFF_RATIO, MaskBox, PIXELMATCH_THRESHOLD, RgbaImage, compareImages } from "../../../visual/compare";

type Rgba = [number, number, number, number];

const WHITE: Rgba = [255, 255, 255, 255];
const RED: Rgba = [255, 0, 0, 255];
const BLACK: Rgba = [0, 0, 0, 255];

// escala das capturas (deviceScaleFactor 2)
const SCALE = 2;

function solidImage(width: number, height: number, color: Rgba = WHITE): RgbaImage{

    const data = new Uint8Array(width * height * 4);

    for(let offset = 0; offset < data.length; offset += 4){
        data.set(color, offset);
    }

    return{ width, height, data };
}

function setPixel(image: RgbaImage, x: number, y: number, color: Rgba){
    image.data.set(color, (y * image.width + x) * 4);
}

function pixelAt(data: Uint8Array, width: number, x: number, y: number): number[]{

    const offset = (y * width + x) * 4;

    return Array.from(data.subarray(offset, offset + 4));
}

// contador simples no lugar do pixelmatch: um pixel é diferente quando algum canal muda
function countChangedPixels(actual: Uint8Array, reference: Uint8Array, diff: Uint8Array, width: number, height: number): number{

    let changed = 0;

    for(let offset = 0; offset < width * height * 4; offset += 4){
        if(actual.subarray(offset, offset + 4).some((value, channel) => value !== reference[offset + channel])){
            changed++;
            diff.set(RED, offset);
        }
    }

    return changed;
}

const countDiff = jest.fn(countChangedPixels);

// dados que a função de contagem recebeu na primeira chamada
function countedImages(){

    const [actual, reference, diff, width, height] = countDiff.mock.calls[0];

    return{ actual, reference, diff, width, height };
}

describe("compare", () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe("constants", () => {

        it("should use the pixelmatch threshold 0.1 and the goal of 1.5% of pixels", () => {
            // ARRANGE
            const expected = { threshold: 0.1, ratio: 0.015 };

            // ACT
            const constants = { threshold: PIXELMATCH_THRESHOLD, ratio: MAX_DIFF_RATIO };

            // ASSERT
            expect(constants).toEqual(expected);
        });
    });

    describe("compareImages", () => {

        it("should find no difference between equal images", () => {
            // ARRANGE
            const actual = solidImage(10, 10);
            const reference = solidImage(10, 10);

            // ACT
            const result = compareImages(actual, reference, [], SCALE, countDiff);

            // ASSERT
            expect(result).toMatchObject({ width: 10, height: 10, diffPixels: 0, ratio: 0, withinGoal: true });
            expect(result.diff.width).toBe(10);
            expect(result.diff.height).toBe(10);
            expect(result.diff.data).toHaveLength(400);
        });

        it("should give countDiff the common part and the pixelmatch threshold", () => {
            // ARRANGE
            const actual = solidImage(10, 10);
            const reference = solidImage(10, 10);

            // ACT
            compareImages(actual, reference, [], SCALE, countDiff);

            // ASSERT
            expect(countDiff).toHaveBeenCalledTimes(1);
            expect(countDiff).toHaveBeenCalledWith(expect.any(Uint8Array), expect.any(Uint8Array), expect.any(Uint8Array), 10, 10, { threshold: 0.1 });
        });

        // meta: ratio ≤ 0,015, com 0,015 dentro da meta
        it.each([
            { width: 10, height: 10, changed: 1, ratio: 0.01, withinGoal: true },
            { width: 10, height: 10, changed: 2, ratio: 0.02, withinGoal: false },
            { width: 10, height: 20, changed: 3, ratio: 0.015, withinGoal: true },
            { width: 10, height: 20, changed: 4, ratio: 0.02, withinGoal: false },
        ])("should give ratio $ratio and withinGoal $withinGoal for $changed different pixels in $width x $height", ({ width, height, changed, ratio, withinGoal }) => {
            // ARRANGE
            const actual = solidImage(width, height);
            const reference = solidImage(width, height);
            for(let x = 0; x < changed; x++){
                setPixel(actual, x, 0, RED);
            }

            // ACT
            const result = compareImages(actual, reference, [], SCALE, countDiff);

            // ASSERT
            expect(result.diffPixels).toBe(changed);
            expect(result.ratio).toBeCloseTo(ratio, 10);
            expect(result.withinGoal).toBe(withinGoal);
        });

        // a área que só uma das imagens tem conta como diferente
        it.each([
            { actualSize: [10, 12], referenceSize: [10, 10], width: 10, height: 12 },
            { actualSize: [10, 10], referenceSize: [10, 12], width: 10, height: 12 },
            { actualSize: [12, 10], referenceSize: [10, 10], width: 12, height: 10 },
        ])("should count 20 different pixels for $actualSize against $referenceSize", ({ actualSize, referenceSize, width, height }) => {
            // ARRANGE
            const actual = solidImage(actualSize[0], actualSize[1]);
            const reference = solidImage(referenceSize[0], referenceSize[1]);

            // ACT
            const result = compareImages(actual, reference, [], SCALE, countDiff);

            // ASSERT
            expect(result).toMatchObject({ width, height, diffPixels: 20, withinGoal: false });
            expect(result.ratio).toBeCloseTo(20 / 120, 10);
            expect(countDiff).toHaveBeenCalledWith(expect.any(Uint8Array), expect.any(Uint8Array), expect.any(Uint8Array), 10, 10, { threshold: 0.1 });
        });

        // 12 x 10 contra 10 x 12: resultado 12 x 12, parte comum 10 x 10
        it("should count every pixel of the result outside the common part when both sizes differ", () => {
            // ARRANGE
            const actual = solidImage(12, 10);
            const reference = solidImage(10, 12);

            // ACT
            const result = compareImages(actual, reference, [], SCALE, countDiff);

            // ASSERT
            expect(result).toMatchObject({ width: 12, height: 12, diffPixels: 44 });
            expect(result.ratio).toBeCloseTo(44 / 144, 10);
        });

        it("should take the common part from the top left corner of each image", () => {
            // ARRANGE
            const actual = solidImage(12, 10);
            const reference = solidImage(10, 12);
            setPixel(actual, 3, 4, RED);
            setPixel(reference, 9, 9, BLACK);

            // ACT
            compareImages(actual, reference, [], SCALE, countDiff);

            // ASSERT
            const counted = countedImages();
            expect(counted.actual).toHaveLength(400);
            expect(counted.reference).toHaveLength(400);
            expect(pixelAt(counted.actual, 10, 3, 4)).toEqual(RED);
            expect(pixelAt(counted.reference, 10, 9, 9)).toEqual(BLACK);
            expect(pixelAt(counted.actual, 10, 9, 9)).toEqual(WHITE);
        });

        it("should return the diff image in the size of the result with the marks of countDiff", () => {
            // ARRANGE
            const actual = solidImage(10, 12);
            const reference = solidImage(10, 10);
            setPixel(actual, 3, 4, BLACK);

            // ACT
            const result = compareImages(actual, reference, [], SCALE, countDiff);

            // ASSERT
            expect(result.diff.width).toBe(10);
            expect(result.diff.height).toBe(12);
            expect(result.diff.data).toHaveLength(480);
            expect(pixelAt(result.diff.data, 10, 3, 4)).toEqual(RED);
        });
    });

    describe("masks", () => {

        // caixa em px CSS: x 1 e largura 2 viram os pixels 2 a 5 da captura 2x
        const MASK: MaskBox = { x: 1, y: 1, width: 2, height: 2 };

        it("should ignore differences inside a mask box scaled by the device scale factor", () => {
            // ARRANGE
            const actual = solidImage(10, 10);
            const reference = solidImage(10, 10);
            setPixel(actual, 2, 2, RED);
            setPixel(actual, 5, 5, RED);

            // ACT
            const result = compareImages(actual, reference, [MASK], SCALE, countDiff);

            // ASSERT
            expect(result.diffPixels).toBe(0);
            expect(result.withinGoal).toBe(true);
        });

        it("should count differences outside the mask boxes", () => {
            // ARRANGE
            const actual = solidImage(10, 10);
            const reference = solidImage(10, 10);
            setPixel(actual, 1, 1, RED);
            setPixel(actual, 6, 6, RED);

            // ACT
            const result = compareImages(actual, reference, [MASK], SCALE, countDiff);

            // ASSERT
            expect(result.diffPixels).toBe(2);
        });

        it("should paint the mask boxes black in both images given to countDiff", () => {
            // ARRANGE
            const actual = solidImage(10, 10);
            const reference = solidImage(10, 10);

            // ACT
            compareImages(actual, reference, [MASK, { x: 4, y: 0, width: 1, height: 1 }], SCALE, countDiff);

            // ASSERT
            const counted = countedImages();
            expect(pixelAt(counted.actual, 10, 2, 2)).toEqual(BLACK);
            expect(pixelAt(counted.reference, 10, 5, 5)).toEqual(BLACK);
            expect(pixelAt(counted.actual, 10, 9, 1)).toEqual(BLACK);
            expect(pixelAt(counted.reference, 10, 6, 6)).toEqual(WHITE);
            expect(pixelAt(counted.actual, 10, 1, 1)).toEqual(WHITE);
        });

        it("should not change the images it receives", () => {
            // ARRANGE
            const actual = solidImage(10, 10);
            const reference = solidImage(10, 10);
            setPixel(actual, 2, 2, RED);
            const actualBefore = Array.from(actual.data);
            const referenceBefore = Array.from(reference.data);

            // ACT
            compareImages(actual, reference, [MASK], SCALE, countDiff);

            // ASSERT
            expect(Array.from(actual.data)).toEqual(actualBefore);
            expect(Array.from(reference.data)).toEqual(referenceBefore);
        });

        it("should clip a mask box that goes past the common part", () => {
            // ARRANGE
            const actual = solidImage(10, 10);
            const reference = solidImage(10, 10);
            setPixel(actual, 9, 9, RED);

            // ACT
            const result = compareImages(actual, reference, [{ x: 4, y: 4, width: 10, height: 10 }], SCALE, countDiff);

            // ASSERT
            expect(result.diffPixels).toBe(0);
        });
    });
});
