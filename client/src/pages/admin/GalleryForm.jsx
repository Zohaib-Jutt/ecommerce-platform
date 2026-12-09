import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../../lib/api';
import useNotify from '../../lib/useNotify';
import { PageHeader, Spinner } from '../../components/admin/ui';
import ImageInput from '../../components/admin/ImageInput';

export default function GalleryForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const notify = useNotify();
  const [image, setImage] = useState(null);
  const [current, setCurrent] = useState(null);
  const [isActive, setIsActive] = useState(true);
  const [sortOrder, setSortOrder] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const req = editing ? api.get(`/admin/galleries/${id}`) : api.get('/admin/galleries/next-sort-order');
    req
      .then((res) => {
        if (editing) {
          setCurrent(res.data.imagePath);
          setIsActive(res.data.isActive);
          setSortOrder(String(res.data.sortOrder));
        } else {
          setSortOrder(String(res.data.nextSortOrder));
        }
        setLoaded(true);
      })
      .catch((err) => {
        notify.error(err);
        navigate('/admin/galleries');
      });
  }, [editing, id, navigate, notify]);

  const submit = async (e) => {
    e.preventDefault();
    if (!editing && !image) {
      notify.error('Please choose an image to upload.');
      return;
    }
    setSaving(true);
    const fd = new FormData();
    if (image) fd.append('image', image);
    fd.append('isActive', String(isActive));
    fd.append('sortOrder', sortOrder);
    try {
      const res = editing ? await api.put(`/admin/galleries/${id}`, fd) : await api.post('/admin/galleries', fd);
      notify.success(res.data.message);
      navigate('/admin/galleries');
    } catch (err) {
      notify.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader title={editing ? 'Edit Gallery Image' : 'Upload Gallery Image'} crumbs={[{ label: 'Gallery', to: '/admin/galleries' }, { label: editing ? 'Edit' : 'Upload' }]} />
      <div className="row">
        <div className="col-md-8">
          <div className="card">
            <div className="card-header">
              <div className="card-title">Image Details</div>
            </div>
            <div className="card-body">
              {!loaded ? (
                <Spinner />
              ) : (
                <form onSubmit={submit}>
                  <ImageInput
                    id="image"
                    label={editing ? 'Replace Image (optional)' : 'Image'}
                    current={current}
                    file={image}
                    onChange={setImage}
                    required={!editing}
                    hint="jpg, png, gif, svg or webp, max 2 MB."
                  />
                  <div className="form-group">
                    <label htmlFor="sortOrder">Sort Order</label>
                    <input id="sortOrder" type="number" className="form-control" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
                    <small className="form-text text-muted">Lower numbers are shown first.</small>
                  </div>
                  <div className="form-check">
                    <input type="checkbox" className="form-check-input" id="isActive" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
                    <label className="form-check-label" htmlFor="isActive">
                      Active (show on the home page)
                    </label>
                  </div>
                  <div className="card-action">
                    <button type="submit" className="btn btn-success" disabled={saving}>
                      {saving ? 'Saving...' : editing ? 'Update' : 'Upload'}
                    </button>
                    <Link to="/admin/galleries" className="btn btn-danger ms-2">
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
