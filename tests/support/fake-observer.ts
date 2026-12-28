import { act } from "@testing-library/react";

/** Stands in for the browser, which knows what is on the screen. */
export class FakeObserver implements IntersectionObserver {
  static readonly all = new Set<FakeObserver>();

  readonly root = null;
  readonly rootMargin: string;
  readonly scrollMargin = "";
  readonly thresholds: readonly number[];
  readonly #callback: IntersectionObserverCallback;
  readonly #targets = new Set<Element>();

  constructor(
    callback: IntersectionObserverCallback,
    { rootMargin = "", threshold = 0 }: IntersectionObserverInit = {},
  ) {
    this.#callback = callback;
    this.rootMargin = rootMargin;
    this.thresholds = [threshold].flat();
    FakeObserver.all.add(this);
  }

  observe(target: Element): void {
    this.#targets.add(target);
  }

  unobserve(target: Element): void {
    this.#targets.delete(target);
  }

  disconnect(): void {
    FakeObserver.all.delete(this);
  }

  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }

  report(target: Element, isIntersecting: boolean): void {
    if (!this.#targets.has(target)) {
      return;
    }

    const box = target.getBoundingClientRect();
    const entry: IntersectionObserverEntry = {
      target,
      isIntersecting,
      intersectionRatio: isIntersecting ? 1 : 0,
      boundingClientRect: box,
      intersectionRect: box,
      rootBounds: null,
      time: 0,
    };
    this.#callback([entry], this);
  }
}

/** Tells the observers with this threshold that an element came or went. */
const report = (id: string, isIntersecting: boolean, threshold: number) => {
  const target = document.getElementById(id);

  act(() => {
    for (const observer of FakeObserver.all) {
      if (target && observer.thresholds.includes(threshold)) {
        observer.report(target, isIntersecting);
      }
    }
  });
};

export const reachMiddle = (id: string) => report(id, true, 0);

export const leaveMiddle = (id: string) => report(id, false, 0);

export const leaveScreen = (id: string) => report(id, false, 1);
