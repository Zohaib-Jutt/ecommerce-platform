import { Fragment, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../../lib/api';
import { rupees, uploadUrl } from '../../lib/format';

const STORAGE_KEY = 'bn_chat';
const MAX_LENGTH = 1000;
const WELCOME = {
  role: 'assistant',
  content: "Hi! I'm the BN Traders assistant. I can help you find products, track your order, or answer questions about shipping and payment. Aap Urdu mein bhi pooch sakte hain!",
  local: true,
};
const SUGGESTIONS = ['Show me handbags', 'What is on sale?', 'Track my order', 'Shipping charges?'];

let enabledCache = null; // the status is fetched once per page load, not on every page change

function loadMessages() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) && saved.length ? saved : [WELCOME];
  } catch {
    return [WELCOME];
  }
}

/* ---------- Tiny, safe formatter: **bold**, "- " lists and [text](/internal-path) links ---------- */

function renderInline(text, keyPrefix) {
  const parts = [];
  const re = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let m;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const key = `${keyPrefix}-${i++}`;
    if (m[1]) parts.push(<strong key={key}>{m[1]}</strong>);
    else if (m[3].startsWith('/') && !m[3].startsWith('//')) {
      parts.push(
        <Link key={key} to={m[3]}>
          {m[2]}
        </Link>,
      );
    } else parts.push(m[2]); // external links are shown as plain text
    last = re.lastIndex;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

function FormattedText({ text }) {
  const blocks = [];
  let list = null;
  text.split('\n').forEach((line, idx) => {
    const item = line.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);
    if (item) {
      if (!list) {
        list = [];
        blocks.push({ type: 'list', items: list, key: idx });
      }
      list.push(item[1]);
    } else {
      list = null;
      if (line.trim()) blocks.push({ type: 'p', text: line.replace(/^#+\s*/, ''), key: idx });
    }
  });
  return blocks.map((b) =>
    b.type === 'list' ? (
      <ul key={b.key}>
        {b.items.map((t, j) => (
          <li key={j}>{renderInline(t, `${b.key}-${j}`)}</li>
        ))}
      </ul>
    ) : (
      <p key={b.key}>{renderInline(b.text, b.key)}</p>
    ),
  );
}

function ProductMini({ product }) {
  const img = uploadUrl(product.image);
  return (
    <Link to={`/product/${product.slug}`} className="bn-chat-product">
      {img ? <img src={img} alt="" /> : <span className="bn-chat-product-noimg" />}
      <span className="bn-chat-product-info">
        <span className="bn-chat-product-name">{product.name}</span>
        <span className="bn-chat-product-price">
          {rupees(product.salePrice)}
          {product.isOnSale && <del>{rupees(product.price)}</del>}
        </span>
        {!product.inStock && <span className="bn-chat-product-oos">Out of stock</span>}
      </span>
    </Link>
  );
}

export default function ChatWidget() {
  const [enabled, setEnabled] = useState(enabledCache);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(loadMessages);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (enabledCache !== null) return;
    api
      .get('/shop/chat/status')
      .then((res) => {
        enabledCache = Boolean(res.data.enabled);
        setEnabled(enabledCache);
      })
      .catch(() => setEnabled(false));
  }, []);

  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-40)));
  }, [messages]);

  useEffect(() => {
    if (!open) return;
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, open, sending]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  if (!enabled) return null;

  const send = async (text) => {
    const content = text.trim();
    if (!content || sending) return;
    const next = [...messages, { role: 'user', content }];
    setMessages(next);
    setInput('');
    setSending(true);
    try {
      const history = next.filter((m) => !m.local && !m.error).map(({ role, content: c }) => ({ role, content: c }));
      const res = await api.post('/shop/chat', { messages: history });
      setMessages((list) => [...list, { role: 'assistant', content: res.data.reply, products: res.data.products }]);
    } catch (err) {
      setMessages((list) => [...list, { role: 'assistant', content: errorMessage(err), error: true }]);
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    send(input);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send(input);
    }
  };

  const clear = () => {
    setMessages([WELCOME]);
    inputRef.current?.focus();
  };

  return (
    <>
      {open && (
        <div className="bn-chat-panel" role="dialog" aria-label="Chat with BN Traders assistant">
          <div className="bn-chat-header">
            <div>
              <div className="bn-chat-title">BN Traders Assistant</div>
              <div className="bn-chat-subtitle">Products, orders &amp; shipping help</div>
            </div>
            <div className="bn-chat-header-actions">
              <button type="button" onClick={clear} title="Start a new chat" aria-label="Start a new chat">
                <i className="fa fa-refresh" aria-hidden="true" />
              </button>
              <button type="button" onClick={() => setOpen(false)} title="Close" aria-label="Close chat">
                <i className="fa fa-times" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="bn-chat-messages" ref={listRef} aria-live="polite">
            {messages.map((m, i) => (
              <Fragment key={i}>
                <div className={`bn-chat-msg ${m.role}${m.error ? ' error' : ''}`}>
                  {m.role === 'assistant' ? <FormattedText text={m.content} /> : m.content}
                </div>
                {m.products?.length > 0 && (
                  <div className="bn-chat-products">
                    {m.products.map((p) => (
                      <ProductMini key={p.id} product={p} />
                    ))}
                  </div>
                )}
              </Fragment>
            ))}
            {messages.length === 1 && !sending && (
              <div className="bn-chat-suggestions">
                {SUGGESTIONS.map((s) => (
                  <button type="button" key={s} onClick={() => send(s)}>
                    {s}
                  </button>
                ))}
              </div>
            )}
            {sending && (
              <div className="bn-chat-msg assistant bn-chat-typing" aria-label="Assistant is typing">
                <span />
                <span />
                <span />
              </div>
            )}
          </div>

          <form className="bn-chat-input" onSubmit={onSubmit}>
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              maxLength={MAX_LENGTH}
              placeholder="Type your message..."
              aria-label="Message"
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
            />
            <button type="submit" disabled={sending || !input.trim()} aria-label="Send">
              <i className="fa fa-paper-plane" aria-hidden="true" />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        className={`bn-chat-toggle${open ? ' open' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Close chat' : 'Chat with us'}
        aria-expanded={open}
      >
        <i className={`fa ${open ? 'fa-times' : 'fa-comments'}`} aria-hidden="true" />
      </button>
    </>
  );
}
