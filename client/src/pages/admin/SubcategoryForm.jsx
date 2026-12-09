import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { fieldErrors } from '../../lib/api';
import useNotify from '../../lib/useNotify';
import { FieldError, PageHeader, Spinner } from '../../components/admin/ui';
import ImageInput from '../../components/admin/ImageInput';

export default function SubcategoryForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const notify = useNotify();
  const [categories, setCategories] = useState(null);
  const [form, setForm] = useState({ name: '', category: '' });
  const [image, setImage] = useState(null);
  const [current, setCurrent] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const requests = [api.get('/admin/categories')];
    if (editing) requests.push(api.get(`/admin/subcategories/${id}`));
    Promise.all(requests)
      .then(([cats, sub]) => {
        setCategories(cats.data);
        if (sub) {
          setForm({ name: sub.data.name, category: sub.data.category });
          setCurrent(sub.data.image);
        } else if (cats.data.length) {
          setForm((f) => ({ ...f, category: cats.data[0].id }));
        }
      })
      .catch((err) => {
        notify.error(err);
        navigate('/admin/subcategories');
      });
  }, [editing, id, navigate, notify]);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    const fd = new FormData();
    fd.append('name', form.name);
    fd.append('category', form.category);
    if (image) fd.append('image', image);
    try {
      const res = editing ? await api.put(`/admin/subcategories/${id}`, fd) : await api.post('/admin/subcategories', fd);
      notify.success(res.data.message);
      navigate('/admin/subcategories');
    } catch (err) {
      setErrors(fieldErrors(err));
      notify.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        title={editing ? 'Edit Subcategory' : 'Add Subcategory'}
        crumbs={[{ label: 'Subcategories', to: '/admin/subcategories' }, { label: editing ? 'Edit' : 'Add' }]}
      />
      <div className="row">
        <div className="col-md-8">
          <div className="card">
            <div className="card-header">
              <div className="card-title">Subcategory Details</div>
            </div>
            <div className="card-body">
              {!categories ? (
                <Spinner />
              ) : categories.length === 0 ? (
                <div className="alert alert-warning">
                  Please <Link to="/admin/categories/create">create a category</Link> first.
                </div>
              ) : (
                <form onSubmit={submit}>
                  <div className="form-group">
                    <label htmlFor="category">Category</label>
                    <select
                      id="category"
                      className={`form-select${errors.category ? ' is-invalid' : ''}`}
                      value={form.category}
                      onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                      required
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <FieldError error={errors.category} />
                  </div>
                  <div className="form-group">
                    <label htmlFor="name">Name</label>
                    <input
                      id="name"
                      type="text"
                      className={`form-control${errors.name ? ' is-invalid' : ''}`}
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      required
                    />
                    <FieldError error={errors.name} />
                  </div>
                  <ImageInput id="image" label="Image (optional, max 2 MB)" current={current} file={image} onChange={setImage} />
                  <div className="card-action">
                    <button type="submit" className="btn btn-success" disabled={saving}>
                      {saving ? 'Saving...' : editing ? 'Update' : 'Save'}
                    </button>
                    <Link to="/admin/subcategories" className="btn btn-danger ms-2">
                      Cancel
                    </Link>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
