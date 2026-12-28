const isValidWebpBuffer = (buffer) => {
  if (!buffer || buffer.length < 12) return false;
  const riff = buffer.toString('ascii', 0, 4);
  const webp = buffer.toString('ascii', 8, 12);
  return riff === 'RIFF' && webp === 'WEBP';
};

module.exports = {
  isValidWebpBuffer
};
