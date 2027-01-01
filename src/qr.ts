declare global {
  interface Window {
    qrcode?: (type: number, correction: string) => {
      addData(t: string): void; make(): void; createSvgTag(o: object): string;
    };
  }
}

/** QR code dessiné par public/qrcode.js. */
export function qrSvg(texte: string) {
  const q = window.qrcode?.(0, 'M');
  if (!q) return '';
  q.addData(texte);
  q.make();
  return q.createSvgTag({ cellSize: 4, margin: 16, scalable: true });
}
