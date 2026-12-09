import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import { uploadUrl } from '../../lib/format';
import useNotify from '../../lib/useNotify';
import { DataTable, PageHeader, Spinner } from '../../components/admin/ui';

export default function GalleriesList() {
  const [rows, setRows] = useState(null);
  const notify = useNotify();

  const load = useCallback(() => {
    api
      .get('/admin/galleries')
      .then((res) => setRows(res.data))
      .catch((err) => notify.error(err));
  }, [notify]);

  useEffect(load, [load]);

  const remove = async (g) => {
    if (!window.confirm('Delete this image?')) return;
    try {
      const res = await api.delete(`/admin/galleries/${g.id}`);
      notify.success(res.data.message);
      load();
    } catch (err) {
      notify.error(err);
    }
  };

  const columns = [
    {
      key: 'image',
      label: 'Image',
      sortable: false,
      searchValue: () => '',
      render: (g) => <img src={uploadUrl(g.imagePath)} width="80" height="80" style={{ objectFit: 'cover', borderRadius: 4 }} alt="Gallery" />,
    },
    {
      key: 'isActive',
      label: 'Active',
      sortValue: (g) => (g.isActive ? 1 : 0),
      searchValue: (g) => (g.isActive ? 'active' : 'inactive'),
      render: (g) => <span className={`badge ${g.isActive ? 'badge-success' : 'badge-danger'}`}>{g.isActive ? 'Active' : 'Inactive'}</span>,
    },
    { key: 'sortOrder', label: 'Sort Order' },
    {
      key: 'actions',
      label: 'Actions',
      sortable: false,
      searchValue: () => '',
      render: (g) => (
        <>
          <Link to={`/admin/galleries/${g.id}/edit`} className="btn btn-sm btn-warning me-1">
            Edit
          </Link>
          <button type="button" className="btn btn-sm btn-danger" onClick={() => remove(g)}>
            Delete
          </button>
        </>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Gallery"
        crumbs={[{ label: 'Gallery' }]}
        actions={
          <Link to="/admin/galleries/create" className="btn btn-primary">
            <i className="fa fa-upload me-1" /> Upload Image
          </Link>
        }
      />
      <div className="card">
        <div className="card-body">
          <p className="text-muted">These images appear in the sliding gallery on the home page. When none are active, the template&apos;s sample images are shown.</p>
          {rows ? <DataTable columns={columns} rows={rows} defaultSort={{ key: 'sortOrder', dir: 'asc' }} /> : <Spinner />}
        </div>
      </div>
    </>
  );
}
