import { useEffect, useState } from 'react';
import api from '../../lib/api';
import useNotify from '../../lib/useNotify';
import { PageHeader, Spinner } from '../../components/admin/ui';
import ImageInput from '../../components/admin/ImageInput';

const EMPTY_SLIDE = { subtitle: '', title: '', image: null };
const EMPTY_PROMO = { priceText: '', title: '', text: '', btnText: 'Shop Now', btnLink: '/categories', image: null };

const fill = (list, count, empty) => Array.from({ length: count }, (_, i) => ({ ...empty, ...(list[i] || {}) }));

export default function ContentSettings() {
  const notify = useNotify();
  const [slides, setSlides] = useState(null);
  const [promos, setPromos] = useState(null);
  const [banners, setBanners] = useState({ pageBanner: null, newsletterBanner: null });
  const [files, setFiles] = useState({});
  const [saving, setSaving] = useState(false);
  const [formKey, setFormKey] = useState(0); // remounts file inputs after saving

  const load = () =>
    api.get('/admin/content-settings').then((res) => {
      setSlides(fill(res.data.homeSlider, 3, EMPTY_SLIDE));
      setPromos(fill(res.data.homePromo, 2, EMPTY_PROMO));
      setBanners({ pageBanner: res.data.pageBanner, newsletterBanner: res.data.newsletterBanner });
    });

  useEffect(() => {
    load().catch((err) => notify.error(err));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setFile = (field) => (file) => setFiles((f) => ({ ...f, [field]: file }));
  const editSlide = (i, key, value) => setSlides((list) => list.map((s, j) => (j === i ? { ...s, [key]: value } : s)));
  const editPromo = (i, key, value) => setPromos((list) => list.map((p, j) => (j === i ? { ...p, [key]: value } : p)));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const fd = new FormData();
    fd.append('slider', JSON.stringify(slides.map(({ subtitle, title }) => ({ subtitle, title }))));
    fd.append('promo', JSON.stringify(promos.map(({ priceText, title, text, btnText, btnLink }) => ({ priceText, title, text, btnText, btnLink }))));
    Object.entries(files).forEach(([field, file]) => file && fd.append(field, file));
    try {
      const res = await api.post('/admin/content-settings', fd);
      notify.success(res.data.message);
      setFiles({});
      setFormKey((k) => k + 1);
      await load();
    } catch (err) {
      notify.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (!slides) {
    return (
      <>
        <PageHeader title="Content Settings" crumbs={[{ label: 'Content Settings' }]} />
        <Spinner />
      </>
    );
  }

  return (
    <>
      <PageHeader title="Content Settings" crumbs={[{ label: 'Content Settings' }]} />
      <form key={formKey} onSubmit={submit}>
        <div className="card">
          <div className="card-header">
            <div className="card-title">Home Page Slider</div>
            <p className="card-category mt-1">Slides without an image are hidden. If no slide has an image, the template&apos;s default slides are shown.</p>
          </div>
          <div className="card-body">
            <div className="row">
              {slides.map((s, i) => (
                <div className="col-md-4" key={`slide-${i}`}>
                  <h5 className="fw-bold">Slide {i + 1}</h5>
                  <div className="form-group">
                    <label htmlFor={`slide-${i}-subtitle`}>Subtitle</label>
                    <input id={`slide-${i}-subtitle`} className="form-control" value={s.subtitle} onChange={(e) => editSlide(i, 'subtitle', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label htmlFor={`slide-${i}-title`}>Title</label>
                    <input id={`slide-${i}-title`} className="form-control" value={s.title} onChange={(e) => editSlide(i, 'title', e.target.value)} />
                  </div>
                  <ImageInput id={`slider_${i}_image`} label="Image" current={s.image} file={files[`slider_${i}_image`]} onChange={setFile(`slider_${i}_image`)} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Home Page Promo Boxes</div>
          </div>
          <div className="card-body">
            <div className="row">
              {promos.map((p, i) => (
                <div className="col-md-6" key={`promo-${i}`}>
                  <h5 className="fw-bold">Promo {i + 1}</h5>
                  <div className="form-group">
                    <label htmlFor={`promo-${i}-price`}>Price Text</label>
                    <input id={`promo-${i}-price`} className="form-control" placeholder="e.g. From Rs 2,500" value={p.priceText} onChange={(e) => editPromo(i, 'priceText', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label htmlFor={`promo-${i}-title`}>Title</label>
                    <input id={`promo-${i}-title`} className="form-control" value={p.title} onChange={(e) => editPromo(i, 'title', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label htmlFor={`promo-${i}-text`}>Text</label>
                    <textarea id={`promo-${i}-text`} className="form-control" rows={3} value={p.text} onChange={(e) => editPromo(i, 'text', e.target.value)} />
                  </div>
                  <div className="row">
                    <div className="col-6 form-group">
                      <label htmlFor={`promo-${i}-btnText`}>Button Text</label>
                      <input id={`promo-${i}-btnText`} className="form-control" value={p.btnText} onChange={(e) => editPromo(i, 'btnText', e.target.value)} />
                    </div>
                    <div className="col-6 form-group">
                      <label htmlFor={`promo-${i}-btnLink`}>Button Link</label>
                      <input id={`promo-${i}-btnLink`} className="form-control" value={p.btnLink} onChange={(e) => editPromo(i, 'btnLink', e.target.value)} />
                    </div>
                  </div>
                  <ImageInput id={`promo_${i}_image`} label="Image" current={p.image} file={files[`promo_${i}_image`]} onChange={setFile(`promo_${i}_image`)} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Banners</div>
          </div>
          <div className="card-body">
            <div className="row">
              <div className="col-md-6">
                <ImageInput
                  id="page_banner"
                  label="Page Banner (shop, cart, checkout, contact)"
                  current={banners.pageBanner}
                  file={files.page_banner}
                  onChange={setFile('page_banner')}
                />
              </div>
              <div className="col-md-6">
                <ImageInput
                  id="newsletter_banner"
                  label="Newsletter Banner"
                  current={banners.newsletterBanner}
                  file={files.newsletter_banner}
                  onChange={setFile('newsletter_banner')}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <button type="submit" className="btn btn-success" disabled={saving}>
              {saving ? 'Saving...' : 'Save Content'}
            </button>
          </div>
        </div>
      </form>
    </>
  );
}
