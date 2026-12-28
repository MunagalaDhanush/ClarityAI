declare module '*/hairline/kernel.js' {
  const HL: { inject(root: Document): void; mk(tag: string, attrs: object, parent: Element): SVGSVGElement };
  export default HL;
}
declare module '*/hairline/galley.js' {
  const figure: { name: string; means: string; range: number[]; mount(parts: object, value: number): { destroy(): void } };
  export default figure;
}
