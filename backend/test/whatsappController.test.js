const test = require('node:test');
const assert = require('node:assert/strict');
const {
  normalizePhone,
  formatMessage,
  validateImageUrl
} = require('../src/controllers/whatsappController');

test('normalizes ten-digit Indian numbers and preserves valid international numbers', () => {
  assert.equal(normalizePhone('+91 98765-43210'), '919876543210');
  assert.equal(normalizePhone('14155552671'), '14155552671');
  assert.equal(normalizePhone('12345'), null);
});

test('replaces template variables without changing unrelated text', () => {
  assert.equal(
    formatMessage('Hi {name}, {event} is soon. Call {phone}.', {
      name: 'Asha',
      phone: '919876543210'
    }, 'Summer Fest'),
    'Hi Asha, Summer Fest is soon. Call 919876543210.'
  );
  assert.equal(formatMessage('Hi {name}', { name: '', phone: '' }, 'Show'), 'Hi there');
});

test('accepts public HTTPS media URLs and rejects local or insecure URLs', () => {
  assert.equal(validateImageUrl('https://res.cloudinary.com/viewers24/image.webp'), 'https://res.cloudinary.com/viewers24/image.webp');
  assert.throws(() => validateImageUrl('http://res.cloudinary.com/image.webp'), /HTTPS/);
  assert.throws(() => validateImageUrl('https://localhost/image.webp'), /public HTTPS/);
  assert.throws(() => validateImageUrl('https://127.0.0.1/image.webp'), /public HTTPS/);
  assert.throws(() => validateImageUrl('https://[::1]/image.webp'), /public HTTPS/);
});
