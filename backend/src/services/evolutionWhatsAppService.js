const getConfig = () => {
  const apiUrl = process.env.EVOLUTION_API_URL?.trim().replace(/\/+$/, '');
  const apiKey = process.env.EVOLUTION_API_KEY?.trim();

  if (!apiUrl || !apiKey) {
    const error = new Error('Evolution API is not configured. Set EVOLUTION_API_URL and EVOLUTION_API_KEY on the backend.');
    error.statusCode = 503;
    throw error;
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(apiUrl);
  } catch {
    const error = new Error('EVOLUTION_API_URL must be a valid HTTP(S) URL.');
    error.statusCode = 500;
    throw error;
  }

  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    const error = new Error('EVOLUTION_API_URL must use HTTP or HTTPS.');
    error.statusCode = 500;
    throw error;
  }

  return { apiUrl, apiKey };
};

const requestEvolution = async (path, { method = 'GET', body } = {}) => {
  const { apiUrl, apiKey } = getConfig();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);

  try {
    const response = await fetch(`${apiUrl}/${path}`, {
      method,
      headers: {
        apikey: apiKey,
        ...(body ? { 'Content-Type': 'application/json' } : {})
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
      signal: controller.signal
    });
    const responseText = await response.text();
    let data = null;
    try {
      data = responseText ? JSON.parse(responseText) : null;
    } catch {
      data = { message: responseText };
    }

    if (!response.ok) {
      const error = new Error(
        data?.message || data?.error || `Evolution API returned HTTP ${response.status}`
      );
      error.evolutionStatus = response.status;
      error.statusCode = response.status === 404 ? 404 : 502;
      throw error;
    }

    return data;
  } catch (error) {
    if (error.name === 'AbortError') {
      const timeoutError = new Error('Evolution API request timed out.');
      timeoutError.statusCode = 504;
      throw timeoutError;
    }
    if (!error.statusCode) {
      const networkError = new Error(`Could not reach Evolution API: ${error.message}`);
      networkError.statusCode = 502;
      throw networkError;
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
};

const instancePath = (operation, instanceName) =>
  `${operation}/${encodeURIComponent(instanceName)}`;

const createInstance = (instanceName) => requestEvolution('instance/create', {
  method: 'POST',
  body: {
    instanceName,
    qrcode: true,
    integration: 'WHATSAPP-BAILEYS'
  }
});

const getQrCode = (instanceName) =>
  requestEvolution(instancePath('instance/connect', instanceName));

const getConnectionState = (instanceName) =>
  requestEvolution(instancePath('instance/connectionState', instanceName));

const logoutInstance = (instanceName) =>
  requestEvolution(instancePath('instance/logout', instanceName), { method: 'DELETE' });

const deleteInstance = (instanceName) =>
  requestEvolution(instancePath('instance/delete', instanceName), { method: 'DELETE' });

const sendText = (instanceName, number, text) =>
  requestEvolution(instancePath('message/sendText', instanceName), {
    method: 'POST',
    body: { number, text, delay: 1200 }
  });

const sendImage = (instanceName, number, imageUrl, caption) =>
  requestEvolution(instancePath('message/sendMedia', instanceName), {
    method: 'POST',
    body: {
      number,
      mediatype: 'image',
      mimetype: 'image/webp',
      media: imageUrl,
      fileName: 'viewers24-event.webp',
      ...(caption ? { caption } : {}),
      delay: 1200
    }
  });

const sendDocument = (instanceName, number, documentUrl, fileName, caption) =>
  requestEvolution(instancePath('message/sendMedia', instanceName), {
    method: 'POST',
    body: {
      number,
      mediatype: 'document',
      mimetype: 'application/pdf',
      media: documentUrl,
      fileName,
      ...(caption ? { caption } : {}),
      delay: 1200
    }
  });

module.exports = {
  createInstance,
  getQrCode,
  getConnectionState,
  logoutInstance,
  deleteInstance,
  sendText,
  sendImage,
  sendDocument
};
