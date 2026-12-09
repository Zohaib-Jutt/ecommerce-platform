import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import api from '../../lib/api';
import { formatDate } from '../../lib/format';
import useNotify from '../../lib/useNotify';
import { PageHeader, Spinner } from '../../components/admin/ui';

export default function Contacts() {
  const [messages, setMessages] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const notify = useNotify();
  const { refreshCounts } = useOutletContext();

  const load = useCallback(() => {
    api
      .get('/admin/contacts')
      .then((res) => {
        setMessages(res.data);
        refreshCounts(); // opening this page marks messages as read
      })
      .catch((err) => notify.error(err));
  }, [notify, refreshCounts]);

  useEffect(load, [load]);

  const remove = async (m) => {
    if (!window.confirm('Delete this message?')) return;
    try {
      const res = await api.delete(`/admin/contacts/${m.id}`);
      notify.success(res.data.message);
      load();
    } catch (err) {
      notify.error(err);
    }
  };

  return (
    <>
      <PageHeader title="Contact Messages" crumbs={[{ label: 'Contact Messages' }]} />
      <div className="card">
        <div className="card-header">
          <div className="card-title">Messages from the contact form</div>
        </div>
        <div className="card-body">
          {!messages ? (
            <Spinner />
          ) : (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Subject</th>
                    <th>Message</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {messages.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center">
                        No messages yet.
                      </td>
                    </tr>
                  ) : (
                    messages.map((m) => (
                      <tr key={m.id}>
                        <td>
                          <strong>{m.name}</strong>
                          {!m.isRead && <span className="badge badge-success ms-2">New</span>}
                        </td>
                        <td>
                          <a href={`mailto:${m.email}`}>{m.email}</a>
                        </td>
                        <td>{m.subject || '-'}</td>
                        <td style={{ maxWidth: 360, whiteSpace: 'pre-wrap' }}>
                          {expanded === m.id || m.message.length <= 80 ? m.message : `${m.message.slice(0, 80)}...`}
                          {m.message.length > 80 && (
                            <button type="button" className="btn btn-link btn-sm p-0 ms-1" onClick={() => setExpanded(expanded === m.id ? null : m.id)}>
                              {expanded === m.id ? 'less' : 'more'}
                            </button>
                          )}
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>{formatDate(m.createdAt, true)}</td>
                        <td>
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => remove(m)} aria-label="Delete">
                            <i className="fas fa-trash" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
