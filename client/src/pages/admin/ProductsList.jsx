import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import { money, uploadUrl } from '../../lib/format';
import useNotify from '../../lib/useNotify';
import { DataTable, PageHeader, Spinner } from '../../components/admin/ui';

export default function ProductsList() {
  const [rows, setRows] = useState(null);
  const notify = useNotify();

  const load = useCallback(() => {
    api
      .get('/admin/products')
      .then((res) => setRows(res.data))
      .catch((err) => notify.error(err));
  }, [notify]);

  useEffect(load, [load]);

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    try {
      const res = await api.delete(`/admin/products/${p.id}`);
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
      render: (p) => {
        const img = p.images.find((i) => i.isPrimary) || p.images[0];
        return img ? <img src={uploadUrl(img.path)} width="50" height="50" style={{ objectFit: 'cover', borderRadius: 4 }} alt="" /> : 'No Image';
      },
    },
    { key: 'name', label: 'Name' },
    {
      key: 'subcategory',
      label: 'Subcategory',
      sortValue: (p) => p.subcategory?.name || '',
      searchValue: (p) => `${p.subcategory?.name || ''} ${p.subcategory?.category?.name || ''}`,
      render: (p) => (p.subcategory ? `${p.subcategory.name} (${p.subcategory.category?.name || '-'})` : 'None'),
    },
    {
      key: 'price',
      label: 'Price',
      render: (p) => (
        <>
          {money(p.salePrice)}
          {p.isOnSale && p.salePercentage && (
            <>
              <br />
              <small className="text-muted">
                <del>{money(p.price)}</del> -{p.salePercentage}%
              </small>
            </>
          )}
        </>
      ),
    },
    {
      key: 'flags',
      label: 'Status',
      sortable: false,
      searchValue: (p) => `${p.inStock ? 'in stock' : 'out of stock'} ${p.isFeatured ? 'featured' : ''}`,
      render: (p) => (
        <>
          <span className={`badge ${p.inStock ? 'badge-success' : 'badge-danger'} me-1`}>{p.inStock ? 'In stock' : 'Out of stock'}</span>
          {p.isFeatured && <span className="badge badge-warning">Featured</span>}
        </>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      sortable: false,
      searchValue: () => '',
      render: (p) => (
        <div className="d-flex gap-1 flex-wrap">
          <a href={`/product/${p.slug}`} target="_blank" rel="noreferrer" className="btn btn-sm btn-info" title="View in store">
            <i className="fa fa-eye" />
          </a>
          <Link to={`/admin/products/${p.id}/edit`} className="btn btn-sm btn-warning">
            Edit
          </Link>
          <button type="button" className="btn btn-sm btn-danger" onClick={() => remove(p)}>
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Products"
        crumbs={[{ label: 'Products' }]}
        actions={
          <Link to="/admin/products/create" className="btn btn-primary">
            <i className="fa fa-plus me-1" /> Add Product
          </Link>
        }
      />
      <div className="card">
        <div className="card-body">
          {rows ? <DataTable columns={columns} rows={rows} defaultSort={{ key: 'name', dir: 'asc' }} /> : <Spinner />}
        </div>
      </div>
    </>
  );
}
