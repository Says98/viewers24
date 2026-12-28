const test = require('node:test');
const assert = require('node:assert/strict');
const {
  createInstance,
  sendText,
  sendDocument
} = require('../src/services/evolutionWhatsAppService');

test('calls Evolution API with the server-side key and expected instance payloads', async () => {
  const previousUrl = process.env.EVOLUTION_API_URL;
  const previousKey = process.env.EVOLUTION_API_KEY;
  const previousFetch = global.fetch;
  const calls = [];

  process.env.EVOLUTION_API_URL = 'http://evolution.test:8090/';
  process.env.EVOLUTION_API_KEY = 'test-key';
  global.fetch = async (url, options) => {
    calls.push({ url, options });
    return {
      ok: true,
      text: async () => JSON.stringify({ instance: { instanceName: 'event_updates' }, key: { id: 'message-id' } })
    };
  };

  try {
    await createInstance('event_updates');
    await sendText('event_updates', '919876543210', 'Event update');
    await sendDocument(
      'event_updates',
      '919876543210',
      'https://res.cloudinary.com/viewers24/raw/upload/document.pdf',
      'event-guide.pdf',
      'Event guide'
    );

    assert.equal(calls[0].url, 'http://evolution.test:8090/instance/create');
    assert.equal(calls[0].options.headers.apikey, 'test-key');
    assert.deepEqual(JSON.parse(calls[0].options.body), {
      instanceName: 'event_updates',
      qrcode: true,
      integration: 'WHATSAPP-BAILEYS'
    });
    assert.equal(calls[1].url, 'http://evolution.test:8090/message/sendText/event_updates');
    assert.deepEqual(JSON.parse(calls[1].options.body), {
      number: '919876543210',
      text: 'Event update',
      delay: 1200
    });
    assert.equal(calls[2].url, 'http://evolution.test:8090/message/sendMedia/event_updates');
    assert.deepEqual(JSON.parse(calls[2].options.body), {
      number: '919876543210',
      mediatype: 'document',
      mimetype: 'application/pdf',
      media: 'https://res.cloudinary.com/viewers24/raw/upload/document.pdf',
      fileName: 'event-guide.pdf',
      caption: 'Event guide',
      delay: 1200
    });
  } finally {
    global.fetch = previousFetch;
    if (previousUrl === undefined) delete process.env.EVOLUTION_API_URL;
    else process.env.EVOLUTION_API_URL = previousUrl;
    if (previousKey === undefined) delete process.env.EVOLUTION_API_KEY;
    else process.env.EVOLUTION_API_KEY = previousKey;
  }
});
