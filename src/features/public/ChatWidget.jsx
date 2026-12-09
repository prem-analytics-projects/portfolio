import { useEffect, useRef, useState } from 'react';
import { FiSend, FiX } from 'react-icons/fi';
import { FaRobot } from 'react-icons/fa';
import { usePortfolio } from './PortfolioContext';
import { askChat } from './publicApi';
import BackToTop from './BackToTop';

const MAX_CHARS = 300;
let greetedThisLoad = false;

// Lines that start with a bullet become a real list; other lines stay as plain lines.
function Body({ text }) {
  const out = [];
  let items = [];
  const flush = () => {
    if (!items.length) return;
    out.push(<ul key={`u${out.length}`}>{items.map((x, i) => <li key={i}>{x}</li>)}</ul>);
    items = [];
  };
  String(text).split('\n').map((l) => l.trim()).filter(Boolean).forEach((line) => {
    const m = line.match(/^[•*-]\s+(.*)$/);
    if (m) items.push(m[1]);
    else { flush(); out.push(<span key={`p${out.length}`} className="chat__line">{line}</span>); }
  });
  flush();
  return out;
}

// A floating chat box that answers questions about the portfolio owner from the site's own public data.
export default function ChatWidget() {
  const { profile } = usePortfolio();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const fabRef = useRef(null);
  const [hello, setHello] = useState(false);

  const name = profile?.fullName || 'this portfolio';
  const first = (profile?.fullName || '').split(/\s+/)[0] || 'them';

  // On every full page load: a small "Hello! May I help you?" bubble that goes away after 3 seconds.
  // (greetedThisLoad keeps it from repeating when the visitor moves between pages without reloading.)
  const ready = Boolean(profile);
  useEffect(() => {
    if (!ready || greetedThisLoad) return undefined;
    let hide;
    const show = setTimeout(() => {
      greetedThisLoad = true;
      setHello(true);
      hide = setTimeout(() => setHello(false), 3000);
    }, 300);
    return () => { clearTimeout(show); clearTimeout(hide); };
  }, [ready]);

  useEffect(() => {
    if (open) { setHello(false); inputRef.current?.focus(); }
  }, [open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [msgs, busy, open]);

  if (!profile) return null;

  const suggestions = [
    `Where did ${first} study?`,
    'How many years of experience?',
    'What are the top skills?',
    'Which projects stand out?',
  ];

  const close = () => { setOpen(false); fabRef.current?.focus(); };

  const send = async (raw) => {
    const q = (raw ?? text).trim();
    if (!q || busy) return;
    const history = msgs.filter((m) => !m.error).slice(-6).map(({ role, content }) => ({ role, content }));
    setMsgs((m) => [...m, { role: 'user', content: q }]);
    setText('');
    setBusy(true);
    try {
      const r = await askChat(q, history);
      setMsgs((m) => [...m, { role: 'assistant', content: r.reply }]);
    } catch (e) {
      const status = e?.response?.status;
      const content = status === 429
        ? 'That is a lot of questions at once. Please try again in a few minutes.'
        : status === 400
          ? 'Please type a short question (up to 300 characters).'
          : 'Sorry, I could not answer just now. Please try again, or use the contact form.';
      setMsgs((m) => [...m, { role: 'assistant', content, error: true }]);
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = (e) => { e.preventDefault(); send(); };

  return (
    <div className="chat">
      {open && (
        <section className="chat__panel" role="dialog" aria-label={`Ask about ${name}`}
                 onKeyDown={(e) => { if (e.key === 'Escape') close(); }}>
          <header className="chat__head">
            <div>
              <strong>Ask about {first}</strong>
              <span>Answers come from this website</span>
            </div>
            <button type="button" className="chat__x" onClick={close} aria-label="Close chat"><FiX aria-hidden="true" /></button>
          </header>

          <div className="chat__list" ref={listRef} aria-live="polite">
            <p className="chat__msg chat__msg--bot">
              Hi! I can tell you about {name}&apos;s experience, education, skills and projects. What would you like to know?
            </p>
            {msgs.map((m, i) => (
              <div key={i} className={`chat__msg ${m.role === 'user' ? 'chat__msg--me' : 'chat__msg--bot'} ${m.error ? 'is-error' : ''}`}><Body text={m.content} /></div>
            ))}
            {busy && <p className="chat__msg chat__msg--bot chat__typing" aria-label="Typing"><i /><i /><i /></p>}
            {!msgs.length && (
              <div className="chat__chips">
                {suggestions.map((s) => (
                  <button key={s} type="button" onClick={() => send(s)}>{s}</button>
                ))}
              </div>
            )}
          </div>

          <form className="chat__form" onSubmit={onSubmit}>
            <input ref={inputRef} value={text} maxLength={MAX_CHARS} onChange={(e) => setText(e.target.value)}
                   placeholder="Type your question" aria-label="Your question" autoComplete="off" />
            <button type="submit" disabled={busy || !text.trim()} aria-label="Send question"><FiSend aria-hidden="true" /></button>
          </form>
        </section>
      )}

      {hello && !open && <p className="chat__hello" role="status">Hello! May I help you?</p>}

      <BackToTop hidden={open} />

      <button ref={fabRef} type="button" className="chat__fab" onClick={() => (open ? close() : setOpen(true))}
              aria-expanded={open} aria-label={open ? 'Close chat' : `Ask about ${first}`}>
        {open ? <FiX aria-hidden="true" /> : <FaRobot aria-hidden="true" />}
      </button>
    </div>
  );
}
