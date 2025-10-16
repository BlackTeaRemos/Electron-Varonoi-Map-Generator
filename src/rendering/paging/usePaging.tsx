import React from 'react';

export type PageDefinition = { index: number; id: string; label: string; stage: number };

/**
 * Manages stage-based pagination logic for generator navigation.
 *
 * Arguments:
 * - stage (number): current stage value; example: 1.
 * - setStage (Function): setter applying new stage; example: `(next) => setStage(next)`.
 *
 * @returns {object} Paging state including pages array, current index, flags, and navigation helpers. Example: `const { goNext } = usePaging(stage, setStage);`.
 * @example
 * ```ts
 * const { pages, currentIndex, goPrev, goNext } = usePaging(stage, setStage);
 * ```
 */
export function usePaging(stage: number, setStage: (n: number) => void) {
    const pages: PageDefinition[] = React.useMemo(
        () => {
            return [
                { index: 0, id: `landing`, label: `Welcome`, stage: 0 },
                { index: 1, id: `generator`, label: `Generator`, stage: 1 },
                { index: 2, id: `themes`, label: `Themes`, stage: 2 },
                { index: 3, id: `section`, label: `Section`, stage: 3 },
                { index: 4, id: `io`, label: `I/O`, stage: 4 },
            ];
        },
        [],
    );

    const currentIndex = Math.max(
        0,
        Math.min(
            pages.length - 1,
            pages.findIndex((p) => {
                return p.stage === stage;
            }) >= 0
                ? pages.findIndex((p) => {
                    return p.stage === stage;
                })
                : 0,
        ),
    );

    const canPrev = currentIndex > 0;
    const canNext = currentIndex < pages.length - 1;

    /**
   * Steps back one page when possible.
   *
   * Arguments: none. Uses currentIndex state.
   * @returns {void}
   */
    const goPrev = () => {
        if (!canPrev) {
            return;
        }
        const next = pages[currentIndex - 1];
        setStage(next.stage);
    };

    /**
   * Advances forward one page when possible.
   *
   * Arguments: none. Uses currentIndex state.
   * @returns {void}
   */
    const goNext = () => {
        if (!canNext) {
            return;
        }
        const next = pages[currentIndex + 1];
        setStage(next.stage);
    };

    /**
   * Jumps directly to a page index when within bounds.
   *
   * Arguments:
   * - pageIndex (number): desired page position; example: 2.
   *
   * @returns {void} Adjusts stage to target page. Example: `goTo(3)` selects Section page.
   * @example
   * ```ts
   * goTo(1);
   * ```
   */
    const goTo = (pageIndex: number) => {
        if (pageIndex < 0 || pageIndex >= pages.length) {
            return;
        }
        setStage(pages[pageIndex].stage);
    };

    return {
        pages,
        currentIndex,
        currentPage: pages[currentIndex],
        canPrev,
        canNext,
        goPrev,
        goNext,
        goTo,
    };
}
