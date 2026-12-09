import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import { uploadUrl } from '../../lib/format';
import useNotify from '../../lib/useNotify';
import { DataTable, PageHeader, Spinner } from '../../components/admin/ui';

export default function SubcategoriesList() {
  const [rows, setRows] = useState(null);
  const notify = useNotify();

  const load = useCallback(() => {
    api
      .get('/admin/subcategories')
      .then((res) => setRows(res.data))
      .catch((err) => notify.error(err));
  }, [notify]);

  useEffect(load, [load]);

  const remove = async (sub) => {
    if (!window.confirm(`Delete "${sub.name}"? Its products will be deleted too.`)) return;
    try {
      const res = await api.delete(`/admin/subcategories/${sub.id}`);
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
      render: (s) => (s.image ? <img src={uploadUrl(s.image)} width="50" height="50" style={{ objectFit: 'cover', borderRadius: 4 }} alt="" /> : 'No Image'),
    },
    { key: 'name', label: 'Name' },
    { key: 'category', label: 'Category', sortValue: (s) => s.category?.name || '', searchValue: (s) => s.category?.name || '', render: (s) => s.category?.name || 'None' },
    {
      key: 'actions',
      label: 'Actions',
      sortable: false,
      searchValue: () => '',
      render: (s) => (
        <>
          <Link to={`/admin/subcategories/${s.id}/edit`} className="btn btn-sm btn-warning me-1">
            Edit
          </Link>
          <button type="button" className="btn btn-sm btn-danger" onClick={() => remove(s)}>
            Delete
          </button>
        </>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Subcategories"
        crumbs={[{ label: 'Subcategories' }]}
        actions={
          <Link to="/admin/subcategories/create" className="btn btn-primary">
            <i className="fa fa-plus me-1" /> Add Subcategory
          </Link>
        }
      />
      <div className="card">
        <div className="card-body">{rows ? <DataTable columns={columns} rows={rows} /> : <Spinner />}</div>
      </div>
    </>
  );
}
