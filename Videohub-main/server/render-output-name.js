// Publish-title naming is separate from the film title and the render version number.
export function normalizeOutputTitle(value) {
  if (value == null) return null;
  if (typeof value !== 'string' || !value.trim() || [...value.trim()].length > 100 || /[\p{Cc}]/u.test(value)) {
    throw Object.assign(new Error('Choose a valid YouTube title (up to 100 characters).'), { code: 400 });
  }
  return value.trim().replace(/\s+/gu, ' ');
}
export function renderTitleStem(title) {
  let stem = String(title || '').normalize('NFC').replace(/[\\/:|]/g, ' - ').replace(/[<>*?"]/g, '').replace(/[\p{Cc}\p{Cf}]/gu, '').replace(/\s+/gu, ' ').trim().replace(/^[. ]+|[. ]+$/g, '');
  // Portable Windows/macOS/Linux filename rules (including reserved Windows device names).
  if (!stem) stem = 'Video';
  // Avoid names reserved for temporary files/chunks by the VideoHub catalog.
  if (/^(?:c_\d{3,}|part\d*|seg_.+|(?:preview|video)_silent)$/i.test(stem) || /\.tmp$/i.test(stem)) stem = 'Video - ' + stem;
  if (/^(?:con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\.|$)/i.test(stem)) stem = 'Video - ' + stem;
  while (Buffer.byteLength(stem, 'utf8') > 180) stem = [...stem].slice(0,-1).join('');
  return stem.trim().replace(/[. ]+$/g, '') || 'Video';
}
export function titleOutputName(title, { preview = false, exists = () => false } = {}) {
  const base = renderTitleStem(title) + (preview ? ' - preview' : '');
  let name = base + '.mp4';
  for (let n = 2; exists(name); n++) name = `${base} (${n}).mp4`;
  return name;
}
