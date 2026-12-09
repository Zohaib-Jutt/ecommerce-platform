import { Link } from 'react-router-dom';

const SOCIAL = ['pinterest', 'linkedin', 'instagram', 'reddit-alien', 'twitter'];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="row">
          <div className="col text-center">
            <div className="footer_logo">
              <Link to="/">
                <img src="/frontend/images/bn-logo.png" alt="BN Traders" style={{ height: 220 }} />
              </Link>
            </div>
            <nav className="footer_nav">
              <ul>
                <li>
                  <Link to="/">home</Link>
                </li>
                <li>
                  <Link to="/categories">shop</Link>
                </li>
                <li>
                  <Link to="/contact">contact</Link>
                </li>
                <li>
                  <Link to="/admin/dashboard">admin</Link>
                </li>
              </ul>
            </nav>
            <div className="footer_social">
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
            <div className="copyright">Copyright &copy;{new Date().getFullYear()} All rights reserved | BN Traders</div>
          </div>
        </div>
      </div>
    </footer>
  );
}
