export function getFilePath(file) {
  if (!file?._id) return '/resources';
  const slug = (file.title || 'resource')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return slug ? `/files/${slug}-${file._id}` : `/files/${file._id}`;
}

export function extractFileId(param = '') {
  const match = String(param).match(/([a-f0-9]{24})$/i);
  return match ? match[1] : param;
}
