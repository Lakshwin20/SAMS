import JsBarcode from 'jsbarcode';

export function renderBarcodeToSvg(
  svgElement: SVGSVGElement | null,
  value: string,
  options: JsBarcode.Options = {}
) {
  if (!svgElement || !value) return;
  try {
    JsBarcode(svgElement, value, {
      format: 'CODE128',
      lineColor: '#000000',
      background: '#ffffff',
      width: 2,
      height: 45,
      displayValue: true,
      fontSize: 12,
      font: 'monospace',
      margin: 8,
      ...options,
    });
  } catch (err) {
    console.error('JsBarcode render error:', err);
  }
}
