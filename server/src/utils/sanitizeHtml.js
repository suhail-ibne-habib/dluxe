const sanitizeHtml = require('sanitize-html');

const CMS_OPTIONS = {
  allowedTags: sanitizeHtml.defaults.allowedTags.concat([
    'img',
    'h1',
    'h2',
    'span',
    'div',
    'figure',
    'figcaption',
  ]),
  allowedAttributes: {
    ...sanitizeHtml.defaults.allowedAttributes,
    img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
    a: ['href', 'name', 'target', 'rel'],
    '*': ['class', 'id'],
  },
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  allowProtocolRelative: false,
  transformTags: {
    a: sanitizeHtml.simpleTransform('a', { rel: 'noopener noreferrer' }),
  },
};

function sanitizeCmsHtml(dirty) {
  if (dirty == null || dirty === '') return dirty;
  if (typeof dirty !== 'string') return '';
  return sanitizeHtml(dirty, CMS_OPTIONS);
}

module.exports = { sanitizeCmsHtml };
