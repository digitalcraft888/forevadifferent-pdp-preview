// Builds <picture> markup for build-time generated image sets (AVIF/WebP/JPEG).
import { data } from './util.js';
const { img } = data;
export function pictureHTML(image, { sizes = '100vw', alt = '', lazy = true, cls = '' } = {}) {
  const set = img[image.id || image.file]; if (!set) return '';
  const src = (fmt) => set.widths.map((w) => `${img.base}${set.name}-${w}.${fmt} ${w}w`).join(', ');
  const last = set.widths[set.widths.length - 1];
  return `<picture><source type="image/avif" srcset="${src('avif')}" sizes="${sizes}"><source type="image/webp" srcset="${src('webp')}" sizes="${sizes}"><img src="${img.base}${set.name}-${last}.jpg" srcset="${src('jpg')}" sizes="${sizes}" width="${set.w}" height="${set.h}" alt="${alt}" ${lazy ? 'loading="lazy" decoding="async"' : ''} ${cls ? `class="${cls}"` : ''}></picture>`;
}
