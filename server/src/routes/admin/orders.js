import { Router } from 'express';
import { Order } from '../../models/index.js';
import { HttpError, isObjectId, notFound, str } from '../../utils/http.js';
import { streamReceipt } from '../../utils/receipt.js';
import { buildOrdersWorkbook } from '../../utils/ordersExport.js';
import { sendMail } from '../../utils/mailer.js';
import { orderStatusEmail } from '../../emails/templates.js';

const router = Router();
const STATUSES = ['pending', 'processing', 'completed', 'cancelled'];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

async function findOrder(id) {
  if (!isObjectId(id)) throw notFound('Order');
  const order = await Order.findById(id);
  if (!order) throw notFound('Order');
  return order;
}

router.get('/orders', async (_req, res) => {
  const orders = await Order.find()
    .sort({ createdAt: -1 })
    .select('orderNumber firstName lastName email total orderStatus createdAt');
  res.json(orders);
});

// Must be declared before /orders/:id
router.get('/orders/export', async (req, res) => {
  const startDate = str(req.query.start_date);
  const endDate = str(req.query.end_date);
  if ((startDate && !DATE_RE.test(startDate)) || (endDate && !DATE_RE.test(endDate))) {
    throw new HttpError(422, 'Dates must be in YYYY-MM-DD format.');
  }
  const wb = await buildOrdersWorkbook({ startDate, endDate });
  const today = new Date().toISOString().slice(0, 10);
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="Orders_${today}.xlsx"`);
  await wb.xlsx.write(res);
  res.end();
});

router.get('/orders/:id', async (req, res) => {
  res.json(await findOrder(req.params.id));
});

router.patch('/orders/:id/status', async (req, res) => {
  const order = await findOrder(req.params.id);
  const status = str(req.body?.orderStatus);
  if (!STATUSES.includes(status)) throw new HttpError(422, 'Please choose a valid order status.');

  if (order.orderStatus !== status) {
    order.orderStatus = status;
    await order.save();
    await sendMail({ to: order.email, ...orderStatusEmail(order) });
  }
  res.json({ message: 'Order status updated successfully.', order });
});

router.delete('/orders/:id', async (req, res) => {
  const order = await findOrder(req.params.id);
  await order.deleteOne();
  res.json({ message: 'Order deleted successfully.' });
});

router.get('/orders/:id/receipt', async (req, res) => {
  const order = await findOrder(req.params.id);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="Receipt_${order.orderNumber}.pdf"`);
  streamReceipt(order, res);
});

export default router;
