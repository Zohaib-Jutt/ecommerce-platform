import fs from 'node:fs';
import path from 'node:path';
import PDFDocument from 'pdfkit';
import { CLIENT_PUBLIC } from '../config/env.js';

const LOGO = path.join(CLIENT_PUBLIC, 'frontend', 'images', 'bn-logo.png');
const money = (n) =>
  `PKR ${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });

/** Streams a PDF receipt for the order into `res`. */
export function streamReceipt(order, res) {
  const doc = new PDFDocument({ size: 'A4', margin: 40 });
  doc.pipe(res);

  const left = doc.page.margins.left;
  const width = doc.page.width - left - doc.page.margins.right;

  // Header
  if (fs.existsSync(LOGO)) {
    doc.image(LOGO, left + width / 2 - 55, doc.y, { fit: [110, 110], align: 'center' });
    doc.y += 110;
  } else {
    doc.font('Helvetica-Bold').fontSize(22).text('BN Traders', { align: 'center' });
  }
  doc.moveDown(0.3).font('Helvetica-Bold').fontSize(18).fillColor('#333').text('ORDER RECEIPT', { align: 'center' });
  doc
    .moveDown(0.3)
    .font('Helvetica')
    .fontSize(10)
    .text(`Order #: ${order.orderNumber}   |   Date: ${fmtDate(order.createdAt)}`, { align: 'center' });
  doc.moveDown(0.6);
  doc.moveTo(left, doc.y).lineTo(left + width, doc.y).lineWidth(2).strokeColor('#333').stroke();
  doc.moveDown(1);

  // Customer / addresses
  const cols = [
    ['Customer Details:', [`${order.firstName} ${order.lastName}`, `Email: ${order.email}`, `Phone: ${order.phone}`]],
    ['Billing Address:', [order.address, `${order.town}, ${order.zipCode}`, order.country]],
  ];
  if (order.isShippingDifferent) {
    cols.push([
      'Shipping Address:',
      [
        `${order.shippingFirstName} ${order.shippingLastName}`,
        order.shippingAddress,
        `${order.shippingTown}, ${order.shippingZipCode}`,
        order.country,
        `Phone: ${order.shippingPhone}`,
      ],
    ]);
  }
  const colWidth = width / cols.length;
  const top = doc.y;
  let maxY = top;
  cols.forEach(([title, lines], i) => {
    const x = left + i * colWidth;
    doc.font('Helvetica-Bold').fontSize(10).fillColor('#333').text(title, x, top, { width: colWidth - 10 });
    doc.font('Helvetica').fontSize(10).text(lines.filter(Boolean).join('\n'), x, doc.y, { width: colWidth - 10 });
    maxY = Math.max(maxY, doc.y);
  });
  doc.y = maxY + 20;

  // Items table
  const columns = [
    { label: 'Product', w: 0.34 },
    { label: 'Size', w: 0.1 },
    { label: 'Color', w: 0.12 },
    { label: 'Price', w: 0.17 },
    { label: 'Qty', w: 0.08 },
    { label: 'Total', w: 0.19 },
  ].map((c) => ({ ...c, w: c.w * width }));

  const drawRow = (cells, { header = false } = {}) => {
    const y = doc.y;
    doc.font(header ? 'Helvetica-Bold' : 'Helvetica').fontSize(9.5);
    const heights = cells.map((text, i) => doc.heightOfString(String(text), { width: columns[i].w - 12 }));
    const h = Math.max(...heights) + 14;
    if (y + h > doc.page.height - doc.page.margins.bottom) {
      doc.addPage();
      return drawRow(cells, { header });
    }
    let x = left;
    cells.forEach((text, i) => {
      if (header) doc.rect(x, y, columns[i].w, h).fillAndStroke('#f8f9fa', '#dddddd');
      else doc.rect(x, y, columns[i].w, h).strokeColor('#dddddd').stroke();
      doc.fillColor('#333').text(String(text), x + 6, y + 7, { width: columns[i].w - 12 });
      x += columns[i].w;
    });
    doc.y = y + h;
    return h;
  };

  drawRow(columns.map((c) => c.label), { header: true });
  order.items.forEach((item) => {
    const price = item.discountPercentage
      ? `${money(item.price)}\n(was ${money(item.originalPrice)}, -${item.discountPercentage}%)`
      : money(item.price);
    drawRow([item.productName, item.size || '-', item.color || '-', price, item.quantity, money(item.price * item.quantity)]);
  });

  // Totals
  doc.moveDown(1.2);
  const totalsX = left + width * 0.55;
  const totalsW = width * 0.45;
  const totalLine = (label, value, bold) => {
    const y = doc.y;
    doc.font(bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(bold ? 12 : 10).fillColor('#333');
    doc.text(label, totalsX, y, { width: totalsW / 2, align: 'right' });
    doc.text(value, totalsX + totalsW / 2, y, { width: totalsW / 2, align: 'right' });
    doc.moveDown(0.4);
  };
  totalLine('Subtotal:', money(order.subtotal));
  totalLine('Shipping:', money(order.shipping));
  doc.moveTo(totalsX, doc.y).lineTo(totalsX + totalsW, doc.y).lineWidth(1.5).strokeColor('#333').stroke();
  doc.moveDown(0.4);
  totalLine('Grand Total:', money(order.total), true);

  doc.moveDown(1);
  doc.x = left;
  doc
    .font('Helvetica')
    .fontSize(10)
    .fillColor('#333')
    .text(`Payment Method: ${order.paymentMethod === 'cod' ? 'Cash on Delivery' : order.paymentMethod.toUpperCase()}`, left, doc.y, { width });
  if (order.comment) {
    doc.moveDown(0.5).font('Helvetica-Bold').text('Order Notes:', { width }).font('Helvetica').text(order.comment, { width });
  }
  doc.moveDown(2).fontSize(10).fillColor('#777').text('Thank you for shopping with BN Traders!', left, doc.y, { width, align: 'center' });

  doc.end();
}
