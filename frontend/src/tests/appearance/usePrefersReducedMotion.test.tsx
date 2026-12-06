// diagrama: docs/diagramas/fluxo/sistema-de-design.md
import { act, renderHook } from "@testing-library/react";
import { usePrefersReducedMotion } from "../../shared/appearance/usePrefersReducedMotion";
import { mockReducedMotion, REDUCED_MOTION_QUERY } from "../helpers/matchMedia";

describe("usePrefersReducedMotion", () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe("usePrefersReducedMotion", () => {

        // decisão "prefers-reduced-motion: reduce?" → não
        it("should return false when the reduced motion query does not match", () => {
            // ARRANGE
            mockReducedMotion(false);

            // ACT
            const { result } = renderHook(() => usePrefersReducedMotion());

            // ASSERT
            expect(result.current).toBe(false);
            expect(window.matchMedia).toHaveBeenCalledWith(REDUCED_MOTION_QUERY);
        });

        // → sim
        it("should return true when the reduced motion query matches", () => {
            // ARRANGE
            mockReducedMotion(true);

            // ACT
            const { result } = renderHook(() => usePrefersReducedMotion());

            // ASSERT
            expect(result.current).toBe(true);
        });

        it("should follow the change event of the query", () => {
            // ARRANGE
            const query = mockReducedMotion(false);
            const { result } = renderHook(() => usePrefersReducedMotion());

            // ACT
            act(() => {
                query.change(true);
            });

            // ASSERT
            expect(result.current).toBe(true);
        });

        it("should stop listening to the query when unmounted", () => {
            // ARRANGE
            const query = mockReducedMotion(false);
            const removeEventListener = jest.spyOn(query, "removeEventListener");
            const { unmount } = renderHook(() => usePrefersReducedMotion());

            // ACT
            unmount();

            // ASSERT
            expect(removeEventListener).toHaveBeenCalledWith("change", expect.any(Function));
        });
    });
});
