import { useState } from 'react';
import api, { errorMessage } from '../../lib/api';
import { uploadUrl } from '../../lib/format';
import { useShopData } from '../../context/ShopDataContext';

export default function Newsletter() {
  const { newsletterBanner } = useShopData();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState(null); // { type, message }
  const [sending, setSending] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    setStatus(null);
    try {
      const res = await api.post('/shop/subscribe', { email });
      setStatus({ type: 'success', message: res.data.message });
      setEmail('');
    } catch (err) {
      setStatus({ type: 'danger', message: errorMessage(err) });
    } finally {
      setSending(false);
    }
  };

  const bg = uploadUrl(newsletterBanner) || '/frontend/images/newsletter.jpg';

  return (
    <div className="newsletter">
      <div className="newsletter_content">
        <div className="newsletter_image" style={{ backgroundImage: `url(${bg})` }} />
        <div className="container">
          <div className="row">
            <div className="col">
              <div className="section_title_container text-center">
                <div className="section_subtitle">only the best</div>
                <div className="section_title">subscribe to our newsletter</div>
              </div>
            </div>
          </div>
          <div className="row newsletter_container">
            <div className="col-lg-10 offset-lg-1">
              {status && (
                <div className={`alert alert-${status.type} text-center`} style={{ marginBottom: 20 }}>
                  {status.message}
                </div>
              )}
              <div className="newsletter_form_container">
                <form onSubmit={submit}>
                  <input
                    type="email"
                    name="email"
                    className="newsletter_input"
                    required
                    placeholder="E-mail here"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-label="Email address"
                  />
                  <button type="submit" className="newsletter_button" disabled={sending}>
                    {sending ? '...' : 'subscribe'}
                  </button>
                </form>
              </div>
              <div className="newsletter_text">
                Stay updated with our latest products, exclusive offers, and trendy collections. Join our community today!
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
