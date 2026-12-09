import { useState } from 'react';
import api, { errorMessage } from '../../lib/api';
import ShopLayout from '../../components/shop/ShopLayout';
import PageBanner from '../../components/shop/PageBanner';

const FAQ = [
  {
    q: 'What are your delivery times?',
    a: 'We process and ship all orders within 24-48 hours. Standard delivery typically takes 3-5 business days across Pakistan.',
  },
  {
    q: 'Do you offer Cash on Delivery?',
    a: 'Yes! We offer convenient Cash on Delivery (COD) services for all our bags and wallets across Pakistan so you can pay when your item arrives.',
  },
  {
    q: 'What is your return policy?',
    a: 'We offer a hassle-free 7-day return policy. If you are not completely satisfied with your purchase, you can return or exchange the item, provided it is unused and in its original packaging.',
  },
];
const SOCIAL = ['pinterest', 'linkedin', 'instagram', 'reddit-alien', 'twitter'];
const EMPTY = { name: '', email: '', subject: '', message: '' };

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState(null);
  const [sending, setSending] = useState(false);
  const [openFaq, setOpenFaq] = useState(2); // the template opens the last question

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    setStatus(null);
    try {
      const res = await api.post('/shop/contact', form);
      setStatus({ type: 'success', message: res.data.message });
      setForm(EMPTY);
    } catch (err) {
      setStatus({ type: 'danger', message: errorMessage(err) });
    } finally {
      setSending(false);
    }
  };

  return (
    <ShopLayout page="contact" title="BN Traders - Contact">
      <PageBanner title="Contact" crumbs={[{ label: 'Home', to: '/' }, { label: 'Contact' }]} />

      <div className="contact">
        <div className="container">
          <div className="row">
            <div className="col">
              <div className="review_form_container">
                <div className="review_form_title">get in touch</div>
                <div className="review_form_content">
                  {status && <div className={`alert alert-${status.type} mt-4`}>{status.message}</div>}
                  <form onSubmit={submit} id="review_form" className="review_form">
                    <div className="d-flex flex-md-row flex-column align-items-start justify-content-between">
                      <input type="text" className="review_form_input" placeholder="Name" required value={form.name} onChange={set('name')} />
                      <input type="email" className="review_form_input" placeholder="E-mail" required value={form.email} onChange={set('email')} />
                      <input type="text" className="review_form_input" placeholder="Subject" value={form.subject} onChange={set('subject')} />
                    </div>
                    <textarea className="review_form_text" placeholder="Message" required value={form.message} onChange={set('message')} />
                    <button type="submit" className="review_form_button" disabled={sending}>
                      {sending ? 'sending...' : 'send message'}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="contact_text">
        <div className="container">
          <div className="row">
            <div className="col-lg-5">
              <div className="contact_info">
                <div className="contact_title">contact info</div>
                <div className="contact_info_content">
                  <ul>
                    <li>
                      <div className="contact_info_icon">
                        <img src="/frontend/images/contact_info_1.png" alt="" />
                      </div>
                      <div className="contact_info_text">Regal City, Shop No. 15 16, A-Block, Sheikhupura</div>
                    </li>
                    <li>
                      <div className="contact_info_icon">
                        <img src="/frontend/images/contact_info_2.png" alt="" />
                      </div>
                      <div className="contact_info_text">sales@bn-traders.store</div>
                    </li>
                    <li>
                      <div className="contact_info_icon">
                        <img src="/frontend/images/contact_info_3.png" alt="" />
                      </div>
                      <div className="contact_info_text">03019596403</div>
                    </li>
                  </ul>
                </div>
                <div className="contact_info_social">
                  <ul>
                    {SOCIAL.map((s) => (
                      <li key={s}>
                        <a href="#" aria-label={s} onClick={(e) => e.preventDefault()}>
                          <i className={`fa fa-${s}`} aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="faq">
                <div className="contact_title">faq</div>
                <div className="faq_content">
                  <div className="accordions">
                    {FAQ.map((item, i) => (
                      <div className="accordion_container" key={item.q}>
                        <div
                          className={`accordion d-flex flex-row align-items-center${openFaq === i ? ' active' : ''}`}
                          onClick={() => setOpenFaq(openFaq === i ? null : i)}
                          role="button"
                          aria-expanded={openFaq === i}
                        >
                          <div>{item.q}</div>
                        </div>
                        <div className="accordion_panel" style={{ maxHeight: openFaq === i ? 300 : 0 }}>
                          <p>{item.a}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ShopLayout>
  );
}
