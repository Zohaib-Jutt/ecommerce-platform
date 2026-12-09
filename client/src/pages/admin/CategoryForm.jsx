import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { fieldErrors } from '../../lib/api';
import useNotify from '../../lib/useNotify';
import { FieldError, PageHeader, Spinner } from '../../components/admin/ui';
import ImageInput from '../../components/admin/ImageInput';

export default function CategoryForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const notify = useNotify();
  const [name, setName] = useState('');
  const [image, setImage] = useState(null);
  const [current, setCurrent] = useState(null);
  const [loaded, setLoaded] = useState(!editing);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!editing) return;
    api
      .get(`/admin/categories/${id}`)
      .then((res) => {
        setName(res.data.name);
        setCurrent(res.data.image);
        setLoaded(true);
      })
      .catch((err) => {
        notify.error(err);
        navigate('/admin/categories');
      });
  }, [editing, id, navigate, notify]);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    const fd = new FormData();
    fd.append('name', name);
    if (image) fd.append('image', image);
    try {
      const res = editing ? await api.put(`/admin/categories/${id}`, fd) : await api.post('/admin/categories', fd);
      notify.success(res.data.message);
      navigate('/admin/categories');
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
        title={editing ? 'Edit Category' : 'Add Category'}
        crumbs={[{ label: 'Categories', to: '/admin/categories' }, { label: editing ? 'Edit' : 'Add' }]}
      />
      <div className="row">
        <div className="col-md-8">
          <div className="card">
            <div className="card-header">
              <div className="card-title">{editing ? 'Edit Category' : 'Category Details'}</div>
            </div>
            <div className="card-body">
              {!loaded ? (
                <Spinner />
              ) : (
                <form onSubmit={submit}>
                  <div className="form-group">
                    <label htmlFor="name">Name</label>
                    <input
                      id="name"
                      type="text"
                      className={`form-control${errors.name ? ' is-invalid' : ''}`}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                    <FieldError error={errors.name} />
                  </div>
                  <ImageInput id="image" label="Image (optional, max 2 MB)" current={current} file={image} onChange={setImage} />
                  <div className="card-action">
                    <button type="submit" className="btn btn-success" disabled={saving}>
                      {saving ? 'Saving...' : editing ? 'Update' : 'Save'}
                    </button>
                    <Link to="/admin/categories" className="btn btn-danger ms-2">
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
