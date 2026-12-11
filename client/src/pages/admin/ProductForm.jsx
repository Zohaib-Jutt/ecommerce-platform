import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import api, { fieldErrors } from '../../lib/api';
import { uploadUrl } from '../../lib/format';
import useNotify from '../../lib/useNotify';
import { FieldError, PageHeader, Spinner } from '../../components/admin/ui';

const QUILL_MODULES = {
  toolbar: [
    [{ header: [2, 3, false] }],
    ['bold', 'italic', 'underline'],
    [{ list: 'ordered' }, { list: 'bullet' }],
    [{ align: [] }],
    ['link'],
    ['clean'],
  ],
};

const EMPTY = {
  subcategory: '',
  name: '',
  price: '',
  description: '',
  isOnSale: false,
  salePercentage: '',
  isFeatured: false,
  inStock: true,
  hasSizes: false,
  hasColors: false,
};

let rowId = 0;
const newSize = (s = {}) => ({ rid: ++rowId, size: s.size || '', details: s.details || '' });
const newColor = (c = {}) => ({ rid: ++rowId, name: c.name || '', colorCode: c.colorCode || '#000000' });

export default function ProductForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const notify = useNotify();

  const [subcategories, setSubcategories] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [sizes, setSizes] = useState([newSize()]);
  const [colors, setColors] = useState([newColor()]);
  const [existingImages, setExistingImages] = useState([]);
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(!editing);

  useEffect(() => {
    const requests = [api.get('/admin/subcategories')];
    if (editing) requests.push(api.get(`/admin/products/${id}`));
    Promise.all(requests)
      .then(([subs, prod]) => {
        setSubcategories(subs.data);
        if (prod) {
          const p = prod.data;
          setForm({
            subcategory: p.subcategory,
            name: p.name,
            price: String(p.price),
            description: p.description || '',
            isOnSale: p.isOnSale,
            salePercentage: p.salePercentage ? String(p.salePercentage) : '',
            isFeatured: p.isFeatured,
            inStock: p.inStock,
            hasSizes: p.hasSizes,
            hasColors: p.hasColors,
          });
          setSizes(p.sizes.length ? p.sizes.map(newSize) : [newSize()]);
          setColors(p.colors.length ? p.colors.map(newColor) : [newColor()]);
          setExistingImages(p.images);
          setLoaded(true);
        } else if (subs.data.length) {
          setForm((f) => ({ ...f, subcategory: subs.data[0].id }));
        }
      })
      .catch((err) => {
        notify.error(err);
        navigate('/admin/products');
      });
  }, [editing, id, navigate, notify]);

  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);

  const set = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [field]: value }));
  };

  const updateRow = (setter, rid, field, value) => setter((rows) => rows.map((r) => (r.rid === rid ? { ...r, [field]: value } : r)));
  const removeRow = (setter, rid) => setter((rows) => (rows.length > 1 ? rows.filter((r) => r.rid !== rid) : rows));

  const removeExistingImage = async (img) => {
    if (!window.confirm('Remove this image?')) return;
    try {
      const res = await api.delete(`/admin/products/${id}/images/${img.id}`);
      setExistingImages(res.data.product.images);
      notify.success(res.data.message);
    } catch (err) {
      notify.error(err);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!editing && files.length === 0) {
      setErrors({ images: 'Please upload at least one image.' });
      notify.error('Please upload at least one image.');
      return;
    }
    setSaving(true);
    setErrors({});
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, typeof v === 'boolean' ? String(v) : v));
    if (!form.isOnSale) fd.set('salePercentage', '');
    // Normal spaces (so text wraps) and an empty editor saved as an empty description
    const description = form.description.replace(/&nbsp;/g, ' ');
    fd.set('description', description.replace(/<[^>]*>/g, '').trim() || /<img/i.test(description) ? description : '');
    fd.append('sizes', JSON.stringify(sizes.map(({ size, details }) => ({ size, details }))));
    fd.append('colors', JSON.stringify(colors.map(({ name, colorCode }) => ({ name, colorCode }))));
    files.forEach((f) => fd.append('images', f));
    try {
      const res = editing ? await api.put(`/admin/products/${id}`, fd) : await api.post('/admin/products', fd);
      notify.success(res.data.message);
      navigate('/admin/products');
    } catch (err) {
      setErrors(fieldErrors(err));
      notify.error(err);
    } finally {
      setSaving(false);
    }
  };

  const ready = subcategories && loaded;

  return (
    <>
      <PageHeader
        title={editing ? 'Edit Product' : 'Add Product'}
        crumbs={[{ label: 'Products', to: '/admin/products' }, { label: editing ? 'Edit' : 'Add' }]}
      />
      <div className="card">
        <div className="card-header">
          <div className="card-title">{editing ? `Edit: ${form.name}` : 'Product Details'}</div>
        </div>
        <div className="card-body">
          {!ready ? (
            <Spinner />
          ) : subcategories.length === 0 ? (
            <div className="alert alert-warning">
              Please <Link to="/admin/subcategories/create">create a subcategory</Link> first.
            </div>
          ) : (
            <form onSubmit={submit}>
              <div className="row">
                <div className="col-md-6">
                  <div className="form-group">
                    <label htmlFor="subcategory">Subcategory</label>
                    <select
                      id="subcategory"
                      className={`form-select${errors.subcategory ? ' is-invalid' : ''}`}
                      value={form.subcategory}
                      onChange={set('subcategory')}
                      required
                    >
                      {subcategories.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.category?.name})
                        </option>
                      ))}
                    </select>
                    <FieldError error={errors.subcategory} />
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="form-group">
                    <label htmlFor="name">Name</label>
                    <input id="name" type="text" className={`form-control${errors.name ? ' is-invalid' : ''}`} value={form.name} onChange={set('name')} required />
                    <FieldError error={errors.name} />
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="form-group">
                    <label htmlFor="price">Price (PKR)</label>
                    <input
                      id="price"
                      type="number"
                      step="0.01"
                      min="0"
                      className={`form-control${errors.price ? ' is-invalid' : ''}`}
                      value={form.price}
                      onChange={set('price')}
                      required
                    />
                    <FieldError error={errors.price} />
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="form-group">
                    <label htmlFor="images">{editing ? 'Add More Images' : 'Images (multiple allowed, first is primary)'}</label>
                    <input
                      id="images"
                      type="file"
                      className={`form-control${errors.images ? ' is-invalid' : ''}`}
                      accept="image/*"
                      multiple
                      onChange={(e) => setFiles(Array.from(e.target.files))}
                    />
                    <small className="form-text text-muted">Max 2 MB per image.</small>
                    <FieldError error={errors.images} />
                  </div>
                </div>
              </div>

              {(existingImages.length > 0 || previews.length > 0) && (
                <div className="form-group">
                  <label>Images</label>
                  <div className="d-flex flex-wrap gap-3">
                    {existingImages.map((img) => (
                      <div key={img.id} className="text-center">
                        <img src={uploadUrl(img.path)} alt="" style={{ width: 100, height: 100, objectFit: 'cover', borderRadius: 4 }} />
                        <div className="mt-1">
                          {img.isPrimary && <span className="badge badge-primary me-1">Primary</span>}
                          <button type="button" className="btn btn-sm btn-danger" onClick={() => removeExistingImage(img)} title="Remove image">
                            <i className="fas fa-trash" />
                          </button>
                        </div>
                      </div>
                    ))}
                    {previews.map((src, i) => (
                      <div key={src} className="text-center">
                        <img src={src} alt="" style={{ width: 100, height: 100, objectFit: 'cover', borderRadius: 4, opacity: 0.85 }} />
                        <div className="mt-1">
                          <span className="badge badge-info">{!editing && i === 0 ? 'New (primary)' : 'New'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="row">
                <div className="col-md-4">
                  <div className="form-check">
                    <input type="checkbox" className="form-check-input" id="onSale" checked={form.isOnSale} onChange={set('isOnSale')} />
                    <label className="form-check-label" htmlFor="onSale">
                      On Sale
                    </label>
                  </div>
                  {form.isOnSale && (
                    <div className="form-group">
                      <label htmlFor="salePercentage">Sale Percentage (%)</label>
                      <input
                        id="salePercentage"
                        type="number"
                        min="1"
                        max="99"
                        className={`form-control${errors.salePercentage ? ' is-invalid' : ''}`}
                        value={form.salePercentage}
                        onChange={set('salePercentage')}
                        required
                      />
                      <FieldError error={errors.salePercentage} />
                    </div>
                  )}
                </div>
                <div className="col-md-4">
                  <div className="form-check">
                    <input type="checkbox" className="form-check-input" id="isFeatured" checked={form.isFeatured} onChange={set('isFeatured')} />
                    <label className="form-check-label" htmlFor="isFeatured">
                      Featured Product
                    </label>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="form-check">
                    <input type="checkbox" className="form-check-input" id="inStock" checked={form.inStock} onChange={set('inStock')} />
                    <label className="form-check-label" htmlFor="inStock">
                      In Stock
                    </label>
                  </div>
                </div>
              </div>

              {/* Sizes */}
              <div className="form-check mt-3">
                <input type="checkbox" className="form-check-input" id="hasSizes" checked={form.hasSizes} onChange={set('hasSizes')} />
                <label className="form-check-label" htmlFor="hasSizes">
                  Product has sizes
                </label>
              </div>
              {form.hasSizes && (
                <div className="form-group">
                  <label>Sizes</label>
                  <table className="table table-bordered">
                    <thead>
                      <tr>
                        <th>Size (e.g. S, M, L)</th>
                        <th>Details (Optional)</th>
                        <th style={{ width: 80 }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sizes.map((s) => (
                        <tr key={s.rid}>
                          <td>
                            <input type="text" className="form-control" placeholder="Size Name" value={s.size} onChange={(e) => updateRow(setSizes, s.rid, 'size', e.target.value)} />
                          </td>
                          <td>
                            <input type="text" className="form-control" placeholder="Size Details" value={s.details} onChange={(e) => updateRow(setSizes, s.rid, 'details', e.target.value)} />
                          </td>
                          <td>
                            <button type="button" className="btn btn-danger btn-sm" onClick={() => removeRow(setSizes, s.rid)} aria-label="Remove size">
                              <i className="fas fa-trash" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => setSizes((r) => [...r, newSize()])}>
                    Add Size
                  </button>
                </div>
              )}

              {/* Colors */}
              <div className="form-check mt-3">
                <input type="checkbox" className="form-check-input" id="hasColors" checked={form.hasColors} onChange={set('hasColors')} />
                <label className="form-check-label" htmlFor="hasColors">
                  Product has colors
                </label>
              </div>
              {form.hasColors && (
                <div className="form-group">
                  <label>Colors</label>
                  <table className="table table-bordered">
                    <thead>
                      <tr>
                        <th>Color Name (e.g. Red, Blue)</th>
                        <th>Color Picker</th>
                        <th style={{ width: 80 }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {colors.map((c) => (
                        <tr key={c.rid}>
                          <td>
                            <input type="text" className="form-control" placeholder="Color Name" value={c.name} onChange={(e) => updateRow(setColors, c.rid, 'name', e.target.value)} />
                          </td>
                          <td>
                            <input
                              type="color"
                              value={c.colorCode}
                              onChange={(e) => updateRow(setColors, c.rid, 'colorCode', e.target.value)}
                              style={{ width: 50, height: 38, padding: 0, border: '1px solid #ced4da', borderRadius: 4, cursor: 'pointer', background: 'none' }}
                            />
                          </td>
                          <td>
                            <button type="button" className="btn btn-danger btn-sm" onClick={() => removeRow(setColors, c.rid)} aria-label="Remove color">
                              <i className="fas fa-trash" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => setColors((r) => [...r, newColor()])}>
                    Add Color
                  </button>
                </div>
              )}

              <div className="form-group mt-3">
                <label>Description</label>
                <ReactQuill theme="snow" useSemanticHTML={false} value={form.description} onChange={(v) => setForm((f) => ({ ...f, description: v }))} modules={QUILL_MODULES} />
                <FieldError error={errors.description} />
              </div>

              <div className="card-action">
                <button type="submit" className="btn btn-success mt-3" disabled={saving}>
                  {saving ? 'Saving...' : editing ? 'Update Product' : 'Save'}
                </button>
                <Link to="/admin/products" className="btn btn-danger mt-3 ms-2">
                  Cancel
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
