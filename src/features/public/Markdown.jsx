import { Fragment } from 'react';

// Small, safe Markdown renderer for blog posts. It builds React elements, never raw HTML.
const SAFE = /^(https?:\/\/|mailto:|\/|#)/i;
const INLINE = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*\n]+\*)|(!?\[[^\]]*\]\([^)\s]+\))/g;

function inline(text, keyBase) {
  const out = [];
  let last = 0;
  let m;
  let i = 0;
  INLINE.lastIndex = 0;
  while ((m = INLINE.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const tok = m[0];
    const k = `${keyBase}-${i++}`;
    if (tok.startsWith('`')) out.push(<code key={k}>{tok.slice(1, -1)}</code>);
    else if (tok.startsWith('**')) out.push(<strong key={k}>{tok.slice(2, -2)}</strong>);
    else if (tok.startsWith('*')) out.push(<em key={k}>{tok.slice(1, -1)}</em>);
    else {
      const img = tok.startsWith('!');
      const [, label, url] = tok.replace(/^!/, '').match(/\[([^\]]*)\]\(([^)]+)\)/) || [];
      if (url && SAFE.test(url)) {
        out.push(img
          ? <img key={k} src={url} alt={label} loading="lazy" />
          : <a key={k} href={url} target={url.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{label}</a>);
      } else out.push(tok);
    }
    last = m.index + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export default function Markdown({ text }) {
  const lines = String(text || '').replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i += 1; continue; }

    if (line.startsWith('```')) {
      const code = [];
      i += 1;
      while (i < lines.length && !lines[i].startsWith('```')) { code.push(lines[i]); i += 1; }
      i += 1;
      blocks.push(<pre key={key++}><code>{code.join('\n')}</code></pre>);
      continue;
    }
    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      const Tag = `h${Math.min(h[1].length + 1, 5)}`;
      blocks.push(<Tag key={key++}>{inline(h[2], `h${key}`)}</Tag>);
      i += 1; continue;
    }
    if (/^---+$/.test(line.trim())) { blocks.push(<hr key={key++} />); i += 1; continue; }
    if (line.startsWith('>')) {
      const q = [];
      while (i < lines.length && lines[i].startsWith('>')) { q.push(lines[i].replace(/^>\s?/, '')); i += 1; }
      blocks.push(<blockquote key={key++}>{inline(q.join(' '), `q${key}`)}</blockquote>);
      continue;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) { items.push(lines[i].replace(/^\s*[-*]\s+/, '')); i += 1; }
      blocks.push(<ul key={key++}>{items.map((t, n) => <li key={n}>{inline(t, `u${key}-${n}`)}</li>)}</ul>);
      continue;
    }
    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) { items.push(lines[i].replace(/^\s*\d+[.)]\s+/, '')); i += 1; }
      blocks.push(<ol key={key++}>{items.map((t, n) => <li key={n}>{inline(t, `o${key}-${n}`)}</li>)}</ol>);
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|```|>|---+$|\s*[-*]\s+|\s*\d+[.)]\s+)/.test(lines[i])) { para.push(lines[i]); i += 1; }
    blocks.push(<p key={key++}>{para.map((l, n) => <Fragment key={n}>{n > 0 && <br />}{inline(l, `p${key}-${n}`)}</Fragment>)}</p>);
  }
  return <div className="md">{blocks}</div>;
}
