import { Link, useLocation } from 'react-router-dom';
import ShopLayout from '../../components/shop/ShopLayout';
import PageBanner from '../../components/shop/PageBanner';

const SUCCESS_CSS = `
.success_container { text-align: center; padding: 100px 0; }
.success_icon { font-size: 80px; color: #28a745; margin-bottom: 30px; }
.success_title { font-size: 36px; font-weight: 700; color: #1a1a1a; margin-bottom: 20px; }
.success_text { font-size: 18px; color: #767676; margin-bottom: 40px; }
.success_btn { display: inline-block; background: #1a1a1a; color: #FFFFFF; padding: 15px 40px; text-transform: uppercase; font-weight: 700; transition: all 0.3s ease; }
.success_btn:hover { background: #b5aec4; color: #FFFFFF; }
`;

export default function CheckoutSuccess() {
  const { state } = useLocation();
  return (
    <ShopLayout page="checkout" title="BN Traders - Order Success">
      <style>{SUCCESS_CSS}</style>
      <PageBanner title="Order Success" />
      <div className="checkout">
        <div className="container">
          <div className="row">
            <div className="col-12">
              <div className="success_container">
                <i className="fa fa-check-circle success_icon" aria-hidden="true" />
                <div className="success_title">Thank you for your order!</div>
                <div className="success_text">
                  Your order has been placed successfully. We will process it shortly.
                  {state?.orderNumber && (
                    <>
                      <br />
                      Your order number is <strong style={{ color: '#1a1a1a' }}>#{state.orderNumber}</strong>. A confirmation email is on its way.
                    </>
                  )}
                </div>
                <Link to="/" className="success_btn">
                  Return to Shop
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ShopLayout>
  );
}
