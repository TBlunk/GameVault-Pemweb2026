export function esc(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}


export function img(url, width = 420) {
  if (!url) return '';
  if (!url.includes('media.rawg.io/media/') || url.includes('/media/resize/')) return url;
  return url.replace('/media/', `/media/resize/${width}/-/`);
}

export function formatDate(str) {
  if (!str) return 'TBA';
  return new Date(str).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function metaClass(score) {
  if (score >= 75) return 'meta--good';
  if (score >= 50) return 'meta--mid';
  return 'meta--bad';
}

export function debounce(fn, ms = 400) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}
