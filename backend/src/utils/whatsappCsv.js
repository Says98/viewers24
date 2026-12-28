const parseCsvRows = (input) => {
  const text = String(input || '').replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  let afterQuote = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];

    if (quoted) {
      if (character === '"' && text[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
        afterQuote = true;
      } else {
        field += character;
      }
      continue;
    }

    if (afterQuote && character !== ',' && character !== '\r' && character !== '\n' && !/\s/.test(character)) {
      throw new Error('CSV contains unexpected characters after a quoted field.');
    }
    if (afterQuote && /\s/.test(character) && character !== '\r' && character !== '\n') continue;

    if (character === '"' && field.trim() === '') {
      field = '';
      quoted = true;
    } else if (character === '"') {
      throw new Error('CSV contains a quote in an unquoted field.');
    } else if (character === ',') {
      row.push(field.trim());
      field = '';
      afterQuote = false;
    } else if (character === '\r' || character === '\n') {
      if (character === '\r' && text[index + 1] === '\n') index += 1;
      row.push(field.trim());
      field = '';
      afterQuote = false;
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
    } else {
      field += character;
    }
  }

  if (quoted) throw new Error('CSV contains an unclosed quoted field.');
  row.push(field.trim());
  if (row.some((cell) => cell !== '')) rows.push(row);
  return rows;
};

const normalizeHeader = (value) => String(value || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

const isOptedIn = (value) =>
  ['yes', 'y', 'true', '1', 'opted_in', 'opted-in', 'subscribed'].includes(String(value || '').trim().toLowerCase());

const parseCsvContacts = (buffer, normalizePhone) => {
  const rows = parseCsvRows(buffer.toString('utf8'));
  if (rows.length < 2) throw new Error('CSV must include a header row and at least one contact.');

  const headers = rows[0].map(normalizeHeader);
  const phoneIndex = headers.findIndex((header) =>
    ['phone', 'phone_number', 'mobile', 'mobile_number', 'whatsapp', 'whatsapp_number', 'number'].includes(header)
  );
  const nameIndex = headers.indexOf('name');
  const consentIndex = headers.findIndex((header) =>
    ['consent', 'consented', 'opt_in', 'opted_in', 'whatsapp_opt_in', 'whatsapp_consent', 'marketing_opt_in'].includes(header)
  );

  if (phoneIndex < 0 || consentIndex < 0) {
    throw new Error('CSV needs a phone/whatsapp_number column and an explicit consent/opt_in column.');
  }

  const recipients = [];
  const seenPhones = new Set();
  let invalidCount = 0;
  let optedOutCount = 0;
  let duplicateCount = 0;

  rows.slice(1).forEach((cells) => {
    if (!isOptedIn(cells[consentIndex])) {
      optedOutCount += 1;
      return;
    }

    const phone = normalizePhone(cells[phoneIndex]);
    if (!phone) {
      invalidCount += 1;
      return;
    }
    if (seenPhones.has(phone)) {
      duplicateCount += 1;
      return;
    }

    seenPhones.add(phone);
    recipients.push({
      name: String(nameIndex >= 0 ? cells[nameIndex] || '' : '').slice(0, 100),
      phone,
      consented: true
    });
  });

  return {
    total: recipients.length,
    invalidCount,
    optedOutCount,
    duplicateCount,
    recipients
  };
};

module.exports = { parseCsvContacts };
