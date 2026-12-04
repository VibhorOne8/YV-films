export const isFile = (url) => /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(url || '') || /\/storage\/v1\/object\/public\/.+\.(mp4|webm|mov|m4v)/i.test(url || '');

export function ytId(url) {
  const m = String(url || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
  return m ? m[1] : '';
}

export const ytThumb = (url) => (ytId(url) ? `https://i.ytimg.com/vi/${ytId(url)}/hqdefault.jpg` : '');

export const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
