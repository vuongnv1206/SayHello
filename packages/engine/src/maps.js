// Chỉ chấp nhận liên kết chia sẻ và trang bản đồ, không nhận URL chuyển hướng tùy ý.
export function googleMapsLink(value) {
  if (typeof value !== 'string') return '';
  const text = value.trim();
  if (!text || text.length > 1024 || /[\s\\]/.test(text)) return '';
  try {
    const url = new URL(text);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return '';
    const path = url.pathname;
    switch (url.hostname) {
      case 'maps.app.goo.gl': return /^\/[a-zA-Z0-9_-]+\/?$/.test(path) ? text : '';
      case 'goo.gl': return /^\/maps\/[a-zA-Z0-9_-]+\/?$/.test(path) ? text : '';
      case 'maps.google.com':
      case 'maps.google.com.vn':
        if (path === '/' && url.searchParams.get('q')) return text;
        break;
      case 'google.com':
      case 'www.google.com':
      case 'google.com.vn':
      case 'www.google.com.vn': break;
      default: return '';
    }
    return /^\/maps(?:\/|$)/.test(path) && !/^\/maps\/(?:embed|url)(?:\/|$)/.test(path) ? text : '';
  } catch { return ''; }
}

export const mapUrl = p => p ? googleMapsLink(p.mapLink) ||
  'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.coords || p.address || p.label || '') : '';
