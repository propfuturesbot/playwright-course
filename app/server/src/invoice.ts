import type { Order } from './schemas.ts';

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch] ?? ch);

export const money = (cents: number) => `$${(cents / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;

export function invoiceHtml(order: Order, workspaceName: string): string {
  const e = escapeHtml;
  const rows = order.lines
    .map(
      (line) => `<tr><th scope="row">${e(line.productName)}</th><td>${e(line.sku)}</td><td class="num">${line.quantity}</td>` +
        `<td class="num">${money(line.unitPrice)}</td><td class="num">${money(line.lineTotal)}</td></tr>`,
    )
    .join('\n          ');
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Invoice ${e(order.number)} · Orderly</title>
    <style>
      body { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #1c2430; margin: 0; background: #f4f5f7; }
      main { width: 720px; margin: 32px auto; padding: 32px; background: #fff; border: 1px solid #d5d9e0; }
      h1 { margin: 0 0 4px; font-size: 28px; }
      dl { display: grid; grid-template-columns: 140px 1fr; gap: 6px 16px; margin: 24px 0; }
      dt { color: #5a6474; } dd { margin: 0; }
      table { width: 100%; border-collapse: collapse; }
      th, td { text-align: left; padding: 8px; border-bottom: 1px solid #d5d9e0; font-weight: normal; }
      thead th { font-weight: 600; background: #f4f5f7; }
      .num { text-align: right; font-variant-numeric: tabular-nums; }
      tfoot th, tfoot td { border-bottom: 0; }
      tfoot tr:last-child th, tfoot tr:last-child td { font-weight: 700; }
    </style>
  </head>
  <body>
    <main>
      <h1>Invoice ${e(order.number)}</h1>
      <p>${e(workspaceName)}</p>
      <dl>
        <dt>Customer</dt><dd data-testid="invoice-customer">${e(order.customerName)}</dd>
        <dt>Status</dt><dd data-testid="invoice-status">${e(order.status)}</dd>
        <dt>Order date</dt><dd>${e(order.createdAt.slice(0, 10))}</dd>
        <dt>Due date</dt><dd>${e(order.dueDate ?? 'Not set')}</dd>
      </dl>
      <table>
        <caption>Order lines</caption>
        <thead>
          <tr><th scope="col">Product</th><th scope="col">SKU</th><th scope="col" class="num">Quantity</th><th scope="col" class="num">Unit price</th><th scope="col" class="num">Line total</th></tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
        <tfoot>
          <tr><th scope="row" colspan="4" class="num">Subtotal</th><td class="num">${money(order.subtotal)}</td></tr>
          <tr><th scope="row" colspan="4" class="num">Discount</th><td class="num">${order.discountPercent}%</td></tr>
          <tr><th scope="row" colspan="4" class="num">Total</th><td class="num" data-testid="invoice-total">${money(order.total)}</td></tr>
        </tfoot>
      </table>
    </main>
  </body>
</html>
`;
}

/** PDF string literal: Latin-1 only, with `(`, `)` and `\` escaped. */
const pdfText = (value: string) =>
  value.replace(/[^\x20-\x7e]/g, '?').replace(/[\\()]/g, (ch) => `\\${ch}`);

/** A small, valid, single-page PDF 1.4 built by hand (Helvetica, no dependencies). */
export function invoicePdf(order: Order, workspaceName: string): Uint8Array {
  const text: [size: number, x: number, y: number, value: string][] = [];
  let y = 780;
  const line = (value: string, size = 11, x = 56) => {
    text.push([size, x, y, value]);
    y -= size + 8;
  };
  line(`Invoice ${order.number}`, 22);
  line(workspaceName, 12);
  y -= 10;
  line(`Customer: ${order.customerName}`);
  line(`Status: ${order.status}`);
  line(`Order date: ${order.createdAt.slice(0, 10)}`);
  line(`Due date: ${order.dueDate ?? 'Not set'}`);
  y -= 10;
  for (const item of order.lines.slice(0, 28)) {
    line(`${item.quantity} x ${item.productName} (${item.sku}) at ${money(item.unitPrice)} = ${money(item.lineTotal)}`);
  }
  if (order.lines.length > 28) line(`... and ${order.lines.length - 28} more lines`);
  y -= 10;
  line(`Subtotal: ${money(order.subtotal)}`);
  line(`Discount: ${order.discountPercent}%`);
  line(`Total: ${money(order.total)}`, 14);

  const stream = text.map(([size, x, ty, value]) => `BT /F1 ${size} Tf ${x} ${ty} Td (${pdfText(value)}) Tj ET`).join('\n');
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    `<< /Length ${Buffer.byteLength(stream, 'latin1')} >>\nstream\n${stream}\nendstream`,
    `<< /Title (${pdfText(`Invoice ${order.number}`)}) /Producer (Orderly) >>`,
  ];
  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [];
  objects.forEach((object, i) => {
    offsets.push(Buffer.byteLength(pdf, 'latin1'));
    pdf += `${i + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xref = Buffer.byteLength(pdf, 'latin1');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new Uint8Array(Buffer.from(pdf, 'latin1'));
}
