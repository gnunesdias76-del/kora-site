// Projeção isométrica e primitivas de desenho.
// Um quadrado do chão (x, y) vira um losango de 64x32 px na tela.
export const TW = 64, TH = 32;
export const P = (x, y) => [(x - y) * TW / 2, (x + y) * TH / 2];
export const up = (p, h) => [p[0], p[1] - h];

export function sh(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const m = v => Math.max(0, Math.min(255, Math.round(v * f)));
  return `rgb(${m(n >> 16)},${m((n >> 8) & 255)},${m(n & 255)})`;
}

export function poly(ctx, pts, fill, stroke, lw = 1) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

const CONTORNO = 'rgba(18,22,38,.30)';

// Caixa isométrica. (x,y) = canto do fundo no chão; w ao longo de x; d ao longo de y;
// h = altura em px; z = elevação em px. Desenha só as 3 faces visíveis.
export function box(ctx, x, y, w, d, h, col, z = 0, o = {}) {
  const a = P(x, y), b = P(x + w, y), c = P(x + w, y + d), e = P(x, y + d);
  const st = o.semContorno ? null : (o.contorno || CONTORNO);
  if (o.alpha != null) { ctx.save(); ctx.globalAlpha = o.alpha; }
  poly(ctx, [up(e, z), up(c, z), up(c, z + h), up(e, z + h)], o.esq || sh(col, 0.80), st);
  poly(ctx, [up(b, z), up(c, z), up(c, z + h), up(b, z + h)], o.dir || sh(col, 0.64), st);
  poly(ctx, [up(a, z + h), up(b, z + h), up(c, z + h), up(e, z + h)], o.topo || col, st);
  if (o.alpha != null) ctx.restore();
}

// Losango no chão (tapetes, faixas, manchas)
export function chao(ctx, x, y, w, d, col, stroke) {
  poly(ctx, [P(x, y), P(x + w, y), P(x + w, y + d), P(x, y + d)], col, stroke);
}

// Quadrilátero "pintado" numa face vertical paralela ao eixo x (plano y = const).
// x1..x2 ao longo da face, z1..z2 alturas.
export function placaX(ctx, y, x1, x2, z1, z2, fill, stroke) {
  const a = P(x1, y), b = P(x2, y);
  poly(ctx, [up(a, z1), up(b, z1), up(b, z2), up(a, z2)], fill, stroke);
}
// Idem para face paralela ao eixo y (plano x = const). y1..y2 ao longo da face.
export function placaY(ctx, x, y1, y2, z1, z2, fill, stroke) {
  const a = P(x, y1), b = P(x, y2);
  poly(ctx, [up(a, z1), up(b, z1), up(b, z2), up(a, z2)], fill, stroke);
}

// Texto "deitado" no plano de uma face, para não ficar torto.
// Face paralela a x (parede do fundo, frente de balcão): eixo horizontal = (1, 0.5).
export function textoX(ctx, txt, x, y, z, font, cor, align = 'center') {
  const [sx, sy] = P(x, y);
  ctx.save();
  ctx.translate(sx, sy - z);
  ctx.transform(1, 0.5, 0, 1, 0, 0);
  ctx.font = font; ctx.fillStyle = cor; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(txt, 0, 0);
  ctx.restore();
}
// Face paralela a y (parede da esquerda, lateral direita de móveis): eixo = (1, -0.5).
export function textoY(ctx, txt, x, y, z, font, cor, align = 'center') {
  const [sx, sy] = P(x, y);
  ctx.save();
  ctx.translate(sx, sy - z);
  ctx.transform(1, -0.5, 0, 1, 0, 0);
  ctx.font = font; ctx.fillStyle = cor; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(txt, 0, 0);
  ctx.restore();
}
// Texto no chão (plano do piso).
export function textoChao(ctx, txt, x, y, font, cor) {
  const [sx, sy] = P(x, y);
  ctx.save();
  ctx.translate(sx, sy);
  ctx.transform(1, 0.5, -1, 0.5, 0, 0);
  ctx.font = font; ctx.fillStyle = cor; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(txt, 0, 0);
  ctx.restore();
}

export function circulo(ctx, x, y, r, cor) {
  ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
