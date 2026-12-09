import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { errorMessage, fieldErrors } from '../../lib/api';
import { money } from '../../lib/format';
import { useCart } from '../../context/CartContext';
import useCartQuote from '../../lib/useCartQuote';
import ShopLayout from '../../components/shop/ShopLayout';
import PageBanner from '../../components/shop/PageBanner';

const BILLING_FIELDS = ['firstName', 'lastName', 'email', 'address', 'town', 'zipCode', 'phone'];
const SHIPPING_FIELDS = ['shippingFirstName', 'shippingLastName', 'shippingAddress', 'shippingTown', 'shippingZipCode', 'shippingPhone'];

const EMPTY = {
  firstName: '', lastName: '', email: '', address: '', town: '', zipCode: '', phone: '', comment: '',
  isShippingDifferent: false,
  shippingFirstName: '', shippingLastName: '', shippingAddress: '', shippingTown: '', shippingZipCode: '', shippingPhone: '',
};

export default function Checkout() {
  const cart = useCart();
  const { quote } = useCartQuote();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [placing, setPlacing] = useState(false);

  const set = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field] && String(value).trim()) setErrors((er) => ({ ...er, [field]: undefined }));
  };

  // Same client-side check as the original page: highlight empty required fields
  const validate = () => {
    const required = form.isShippingDifferent ? [...BILLING_FIELDS, ...SHIPPING_FIELDS] : BILLING_FIELDS;
    const next = {};
    required.forEach((f) => {
      if (!String(form[f]).trim()) next[f] = 'Please fill this field';
    });
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) document.querySelector(`[name="${first}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return !first;
  };

  const submit = async (e) => {
    e.preventDefault();
    setServerError(null);
    if (!validate()) return;
    setPlacing(true);
    try {
      const res = await api.post('/shop/orders', { ...form, paymentMethod: 'cod', items: cart.toRequest() });
      cart.clear();
      navigate('/checkout/success', { replace: true, state: { orderNumber: res.data.orderNumber } });
    } catch (err) {
      setErrors(fieldErrors(err));
      setServerError(errorMessage(err));
      window.scrollTo({ top: 300, behavior: 'smooth' });
    } finally {
      setPlacing(false);
    }
  };

  const input = (name, placeholder, half = false, type = 'text') => (
    <div className={half ? 'w-100' : undefined} style={half ? { width: '100%' } : undefined}>
      <input
        type={type}
        name={name}
        className={`checkout_input${half ? ' checkout_input_50' : ''}`}
        placeholder={placeholder}
        value={form[name]}
        onChange={set(name)}
        style={errors[name] ? { borderColor: 'red', marginBottom: 0, width: half ? '100%' : undefined } : half ? { width: '100%' } : undefined}
        aria-invalid={Boolean(errors[name])}
      />
      {errors[name] && (
        <small className="validation-error text-danger" style={{ display: 'block', marginTop: 5, marginBottom: 15 }}>
          {errors[name]}
        </small>
      )}
    </div>
  );

  const empty = !cart.items.length;
  const lines = quote?.items || [];

  return (
    <ShopLayout page="checkout" title="BN Traders - Checkout">
      <style>{'.bn-half-row > div { width: calc(50% - 15px) !important; } @media (max-width: 991px) { .bn-half-row > div { width: 100% !important; } }'}</style>
      <PageBanner
        title="Checkout"
        crumbs={[
          { label: 'Home', to: '/' },
          { label: 'Shopping Cart', to: '/cart' },
          { label: 'Checkout' },
        ]}
      />

      <div className="checkout">
        <div className="container">
          <form onSubmit={submit} id="checkout_form" noValidate>
            <div className="row">
              {/* Billing */}
              <div className="col-lg-6">
                <div className="billing">
                  <div className="checkout_title">billing details</div>
                  {serverError && (
                    <div className="alert alert-danger" style={{ marginTop: 20 }}>
                      {serverError}
                    </div>
                  )}
                  <div className="checkout_form_container">
                    <div className="d-flex flex-lg-row flex-column align-items-start justify-content-between bn-half-row">
                      {input('firstName', 'First Name', true)}
                      {input('lastName', 'Last Name', true)}
                    </div>
                    {input('email', 'E-mail', false, 'email')}
                    <select name="country" className="country_select checkout_input" defaultValue="Pakistan">
                      <option value="Pakistan">Pakistan</option>
                    </select>
                    {input('address', 'Address')}
                    {input('town', 'Town / City')}
                    <div className="d-flex flex-lg-row flex-column align-items-start justify-content-between bn-half-row">
                      {input('zipCode', 'Zipcode', true)}
                      {input('phone', 'Phone No', true, 'tel')}
                    </div>
                    <textarea
                      name="comment"
                      className="checkout_comment"
                      placeholder="Leave a comment about your order"
                      value={form.comment}
                      onChange={set('comment')}
                    />
                    <div className="billing_options">
                      <div className="billing_shipping">
                        <input
                          type="checkbox"
                          id="checkbox_shipping"
                          name="isShippingDifferent"
                          className="regular_checkbox checkbox_shipping"
                          checked={form.isShippingDifferent}
                          onChange={set('isShippingDifferent')}
                        />
                        <label htmlFor="checkbox_shipping">
                          <img src="/frontend/images/checked.png" alt="" />
                        </label>
                        <span>Ship to a different address</span>
                      </div>
                    </div>

                    {form.isShippingDifferent && (
                      <div id="shipping_details_block" style={{ marginTop: 30 }}>
                        <div className="checkout_title">shipping details</div>
                        <div className="d-flex flex-lg-row flex-column align-items-start justify-content-between mt-4 bn-half-row">
                          {input('shippingFirstName', 'First Name', true)}
                          {input('shippingLastName', 'Last Name', true)}
                        </div>
                        {input('shippingAddress', 'Address')}
                        {input('shippingTown', 'Town / City')}
                        <div className="d-flex flex-lg-row flex-column align-items-start justify-content-between bn-half-row">
                          {input('shippingZipCode', 'Zipcode', true)}
                          {input('shippingPhone', 'Phone No', true, 'tel')}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Order summary */}
              <div className="col-lg-6">
                <div className="cart_details">
                  <div className="checkout_title">cart total</div>
                  <div className="cart_total">
                    <ul>
                      <li className="d-flex flex-row align-items-center justify-content-start">
                        <div className="cart_total_title">Product</div>
                        <div className="cart_total_price ml-auto">Total</div>
                      </li>
                      {lines.map((item) => (
                        <li key={item.key} className="d-flex flex-row align-items-center justify-content-start">
                          <div className="cart_total_title">
                            {item.name} x{item.quantity} {item.size && <small>({item.size})</small>}{' '}
                            {item.color && <small>({item.color})</small>}
                            {item.isOnSale && (
                              <>
                                <br />
                                <small style={{ color: '#ff4d4d', fontWeight: 'bold' }}>-{item.salePercentage}% OFF</small>{' '}
                                <small>
                                  <del style={{ color: '#999' }}>{money(item.originalPrice)}</del>
                                </small>
                              </>
                            )}
                          </div>
                          <div className="cart_total_price ml-auto">{money(item.lineTotal)}</div>
                        </li>
                      ))}
                      <li className="d-flex flex-row align-items-center justify-content-start">
                        <div className="cart_total_title">Subtotal</div>
                        <div className="cart_total_price ml-auto">{money(quote?.subtotal)}</div>
                      </li>
                      <li className="d-flex flex-row align-items-center justify-content-start">
                        <div className="cart_total_title">Shipping</div>
                        <div className="cart_total_price ml-auto">{money(empty ? 0 : quote?.shipping)}</div>
                      </li>
                      <li className="d-flex flex-row align-items-start justify-content-start total_row">
                        <div className="cart_total_title">Total</div>
                        <div className="cart_total_price ml-auto">{money(quote?.total)}</div>
                      </li>
                    </ul>
                  </div>
                  <div className="payment_options">
                    <div>
                      <input type="radio" id="radio_payment_1" name="paymentMethod" value="cod" className="regular_radio" defaultChecked />
                      <label htmlFor="radio_payment_1">Cash on Delivery</label>
                    </div>
                    <button
                      type="submit"
                      className="cart_total_button"
                      disabled={empty || placing || !quote}
                      style={empty ? { background: '#999' } : undefined}
                    >
                      {placing ? 'placing order...' : 'place order'}
                    </button>
                    {empty && <p style={{ marginTop: 15, color: '#999' }}>Your cart is empty. Add some products first.</p>}
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </ShopLayout>
  );
}
