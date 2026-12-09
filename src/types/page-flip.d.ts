/**
 * page-flip ships no type definitions. This covers only what JournalFlipbook
 * uses from the ES module build.
 */
declare module "page-flip/dist/js/page-flip.module.js" {
  export interface FlipEvent {
    data: number;
  }

  export class PageFlip {
    constructor(element: HTMLElement, settings: Record<string, unknown>);
    loadFromImages(images: string[]): void;
    loadFromHTML(items: HTMLElement[]): void;
    flip(page: number): void;
    flipNext(): void;
    flipPrev(): void;
    turnToPage(page: number): void;
    getCurrentPageIndex(): number;
    getOrientation(): "portrait" | "landscape";
    on(event: "flip" | "changeOrientation" | "init", cb: (e: FlipEvent) => void): void;
    destroy(): void;
  }
}
