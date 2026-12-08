import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import Markdown from './Markdown';

const html = (text) => renderToStaticMarkup(<Markdown text={text} />);

describe('blog Markdown renderer is safe against script injection', () => {
  it('escapes raw script tags', () => {
    const out = html('Hello <script>alert(1)</script> world');
    expect(out).not.toContain('<script');
    expect(out).toContain('&lt;script');
  });

  it('does not let raw html elements through', () => {
    const out = html('<img src=x onerror=alert(1)>');
    expect(out).not.toContain('<img');
    expect(out).not.toMatch(/<[^>]+onerror=/i);
  });

  it('drops javascript: links', () => {
    expect(html('[click](javascript:alert(1))')).not.toMatch(/href="javascript:/i);
  });

  it('drops javascript: images', () => {
    expect(html('![x](javascript:alert(1))')).not.toMatch(/src="javascript:/i);
  });

  it('drops data: and vbscript: links', () => {
    expect(html('[a](data:text/html;base64,PHNjcmlwdD4=)')).not.toMatch(/href="data:/i);
    expect(html('[a](vbscript:msgbox(1))')).not.toMatch(/href="vbscript:/i);
  });

  it('keeps normal https links', () => {
    expect(html('[site](https://example.com/page)')).toContain('href="https://example.com/page"');
  });

  it('renders headings, bold and lists as elements', () => {
    const out = html('# Title\n\n**bold**\n\n- one\n- two');
    expect(out).toContain('<h');
    expect(out).toContain('<strong>bold</strong>');
    expect(out).toContain('<li>');
  });
});
