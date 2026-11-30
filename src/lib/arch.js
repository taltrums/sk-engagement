/* A Mughal (ogee) arch from x0..x1, apex at y0, legs down to y1. The pointed top keeps its shape whatever the height. */
export function archPath(x0, y0, x1, y1) {
  const w = x1 - x0, top = Math.min(w * 0.62, (y1 - y0) * 0.45);
  const X = t => (x0 + w * t).toFixed(1), Y = t => (y0 + (top * t) / 0.38).toFixed(1);
  return `M${X(0)} ${y1.toFixed(1)}V${Y(0.38)}C${X(0)} ${Y(0.2)} ${X(0.18)} ${Y(0.14)} ${X(0.32)} ${Y(0.1)}C${X(0.42)} ${Y(0.07)} ${X(0.48)} ${Y(0.04)} ${X(0.5)} ${y0.toFixed(1)}C${X(0.52)} ${Y(0.04)} ${X(0.58)} ${Y(0.07)} ${X(0.68)} ${Y(0.1)}C${X(0.82)} ${Y(0.14)} ${X(1)} ${Y(0.2)} ${X(1)} ${Y(0.38)}V${y1.toFixed(1)}`;
}

export const LOTUS = [
  'M39 37.5C27 39.5 15.5 34 9 23.5C20 23 31.5 28.5 39 37.5Z',
  'M41 37.5C53 39.5 64.5 34 71 23.5C60 23 48.5 28.5 41 37.5Z',
  'M39 36C30 33.5 24.5 25 25 13.5C32.5 17 37.5 25 39 36Z',
  'M41 36C50 33.5 55.5 25 55 13.5C47.5 17 42.5 25 41 36Z',
  'M40 3C47 12 47.5 26 40 36C32.5 26 33 12 40 3Z'
];
