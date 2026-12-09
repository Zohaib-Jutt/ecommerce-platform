import { Link } from 'react-router-dom';
import { useShopData } from '../../context/ShopDataContext';
import { uploadUrl } from '../../lib/format';

const DEFAULT_BANNER =
  'https://images.squarespace-cdn.com/content/v1/6625f67ebe7224346f866777/1716449539394-2613MIYY67G0IX021FN0/image-asset.jpeg';

/**
 * The big image header used on inner pages (shop, product, cart, checkout, contact).
 * crumbs: [{ label, to? }]
 */
export default function PageBanner({ title, crumbs = [] }) {
  const { pageBanner } = useShopData();
  const image = uploadUrl(pageBanner) || DEFAULT_BANNER;

  return (
    <div className="home">
      <div
        className="home_background parallax-window"
        style={{ backgroundImage: `url(${image})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
      />
      <div className="container">
        <div className="row">
          <div className="col">
            <div className="home_container">
              <div className="home_content">
                <div className="home_title">{title}</div>
                {crumbs.length > 0 && (
                  <div className="breadcrumbs">
                    <ul>
                      {crumbs.map((c) => (
                        <li key={c.label}>{c.to ? <Link to={c.to}>{c.label}</Link> : c.label}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
