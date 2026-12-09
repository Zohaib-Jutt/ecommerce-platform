import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { errorMessage } from '../../lib/api';
import { useTitle } from '../../lib/assets';

const LOGIN_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
.bn-login * { margin: 0; padding: 0; box-sizing: border-box; font-family: 'Inter', sans-serif; }
.bn-login { display: flex; min-height: 100vh; width: 100%; background-color: #f4f6f9; }
.bn-login .login-left { flex: 1; background: linear-gradient(135deg, #f0f2f5 0%, #e2e6ea 100%); color: #1a1a1a; display: flex;
  flex-direction: column; justify-content: center; align-items: center; padding: 40px; position: relative; overflow: hidden; }
.bn-login .login-left::before { content: ''; position: absolute; top: -100px; left: -100px; width: 400px; height: 400px; background: rgba(0,0,0,0.03); border-radius: 50%; }
.bn-login .login-left::after { content: ''; position: absolute; bottom: -150px; right: -50px; width: 500px; height: 500px; background: rgba(0,0,0,0.02); border-radius: 50%; }
.bn-login .brand-logo-img { max-width: 250px; margin-bottom: 20px; z-index: 1; filter: drop-shadow(0 4px 6px rgba(0,0,0,0.1)); }
.bn-login .brand-tagline { font-size: 18px; font-weight: 300; color: rgba(0,0,0,0.6); text-align: center; max-width: 400px; line-height: 1.6; z-index: 1; }
.bn-login .login-right { flex: 1; display: flex; justify-content: center; align-items: center; background-color: #ffffff; padding: 40px; }
.bn-login .login-form-wrapper { width: 100%; max-width: 420px; }
.bn-login .login-header { margin-bottom: 40px; }
.bn-login .login-header h2 { font-size: 32px; font-weight: 700; color: #1a1a1a; margin-bottom: 10px; }
.bn-login .login-header p { color: #666; font-size: 15px; }
.bn-login .form-group { margin-bottom: 25px; }
.bn-login .form-label { display: block; margin-bottom: 8px; font-weight: 500; color: #333; font-size: 14px; }
.bn-login .form-control { width: 100%; padding: 14px 16px; border: 1px solid #e0e0e0; border-radius: 8px; font-size: 15px; transition: all 0.3s ease; background-color: #fafafa; }
.bn-login .form-control:focus { outline: none; border-color: #1a1a1a; background-color: #ffffff; box-shadow: 0 0 0 4px rgba(26,26,26,0.1); }
.bn-login .password-container { position: relative; display: flex; align-items: center; }
.bn-login .password-toggle { position: absolute; right: 15px; cursor: pointer; color: #666; display: flex; align-items: center; background: none; border: none; }
.bn-login .password-toggle svg { width: 20px; height: 20px; }
.bn-login .checkbox-group { display: flex; align-items: center; margin-bottom: 30px; }
.bn-login .checkbox-group input { margin-right: 10px; width: 16px; height: 16px; cursor: pointer; }
.bn-login .checkbox-group label { font-size: 14px; color: #666; cursor: pointer; }
.bn-login .btn-submit { width: 100%; padding: 14px; background-color: #1a1a1a; color: #ffffff; border: none; border-radius: 8px; font-size: 16px;
  font-weight: 600; cursor: pointer; transition: background-color 0.3s ease, transform 0.1s ease; }
.bn-login .btn-submit:hover { background-color: #333; }
.bn-login .btn-submit:active { transform: translateY(2px); }
.bn-login .btn-submit:disabled { opacity: 0.7; cursor: wait; }
.bn-login .alert-error { background-color: #fee2e2; border: 1px solid #ef4444; color: #b91c1c; padding: 15px; border-radius: 8px; margin-bottom: 30px; font-size: 14px; }
.bn-login .back-link { display: inline-block; margin-top: 25px; color: #666; font-size: 14px; text-decoration: none; }
.bn-login .back-link:hover { color: #1a1a1a; }
@media (max-width: 768px) { .bn-login { flex-direction: column; } .bn-login .login-left { flex: none; padding: 60px 20px; } }
`;

const EyeIcon = ({ open }) =>
  open ? (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
    </svg>
  ) : (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  );

export default function Login() {
  const { user, checking, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  useTitle('BN Traders | Admin Login');

  if (!checking && user) return <Navigate to="/admin/dashboard" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(email, password);
      navigate(location.state?.from || '/admin/dashboard', { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bn-login">
      <style>{LOGIN_CSS}</style>
      <div className="login-left">
        <img src="/frontend/images/bn-logo.png" alt="BN Traders Logo" className="brand-logo-img" />
        <div className="brand-tagline">Secure Administration Panel. Manage your store, products, and orders from one central dashboard.</div>
      </div>
      <div className="login-right">
        <div className="login-form-wrapper">
          <div className="login-header">
            <h2>Welcome Back</h2>
            <p>Please enter your credentials to access the dashboard.</p>
          </div>
          {error && (
            <div className="alert-error" role="alert">
              <strong>Error!</strong> {error}
            </div>
          )}
          <form onSubmit={submit}>
            <div className="form-group">
              <label className="form-label" htmlFor="email">
                Email Address
              </label>
              <input type="email" id="email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="password">
                Password
              </label>
              <div className="password-container">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  style={{ paddingRight: 45 }}
                />
                <button type="button" className="password-toggle" onClick={() => setShowPassword((s) => !s)} aria-label="Show or hide password">
                  <EyeIcon open={showPassword} />
                </button>
              </div>
            </div>
            <button type="submit" className="btn-submit" disabled={busy}>
              {busy ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          <a href="/" className="back-link">
            &larr; Back to store
          </a>
        </div>
      </div>
    </div>
  );
}
