/**
 * Browser-side HTML sanitizer for CMS content rendered with dangerouslySetInnerHTML.
 * Strips scripts, event handlers, and javascript: URLs. Server also sanitizes on write.
 */
export function sanitizeHtml(dirty) {
  if (!dirty || typeof dirty !== 'string') return '';
  if (typeof window === 'undefined') {
    // SSR fallback: strip obvious script/iframe blocks until client hydrates.
    return dirty
      .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
      .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, '')
      .replace(/\son\w+\s*=\s*(['"]).*?\1/gi, '')
      .replace(/\shref\s*=\s*(['"])\s*javascript:[\s\S]*?\1/gi, '');
  }

  const doc = new DOMParser().parseFromString(dirty, 'text/html');
  doc
    .querySelectorAll('script, iframe, object, embed, link, meta, base, form')
    .forEach((el) => el.remove());

  doc.querySelectorAll('*').forEach((el) => {
    [...el.attributes].forEach((attr) => {
      const name = attr.name.toLowerCase();
      const value = attr.value || '';
      if (name.startsWith('on')) {
        el.removeAttribute(attr.name);
        return;
      }
      if (
        (name === 'href' || name === 'src' || name === 'xlink:href') &&
        /^\s*javascript:/i.test(value)
      ) {
        el.removeAttribute(attr.name);
      }
    });
  });

  return doc.body.innerHTML;
}
