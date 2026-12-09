import ExcelJS from 'exceljs';
import { Order } from '../models/index.js';

/** Builds the orders Excel workbook (same columns as the Laravel export). */
export async function buildOrdersWorkbook({ startDate, endDate } = {}) {
  const filter = {};
  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) filter.createdAt.$gte = new Date(`${startDate}T00:00:00`);
    if (endDate) filter.createdAt.$lte = new Date(`${endDate}T23:59:59.999`);
  }
  const orders = await Order.find(filter).sort({ createdAt: -1 }).lean();

  const wb = new ExcelJS.Workbook();
  wb.creator = 'BN Traders';
  const ws = wb.addWorksheet('Orders');
  ws.columns = [
    { header: 'Order Number', key: 'orderNumber', width: 22 },
    { header: 'Date', key: 'date', width: 18 },
    { header: 'Customer Name', key: 'customer', width: 22 },
    { header: 'Email', key: 'email', width: 28 },
    { header: 'Phone', key: 'phone', width: 16 },
    { header: 'Billing Address', key: 'billing', width: 40 },
    { header: 'Shipping Address', key: 'shipping', width: 40 },
    { header: 'Order Items', key: 'items', width: 50 },
    { header: 'Subtotal (PKR)', key: 'subtotal', width: 15 },
    { header: 'Shipping (PKR)', key: 'shippingCharge', width: 15 },
    { header: 'Grand Total (PKR)', key: 'total', width: 17 },
    { header: 'Status', key: 'status', width: 12 },
    { header: 'Payment Method', key: 'payment', width: 15 },
  ];
  ws.getRow(1).font = { bold: true };

  const pad = (n) => String(n).padStart(2, '0');
  for (const o of orders) {
    const d = new Date(o.createdAt);
    ws.addRow({
      orderNumber: o.orderNumber,
      date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`,
      customer: `${o.firstName} ${o.lastName}`,
      email: o.email,
      phone: o.phone,
      billing: [o.address, o.town, o.zipCode, o.country].filter(Boolean).join(', '),
      shipping: o.isShippingDifferent
        ? [o.shippingAddress, o.shippingTown, o.shippingZipCode, o.country].filter(Boolean).join(', ')
        : 'Same as Billing',
      items: o.items
        .map((i) => {
          const details = [i.size && `Size: ${i.size}`, i.color && `Color: ${i.color}`].filter(Boolean);
          return `${i.productName} x${i.quantity}${details.length ? ` (${details.join(', ')})` : ''}`;
        })
        .join(' | '),
      subtotal: o.subtotal,
      shippingCharge: o.shipping,
      total: o.total,
      status: o.orderStatus.charAt(0).toUpperCase() + o.orderStatus.slice(1),
      payment: String(o.paymentMethod).toUpperCase(),
    });
  }
  return wb;
}
