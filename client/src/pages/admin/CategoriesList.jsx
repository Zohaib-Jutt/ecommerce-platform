import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import { uploadUrl } from '../../lib/format';
import useNotify from '../../lib/useNotify';
import { DataTable, PageHeader, Spinner } from '../../components/admin/ui';

export default function CategoriesList() {
  const [rows, setRows] = useState(null);
  const notify = useNotify();

  const load = useCallback(() => {
    api
      .get('/admin/categories')
      .then((res) => setRows(res.data))
      .catch((err) => notify.error(err));
  }, [notify]);

  useEffect(load, [load]);

  const remove = async (cat) => {
    if (!window.confirm(`Delete "${cat.name}"? Its subcategories and their products will be deleted too.`)) return;
    try {
      const res = await api.delete(`/admin/categories/${cat.id}`);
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
      render: (c) => (c.image ? <img src={uploadUrl(c.image)} width="50" height="50" style={{ objectFit: 'cover', borderRadius: 4 }} alt="" /> : 'No Image'),
    },
    { key: 'name', label: 'Name' },
    { key: 'slug', label: 'Slug' },
    { key: 'subcategoryCount', label: 'Subcategories' },
    {
      key: 'actions',
      label: 'Actions',
      sortable: false,
      searchValue: () => '',
      render: (c) => (
        <>
          <Link to={`/admin/categories/${c.id}/edit`} className="btn btn-sm btn-warning me-1">
            Edit
          </Link>
          <button type="button" className="btn btn-sm btn-danger" onClick={() => remove(c)}>
            Delete
          </button>
        </>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Categories"
        crumbs={[{ label: 'Categories' }]}
        actions={
          <Link to="/admin/categories/create" className="btn btn-primary">
            <i className="fa fa-plus me-1" /> Add Category
          </Link>
        }
      />
      <div className="card">
        <div className="card-body">{rows ? <DataTable columns={columns} rows={rows} /> : <Spinner />}</div>
      </div>
    </>
  );
}
