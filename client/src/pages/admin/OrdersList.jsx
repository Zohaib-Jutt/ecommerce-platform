import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { downloadFile } from '../../lib/api';
import { formatDateTime, money } from '../../lib/format';
import useNotify from '../../lib/useNotify';
import { DataTable, PageHeader, Spinner, StatusBadge } from '../../components/admin/ui';

const STATUSES = ['pending', 'processing', 'completed', 'cancelled'];

export default function OrdersList() {
  const [orders, setOrders] = useState(null);
  const [status, setStatus] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [exporting, setExporting] = useState(false);
  const notify = useNotify();

  const load = useCallback(() => {
    api
      .get('/admin/orders')
      .then((res) => setOrders(res.data))
      .catch((err) => notify.error(err));
  }, [notify]);

  useEffect(load, [load]);

  const exportOrders = async (e) => {
    e.preventDefault();
    if (startDate && endDate && startDate > endDate) {
      notify.error('The start date must be before the end date.');
      return;
    }
    setExporting(true);
    try {
      const params = {};
      if (startDate) params.start_date = startDate;
      if (endDate) params.end_date = endDate;
      await downloadFile('/admin/orders/export', params, 'Orders.xlsx');
    } catch (err) {
      notify.error(err);
    } finally {
      setExporting(false);
    }
  };

  const filter = useMemo(() => (status ? (o) => o.orderStatus === status : undefined), [status]);

  const columns = [
    { key: 'orderNumber', label: 'Order #' },
    {
      key: 'customer',
      label: 'Customer',
      sortValue: (o) => `${o.firstName} ${o.lastName}`,
      searchValue: (o) => `${o.firstName} ${o.lastName} ${o.email}`,
      render: (o) => (
        <>
          {o.firstName} {o.lastName}
          <br />
          <small className="text-muted">{o.email}</small>
        </>
      ),
    },
    { key: 'total', label: 'Total', render: (o) => money(o.total) },
    { key: 'orderStatus', label: 'Status', render: (o) => <StatusBadge status={o.orderStatus} /> },
    {
      key: 'createdAt',
      label: 'Date',
      sortValue: (o) => new Date(o.createdAt).getTime(),
      searchValue: (o) => formatDateTime(o.createdAt),
      render: (o) => formatDateTime(o.createdAt),
    },
    {
      key: 'actions',
      label: 'Action',
      sortable: false,
      searchValue: () => '',
      render: (o) => (
        <Link to={`/admin/orders/${o.id}`} className="btn btn-sm btn-primary">
          <i className="fa fa-eye me-1" /> View
        </Link>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Orders" crumbs={[{ label: 'Orders' }]} />

      <div className="card">
        <div className="card-header">
          <div className="card-title">Export Orders to Excel</div>
        </div>
        <div className="card-body">
          <form className="row g-3 align-items-end" onSubmit={exportOrders}>
            <div className="col-md-4">
              <label htmlFor="start_date" className="form-label">
                Start Date
              </label>
              <input id="start_date" type="date" className="form-control" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="col-md-4">
              <label htmlFor="end_date" className="form-label">
                End Date
              </label>
              <input id="end_date" type="date" className="form-control" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
            <div className="col-md-4">
              <button type="submit" className="btn btn-success w-100" disabled={exporting}>
                <i className="fas fa-file-excel me-1" /> {exporting ? 'Exporting...' : 'Export'}
              </button>
            </div>
          </form>
          <small className="text-muted">Leave both dates empty to export every order.</small>
        </div>
      </div>

      <div className="card">
        <div className="card-header d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div className="card-title">All Orders</div>
          <select className="form-select" style={{ width: 'auto' }} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
            <option value="">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
        </div>
        <div className="card-body">
          {orders ? (
            <DataTable columns={columns} rows={orders} filter={filter} defaultSort={{ key: 'createdAt', dir: 'desc' }} emptyText="No orders yet." />
          ) : (
            <Spinner />
          )}
        </div>
      </div>
    </>
  );
}
