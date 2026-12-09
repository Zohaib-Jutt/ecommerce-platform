import { useEffect, useState } from 'react';
import api, { fieldErrors } from '../../lib/api';
import useNotify from '../../lib/useNotify';
import { FieldError, PageHeader, Spinner } from '../../components/admin/ui';

const EMPTY_PW = { currentPassword: '', newPassword: '', newPasswordConfirmation: '' };

export default function Settings() {
  const notify = useNotify();
  const [shipping, setShipping] = useState(null);
  const [savingGeneral, setSavingGeneral] = useState(false);
  const [pw, setPw] = useState(EMPTY_PW);
  const [pwErrors, setPwErrors] = useState({});
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    api
      .get('/admin/settings')
      .then((res) => setShipping(String(res.data.shippingCharge)))
      .catch((err) => notify.error(err));
  }, [notify]);

  const saveGeneral = async (e) => {
    e.preventDefault();
    setSavingGeneral(true);
    try {
      const res = await api.put('/admin/settings/general', { shippingCharge: shipping });
      notify.success(res.data.message);
    } catch (err) {
      notify.error(err);
    } finally {
      setSavingGeneral(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setSavingPw(true);
    setPwErrors({});
    try {
      const res = await api.put('/admin/settings/password', pw);
      notify.success(res.data.message);
      setPw(EMPTY_PW);
    } catch (err) {
      setPwErrors(fieldErrors(err));
      notify.error(err);
    } finally {
      setSavingPw(false);
    }
  };

  const pwField = (name, label) => (
    <div className="form-group">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        type="password"
        className={`form-control${pwErrors[name] ? ' is-invalid' : ''}`}
        value={pw[name]}
        onChange={(e) => setPw({ ...pw, [name]: e.target.value })}
        autoComplete={name === 'currentPassword' ? 'current-password' : 'new-password'}
        required
      />
      <FieldError error={pwErrors[name]} />
    </div>
  );

  return (
    <>
      <PageHeader title="Settings" crumbs={[{ label: 'Settings' }]} />
      <div className="row">
        <div className="col-md-6">
          <div className="card">
            <div className="card-header">
              <div className="card-title">General Settings</div>
            </div>
            <div className="card-body">
              {shipping === null ? (
                <Spinner />
              ) : (
                <form onSubmit={saveGeneral}>
                  <div className="form-group">
                    <label htmlFor="shippingCharge">Shipping Charge (PKR)</label>
                    <input
                      id="shippingCharge"
                      type="number"
                      min="0"
                      step="0.01"
                      className="form-control"
                      value={shipping}
                      onChange={(e) => setShipping(e.target.value)}
                      required
                    />
                    <small className="form-text text-muted">Added to every order at checkout. Use 0 for free shipping.</small>
                  </div>
                  <div className="card-action">
                    <button type="submit" className="btn btn-success" disabled={savingGeneral}>
                      {savingGeneral ? 'Saving...' : 'Save Settings'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card">
            <div className="card-header">
              <div className="card-title">Change Password</div>
            </div>
            <div className="card-body">
              <form onSubmit={savePassword}>
                {pwField('currentPassword', 'Current Password')}
                {pwField('newPassword', 'New Password')}
                {pwField('newPasswordConfirmation', 'Confirm New Password')}
                <small className="form-text text-muted">At least 8 characters.</small>
                <div className="card-action">
                  <button type="submit" className="btn btn-primary" disabled={savingPw}>
                    {savingPw ? 'Saving...' : 'Change Password'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
