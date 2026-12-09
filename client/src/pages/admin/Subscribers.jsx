import { useCallback, useEffect, useState } from 'react';
import api from '../../lib/api';
import { formatDate } from '../../lib/format';
import useNotify from '../../lib/useNotify';
import { PageHeader, Pager, Spinner } from '../../components/admin/ui';

export default function Subscribers() {
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const notify = useNotify();

  const load = useCallback(() => {
    api
      .get('/admin/subscribers', { params: { page } })
      .then((res) => setData(res.data))
      .catch((err) => notify.error(err));
  }, [page, notify]);

  useEffect(load, [load]);

  const remove = async (s) => {
    if (!window.confirm(`Remove ${s.email}?`)) return;
    try {
      const res = await api.delete(`/admin/subscribers/${s.id}`);
      notify.success(res.data.message);
      load();
    } catch (err) {
      notify.error(err);
    }
  };

  const copyAll = async () => {
    try {
      await navigator.clipboard.writeText(data.subscribers.map((s) => s.email).join(', '));
      notify.success('Emails on this page copied to the clipboard.');
    } catch {
      notify.error('Could not copy to the clipboard.');
    }
  };

  return (
    <>
      <PageHeader title="Subscribers" crumbs={[{ label: 'Subscribers' }]} />
      <div className="card">
        <div className="card-header d-flex justify-content-between align-items-center">
          <div className="card-title">Newsletter Subscribers</div>
          {data?.subscribers.length > 0 && (
            <button type="button" className="btn btn-sm btn-info" onClick={copyAll}>
              <i className="fas fa-copy me-1" /> Copy emails
            </button>
          )}
        </div>
        <div className="card-body">
          {!data ? (
            <Spinner />
          ) : (
            <>
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Email</th>
                      <th>Subscribed At</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.subscribers.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="text-center">
                          No subscribers yet.
                        </td>
                      </tr>
                    ) : (
                      data.subscribers.map((s, i) => (
                        <tr key={s.id}>
                          <td>{(data.pagination.page - 1) * data.pagination.perPage + i + 1}</td>
                          <td>{s.email}</td>
                          <td>{formatDate(s.createdAt, true)}</td>
                          <td>
                            <button type="button" className="btn btn-danger btn-sm" onClick={() => remove(s)} aria-label="Remove">
                              <i className="fas fa-trash" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <div className="d-flex justify-content-between align-items-center mt-3">
                <span className="text-muted">{data.pagination.total} total</span>
                <Pager page={data.pagination.page} lastPage={data.pagination.lastPage} onPage={setPage} />
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
