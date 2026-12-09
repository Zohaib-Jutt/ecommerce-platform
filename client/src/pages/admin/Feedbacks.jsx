import { useCallback, useEffect, useState } from 'react';
import api from '../../lib/api';
import { formatDate, truncate } from '../../lib/format';
import useNotify from '../../lib/useNotify';
import { PageHeader, Pager, Spinner } from '../../components/admin/ui';

export default function Feedbacks() {
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const notify = useNotify();

  const load = useCallback(() => {
    api
      .get('/admin/feedbacks', { params: { page } })
      .then((res) => setData(res.data))
      .catch((err) => notify.error(err));
  }, [page, notify]);

  useEffect(load, [load]);

  const action = async (request) => {
    try {
      const res = await request();
      notify.success(res.data.message);
      load();
    } catch (err) {
      notify.error(err);
    }
  };

  return (
    <>
      <PageHeader title="Feedbacks" crumbs={[{ label: 'Feedbacks' }]} />
      <div className="card">
        <div className="card-header">
          <div className="card-title">Product Reviews</div>
          <p className="card-category mt-1">Approved reviews appear on product pages. Featured reviews appear in the home page testimonials.</p>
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
                      <th>Product</th>
                      <th>User</th>
                      <th>Rating</th>
                      <th>Message</th>
                      <th>Date</th>
                      <th>Approved</th>
                      <th>Featured</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.feedbacks.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="text-center">
                          No feedbacks found.
                        </td>
                      </tr>
                    ) : (
                      data.feedbacks.map((f) => (
                        <tr key={f.id}>
                          <td>
                            {f.product ? (
                              <a href={`/product/${f.product.slug}`} target="_blank" rel="noreferrer">
                                {f.product.name}
                              </a>
                            ) : (
                              <em>Deleted product</em>
                            )}
                          </td>
                          <td>
                            <strong>{f.name}</strong>
                            <br />
                            <small>{f.email}</small>
                          </td>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            {f.rating} <i className="fas fa-star text-warning" />
                          </td>
                          <td title={f.message}>{truncate(f.message, 50)}</td>
                          <td style={{ whiteSpace: 'nowrap' }}>{formatDate(f.createdAt)}</td>
                          <td>
                            <button
                              type="button"
                              className={`btn btn-sm ${f.isApproved ? 'btn-success' : 'btn-secondary'}`}
                              onClick={() => action(() => api.patch(`/admin/feedbacks/${f.id}/toggle-approved`))}
                            >
                              {f.isApproved ? 'Yes' : 'No'}
                            </button>
                          </td>
                          <td>
                            <button
                              type="button"
                              className={`btn btn-sm ${f.isFeatured ? 'btn-warning' : 'btn-secondary'}`}
                              onClick={() => action(() => api.patch(`/admin/feedbacks/${f.id}/toggle-featured`))}
                            >
                              {f.isFeatured ? 'Yes' : 'No'}
                            </button>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => window.confirm('Are you sure?') && action(() => api.delete(`/admin/feedbacks/${f.id}`))}
                              aria-label="Delete"
                            >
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
