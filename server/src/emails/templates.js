const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const money = (n) =>
  `PKR ${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const STATUS_COLORS = {
  pending: '#856404',
  processing: '#004085',
  completed: '#155724',
  cancelled: '#721c24',
};

function itemsTable(order) {
  const rows = order.items
    .map((item) => {
      const options = [item.size && `Size: ${esc(item.size)}`, item.color && `Color: ${esc(item.color)}`]
        .filter(Boolean)
        .join(' | ');
      const discount = item.discountPercentage
        ? `<br><del style="color:#999;font-size:12px;">${money(item.originalPrice)}</del>
           <span style="color:#ff4d4d;font-size:11px;font-weight:bold;">-${item.discountPercentage}%</span>`
        : '';
      return `<tr>
        <td style="padding:10px;border-bottom:1px solid #eee;color:#333;"><strong>${esc(item.productName)}</strong>
          ${options ? `<div style="font-size:13px;color:#777;">${options}</div>` : ''}</td>
        <td style="padding:10px;border-bottom:1px solid #eee;text-align:center;color:#333;">${item.quantity}</td>
        <td style="padding:10px;border-bottom:1px solid #eee;text-align:right;color:#333;">${money(item.price)}${discount}</td>
      </tr>`;
    })
    .join('');

  const totalRow = (label, value, big) =>
    `<tr><td colspan="2" style="padding:10px;text-align:right;font-weight:bold;color:${big ? '#000' : '#555'};${big ? 'font-size:18px;' : ''}">${label}</td>
     <td style="padding:10px;text-align:right;font-weight:bold;color:${big ? '#000' : '#333'};${big ? 'font-size:18px;' : ''}">${money(value)}</td></tr>`;

  return `<table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
    <thead><tr>
      <th style="padding:10px;border-bottom:1px solid #eee;text-align:left;color:#555;">Product</th>
      <th style="padding:10px;border-bottom:1px solid #eee;text-align:center;color:#555;">Qty</th>
      <th style="padding:10px;border-bottom:1px solid #eee;text-align:right;color:#555;">Price</th>
    </tr></thead>
    <tbody>${rows}</tbody>
    <tfoot>${totalRow('Subtotal', order.subtotal)}${totalRow('Shipping', order.shipping)}${totalRow('Total', order.total, true)}</tfoot>
  </table>`;
}

function addressBlock(order) {
  const billing = `<td style="vertical-align:top;padding-right:10px;color:#555;font-size:14px;">
      <strong style="color:#333;">Billing Address</strong><br>
      ${esc(order.firstName)} ${esc(order.lastName)}<br>${esc(order.address)}<br>
      ${esc(order.town)}, ${esc(order.zipCode)}<br>${esc(order.country)}<br>Phone: ${esc(order.phone)}</td>`;
  const shipping = order.isShippingDifferent
    ? `<td style="vertical-align:top;color:#555;font-size:14px;">
      <strong style="color:#333;">Shipping Address</strong><br>
      ${esc(order.shippingFirstName)} ${esc(order.shippingLastName)}<br>${esc(order.shippingAddress)}<br>
      ${esc(order.shippingTown)}, ${esc(order.shippingZipCode)}<br>${esc(order.country)}<br>Phone: ${esc(order.shippingPhone)}</td>`
    : '';
  return `<table style="width:100%;border-collapse:collapse;margin-bottom:20px;"><tr>${billing}${shipping}</tr></table>`;
}

function layout(title, body) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(title)}</title></head>
<body style="font-family:Arial,sans-serif;background-color:#f6f6f6;margin:0;padding:20px;">
  <div style="max-width:600px;margin:0 auto;background-color:#ffffff;padding:20px;border-radius:5px;box-shadow:0 2px 5px rgba(0,0,0,0.1);">
    ${body}
    <p style="color:#999;font-size:13px;text-align:center;margin-top:30px;">Thank you for shopping with BN Traders.</p>
  </div>
</body></html>`;
}

export function orderConfirmationEmail(order) {
  const body = `
    <h2 style="color:#333;text-align:center;">Order Confirmation</h2>
    <p style="color:#555;font-size:16px;">Hello <strong>${esc(order.firstName)} ${esc(order.lastName)}</strong>,</p>
    <p style="color:#555;font-size:16px;">Thank you for your order! We have received your order <strong>#${esc(order.orderNumber)}</strong> and it is now being processed.</p>
    <h3 style="color:#333;border-bottom:2px solid #eee;padding-bottom:5px;">Order Summary</h3>
    ${itemsTable(order)}
    <h3 style="color:#333;border-bottom:2px solid #eee;padding-bottom:5px;">Delivery Details</h3>
    ${addressBlock(order)}
    <p style="color:#555;font-size:14px;"><strong>Payment Method:</strong> ${order.paymentMethod === 'cod' ? 'Cash on Delivery' : esc(order.paymentMethod)}</p>`;
  return { subject: `Order Confirmation - #${order.orderNumber}`, html: layout('Order Confirmation', body) };
}

export function orderStatusEmail(order) {
  const status = order.orderStatus;
  const label = status.charAt(0).toUpperCase() + status.slice(1);
  const messages = {
    pending: 'Your order is pending and will be processed soon.',
    processing: 'Good news! Your order is now being processed and prepared for shipping.',
    completed: 'Your order has been completed. We hope you enjoy your purchase!',
    cancelled: 'Your order has been cancelled. If you have any questions, please contact us.',
  };
  const body = `
    <h2 style="color:#333;text-align:center;">Order Status Updated</h2>
    <p style="color:#555;font-size:16px;">Hello <strong>${esc(order.firstName)} ${esc(order.lastName)}</strong>,</p>
    <p style="color:#555;font-size:16px;">The status of your order <strong>#${esc(order.orderNumber)}</strong> has been updated to:</p>
    <p style="text-align:center;margin:25px 0;">
      <span style="display:inline-block;padding:10px 25px;border-radius:4px;font-weight:bold;font-size:18px;color:${STATUS_COLORS[status] || '#333'};background:#f1f1f1;">${label}</span>
    </p>
    <p style="color:#555;font-size:16px;">${messages[status] || ''}</p>
    <h3 style="color:#333;border-bottom:2px solid #eee;padding-bottom:5px;">Order Summary</h3>
    ${itemsTable(order)}`;
  return { subject: `Your Order #${order.orderNumber} is now ${label}`, html: layout('Order Status Updated', body) };
}
