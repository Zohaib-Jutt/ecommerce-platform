import { useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import api, { downloadFile } from '../../lib/api';
import { formatDateTime, money } from '../../lib/format';
import useNotify from '../../lib/useNotify';
import { PageHeader, Spinner, StatusBadge } from '../../components/admin/ui';

const STATUSES = ['pending', 'processing', 'completed', 'cancelled'];

function Row({ label, children }) {
  return (
    <tr>
      <th style={{ width: '40%' }}>{label}</th>
      <td>{children || '-'}</td>
    </tr>
  );
}

export default function OrderShow() {
  const { id } = useParams();
  const navigate = useNavigate();
  const notify = useNotify();
  const { refreshCounts } = useOutletContext();
  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api
      .get(`/admin/orders/${id}`)
      .then((res) => {
        setOrder(res.data);
        setStatus(res.data.orderStatus);
      })
      .catch((err) => {
        notify.error(err);
        navigate('/admin/orders');
      });
  }, [id, navigate, notify]);

  const updateStatus = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api.patch(`/admin/orders/${id}/status`, { orderStatus: status });
      setOrder(res.data.order);
      notify.success(res.data.message);
      refreshCounts();
    } catch (err) {
      notify.error(err);
    } finally {
      setBusy(false);
    }
  };

  const receipt = async () => {
    try {
      await downloadFile(`/admin/orders/${id}/receipt`, undefined, `Receipt_${order.orderNumber}.pdf`);
    } catch (err) {
      notify.error(err);
    }
  };

  const remove = async () => {
    if (!window.confirm(`Delete order ${order.orderNumber}? This cannot be undone.`)) return;
    try {
      const res = await api.delete(`/admin/orders/${id}`);
      notify.success(res.data.message);
      refreshCounts();
      navigate('/admin/orders');
    } catch (err) {
      notify.error(err);
    }
  };

  if (!order) {
    return (
      <>
        <PageHeader title="Order Details" crumbs={[{ label: 'Orders', to: '/admin/orders' }, { label: 'Details' }]} />
        <Spinner />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title={`Order ${order.orderNumber}`}
        crumbs={[{ label: 'Orders', to: '/admin/orders' }, { label: order.orderNumber }]}
        actions={
          <>
            <button type="button" className="btn btn-info" onClick={receipt}>
              <i className="fas fa-file-pdf me-1" /> Receipt
            </button>
            <button type="button" className="btn btn-danger" onClick={remove}>
              <i className="fas fa-trash me-1" /> Delete
            </button>
            <Link to="/admin/orders" className="btn btn-secondary">
              Back
            </Link>
          </>
        }
      />

      <div className="row">
        <div className="col-md-6">
          <div className="card">
            <div className="card-header">
              <div className="card-title">Order Information</div>
            </div>
            <div className="card-body">
              <table className="table table-sm">
                <tbody>
                  <Row label="Order Number">{order.orderNumber}</Row>
                  <Row label="Date">{formatDateTime(order.createdAt)}</Row>
                  <Row label="Status">
                    <StatusBadge status={order.orderStatus} />
                  </Row>
                  <Row label="Payment Method">{order.paymentMethod === 'cod' ? 'Cash on Delivery' : order.paymentMethod}</Row>
                  <Row label="Payment Status">{order.paymentStatus}</Row>
                  <Row label="Order Notes">{order.comment}</Row>
                </tbody>
              </table>
              <form className="d-flex gap-2 mt-3" onSubmit={updateStatus}>
                <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Order status">
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </option>
                  ))}
                </select>
                <button type="submit" className="btn btn-primary" disabled={busy || status === order.orderStatus} style={{ whiteSpace: 'nowrap' }}>
                  {busy ? 'Updating...' : 'Update Status'}
                </button>
              </form>
              <small className="text-muted">The customer is emailed when the status changes.</small>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card">
            <div className="card-header">
              <div className="card-title">Customer &amp; Billing</div>
            </div>
            <div className="card-body">
              <table className="table table-sm">
                <tbody>
                  <Row label="Name">
                    {order.firstName} {order.lastName}
                  </Row>
                  <Row label="Email">
                    <a href={`mailto:${order.email}`}>{order.email}</a>
                  </Row>
                  <Row label="Phone">{order.phone}</Row>
                  <Row label="Address">{order.address}</Row>
                  <Row label="Town / City">{order.town}</Row>
                  <Row label="Zip Code">{order.zipCode}</Row>
                  <Row label="Country">{order.country}</Row>
                </tbody>
              </table>
              {order.isShippingDifferent && (
                <>
                  <h5 className="mt-3">Ship to a different address</h5>
                  <table className="table table-sm">
                    <tbody>
                      <Row label="Name">
                        {order.shippingFirstName} {order.shippingLastName}
                      </Row>
                      <Row label="Phone">{order.shippingPhone}</Row>
                      <Row label="Address">{order.shippingAddress}</Row>
                      <Row label="Town / City">{order.shippingTown}</Row>
                      <Row label="Zip Code">{order.shippingZipCode}</Row>
                    </tbody>
                  </table>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Items</div>
        </div>
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-striped">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Size</th>
                  <th>Color</th>
                  <th>Price</th>
                  <th>Qty</th>
                  <th className="text-end">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.productName}</td>
                    <td>{item.size || '-'}</td>
                    <td>{item.color || '-'}</td>
                    <td>
                      {money(item.price)}
                      {item.discountPercentage > 0 && item.originalPrice ? (
                        <>
                          <br />
                          <small className="text-muted">
                            <del>{money(item.originalPrice)}</del> ({item.discountPercentage}% off)
                          </small>
                        </>
                      ) : null}
                    </td>
                    <td>{item.quantity}</td>
                    <td className="text-end">{money(item.price * item.quantity)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th colSpan={5} className="text-end">
                    Subtotal
                  </th>
                  <td className="text-end">{money(order.subtotal)}</td>
                </tr>
                <tr>
                  <th colSpan={5} className="text-end">
                    Shipping
                  </th>
                  <td className="text-end">{money(order.shipping)}</td>
                </tr>
                <tr>
                  <th colSpan={5} className="text-end">
                    Total
                  </th>
                  <td className="text-end fw-bold">{money(order.total)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
