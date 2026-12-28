const test = require('node:test');
const assert = require('node:assert/strict');
const { parseCsvContacts } = require('../src/utils/whatsappCsv');

const normalizePhone = (value) => {
  const digits = String(value || '').replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  if (digits.length >= 11 && digits.length <= 15) return digits;
  return null;
};

test('parses quoted CSV fields, filters non-consenting contacts, and deduplicates phones', () => {
  const csv = Buffer.from(
    '\uFEFFname,whatsapp_number,whatsapp_opt_in\r\n"Asha, Devi",9876543210,yes\r\nNo Consent,9876543211,no\r\nDuplicate,+91 98765-43210,true\r\nInvalid,12345,yes\r\n'
  );

  assert.deepEqual(parseCsvContacts(csv, normalizePhone), {
    total: 1,
    invalidCount: 1,
    optedOutCount: 1,
    duplicateCount: 1,
    recipients: [{ name: 'Asha, Devi', phone: '919876543210', consented: true }]
  });
});

test('requires a phone column and explicit opt-in column', () => {
  assert.throws(
    () => parseCsvContacts(Buffer.from('name,phone\nAsha,9876543210\n'), normalizePhone),
    /explicit consent\/opt_in/
  );
});

test('rejects malformed quoted CSV', () => {
  assert.throws(
    () => parseCsvContacts(Buffer.from('name,phone,consent\n"Asha,9876543210,yes\n'), normalizePhone),
    /unclosed quoted field/
  );
});
