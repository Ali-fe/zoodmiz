const restoreVercelRequestPath = (req) => {
  const requestUrl = new URL(req.url, 'http://vercel.local');
  const originalPath = requestUrl.searchParams.get('__vercel_path');

  if (originalPath === null) return false;
  if (!originalPath.startsWith('/') || originalPath.startsWith('//') || originalPath.includes('\\')) {
    throw new TypeError('Invalid original request path');
  }

  requestUrl.searchParams.delete('__vercel_path');
  req.url = `${originalPath}${requestUrl.search}`;
  return true;
};

module.exports = { restoreVercelRequestPath };
