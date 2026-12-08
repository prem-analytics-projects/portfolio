import { useState } from 'react';
import Button from '../../../components/common/Button/Button';
import { parseError } from '../../../services/api/client';
import { sendMessage } from '../publicApi';
import { FiMail, FiPhone } from 'react-icons/fi';
import Reveal from '../Reveal';

const pick = (contacts, re) => (contacts.find((c) => re.test(c.contactType || ''))?.contactValue) || '';

export default function Contact({ profile, contacts = [] }) {
  const email = profile.email || pick(contacts, /mail/i);
  const phone = profile.phone || pick(contacts, /phone|mobile|whatsapp/i);
  const reach = [
    email && { icon: FiMail, label: 'Email', value: email, href: `mailto:${email}` },
    phone && { icon: FiPhone, label: 'Mobile', value: phone, href: `tel:${phone.replace(/[^+\d]/g, '')}` },
  ].filter(Boolean);
  const [f, setF] = useState({ senderName: '', senderEmail: '', cc: '+91', phone: '', subject: '', message: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const setDigits = (k, max) => (e) => { const v = e.target.value.replace(/\D/g, '').slice(0, max); setF((p) => ({ ...p, [k]: v })); setErrors((p) => ({ ...p, phone: '' })); };
  const setCode = (e) => { const v = `+${e.target.value.replace(/\D/g, '').slice(0, 4)}`; setF((p) => ({ ...p, cc: v })); setErrors((p) => ({ ...p, phone: '' })); };

  const set = (k) => (e) => { setF((p) => ({ ...p, [k]: e.target.value })); setErrors((p) => ({ ...p, [k]: '' })); };

  async function submit(e) {
    e.preventDefault();
    const local = {};
    const name = f.senderName.trim();
    if (!name) local.senderName = 'Enter your name';
    else if (name.length < 2) local.senderName = 'Name must be at least 2 characters';
    else if (!/^[\p{L}][\p{L}\p{M} .'-]*$/u.test(name)) local.senderName = 'Use letters only (spaces, dots and hyphens are fine)';
    if (!f.senderEmail.trim()) local.senderEmail = 'Enter your email address';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.senderEmail.trim())) local.senderEmail = 'Enter a valid email address, like name@example.com';
    if (f.phone) {
      if (!/^\+[0-9]{1,4}$/.test(f.cc.trim())) local.phone = 'Enter a country code like +91';
      else if (!/^[0-9]{10}$/.test(f.phone)) local.phone = 'Enter exactly 10 digits, or leave the mobile number empty';
    }
    const msg = f.message.trim();
    if (!msg) local.message = 'Write a message';
    else if (msg.length < 10) local.message = 'Message must be at least 10 characters';
    if (Object.keys(local).length) { setErrors(local); return; }
    setBusy(true); setError('');
    try {
      await sendMessage({ senderName: f.senderName.trim(), senderEmail: f.senderEmail.trim(), subject: f.subject.trim() || null, senderPhone: f.phone ? `${f.cc.trim()} ${f.phone}` : null, message: f.message.trim() });
      setSent(true);
      setF({ senderName: '', senderEmail: '', cc: '+91', phone: '', subject: '', message: '' });
    } catch (ex) {
      const { message, fields } = parseError(ex);
      setErrors(fields || {});
      setError(message);
    } finally { setBusy(false); }
  }

  const field = (k, label, props = {}) => (
    <div className="pf">
      <label htmlFor={`c-${k}`}>{label}</label>
      {props.area
        ? <textarea id={`c-${k}`} rows={5} maxLength={2000} value={f[k]} onChange={set(k)} aria-invalid={errors[k] ? 'true' : undefined} />
        : <input id={`c-${k}`} value={f[k]} onChange={set(k)} aria-invalid={errors[k] ? 'true' : undefined} {...props} />}
      {props.area && <p className="pf__count">{f[k].length}/2000</p>}
      {errors[k] && <p className="pf__err" role="alert">{errors[k]}</p>}
    </div>
  );

  return (
    <section id="contact" aria-labelledby="contact-h">
      <Reveal className="wrap">
        <h2 id="contact-h">Contact</h2>
        <div className="contact">
          <div className="contact__info">
            <p className="contact__lead">Have a project, a role or a question about data? Send a message or reach me directly.</p>
            {reach.map((r) => (
              <a key={r.label} className="card reach" href={r.href}>
                <span className="reach__icon"><r.icon aria-hidden="true" /></span>
                <span className="reach__text"><small>{r.label}</small><strong>{r.value}</strong></span>
              </a>
            ))}
          </div>

          <form className="card contact__form" onSubmit={submit} noValidate>
            {sent ? (
              <div className="contact__sent" role="status">
                <h3>Message sent</h3>
                <p>Thanks for writing. You will get a reply by email.</p>
                <button type="button" className="pub-btn" onClick={() => setSent(false)}>Send another</button>
              </div>
            ) : (
              <>
                {error && <p className="pf__err pf__err--box" role="alert">{error}</p>}
                <div className="pf-row">
                  {field('senderName', 'Your name', { autoComplete: 'name', maxLength: 100 })}
                  {field('senderEmail', 'Your email', { type: 'email', autoComplete: 'email', maxLength: 255 })}
                </div>
                <div className="pf-row">
                  <div className="pf">
                    <label htmlFor="c-phone">Mobile (optional)</label>
                    <div className="pf-phone">
                      <input id="c-cc" aria-label="Country code" className="pf-phone__cc" list="cc-list" inputMode="tel" autoComplete="tel-country-code" value={f.cc} onChange={setCode} aria-invalid={errors.phone ? 'true' : undefined} />
                      <input id="c-phone" className="pf-phone__num" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="10-digit number" maxLength={10} value={f.phone} onChange={setDigits('phone', 10)} aria-invalid={errors.phone ? 'true' : undefined} />
                    </div>
                    <datalist id="cc-list"><option value="+91" label="India" /><option value="+1" label="USA / Canada" /><option value="+44" label="United Kingdom" /><option value="+61" label="Australia" /><option value="+971" label="UAE" /><option value="+65" label="Singapore" /></datalist>
                    {errors.phone && <p className="pf__err" role="alert">{errors.phone}</p>}
                  </div>
                  {field('subject', 'Subject (optional)', { maxLength: 150 })}
                </div>
                {field('message', 'Message', { area: true })}
                <Button type="submit" loading={busy}>Send message</Button>
              </>
            )}
          </form>
        </div>
      </Reveal>
    </section>
  );
}
