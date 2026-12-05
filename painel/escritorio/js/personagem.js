// Desenho dos bonecos em pixel art (de frente ou de costas, em pé, andando ou sentado).
import { P, sh } from './iso.js';

const PELE = '#f1c9a0';

export function desenharBoneco(ctx, b, t, alturaAssento = 0) {
  const v = b.visual;
  const [sx, base] = P(b.x, b.y);
  const sentado = !!b.sentadoEm && !b.prox;
  const andando = !!b.prox;
  const fase = b.id.length * 1.3;
  const frente = b.virado === 'frente';
  // espelha detalhes conforme o eixo para dar sensação de virar
  const lado = b.eixo === 'x' ? 1 : -1;
  const sy = base - (sentado ? alturaAssento : 0);
  const bob = andando ? (Math.sin(t * 12 + fase) > 0 ? -1 : 0) : (b.digitando && Math.sin(t * 9 + fase) > 0 ? -1 : 0);

  // sombra
  if (!sentado) { ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(sx, base, 10, 4.5, 0, 0, 7); ctx.fill(); }

  // pernas
  ctx.fillStyle = v.calca;
  if (sentado) {
    if (frente) { ctx.fillRect(sx - 6, sy - 6, 5, 7); ctx.fillRect(sx + 1, sy - 6, 5, 7); ctx.fillStyle = '#1c1c22'; ctx.fillRect(sx - 6, sy + 1, 5, 2); ctx.fillRect(sx + 1, sy + 1, 5, 2); }
  } else {
    const p = andando ? Math.round(Math.sin(t * 12 + fase) * 2.5) : 0;
    ctx.fillRect(sx - 6, sy - 13 + p, 5, 12 - p);
    ctx.fillRect(sx + 1, sy - 13 - p, 5, 12 + p);
    ctx.fillStyle = '#1c1c22';
    ctx.fillRect(sx - 6, sy - 2, 5, 2); ctx.fillRect(sx + 1, sy - 2, 5, 2);
  }
  const topo = sentado ? sy - 6 : sy - 13;

  // tronco e braços
  ctx.fillStyle = v.camisa;
  ctx.fillRect(sx - 8, topo - 17 + bob, 16, 18);
  ctx.fillStyle = sh(v.camisa, 0.78);
  const mexe = b.digitando ? (Math.sin(t * 16 + fase) > 0 ? 2 : 0) : andando ? Math.round(Math.sin(t * 12 + fase) * 2) : 0;
  ctx.fillRect(sx - 11, topo - 15 + bob + mexe, 3, 12);
  ctx.fillRect(sx + 8, topo - 15 + bob - mexe + (b.digitando ? 2 : 0), 3, 12);
  ctx.fillStyle = PELE;
  ctx.fillRect(sx - 11, topo - 4 + bob + mexe, 3, 3);
  ctx.fillRect(sx + 8, topo - 4 + bob - mexe + (b.digitando ? 2 : 0), 3, 3);
  if (frente && v.extra === 'gravata') { ctx.fillStyle = b.chefe ? '#d4a017' : '#c0392b'; ctx.fillRect(sx - 1, topo - 16 + bob, 2, 11); }
  if (frente && v.extra === 'cracha') { ctx.fillStyle = '#ffffff'; ctx.fillRect(sx + 2, topo - 12 + bob, 4, 5); }

  // cabeça
  const hy = topo - 30 + bob;
  ctx.fillStyle = PELE;
  ctx.fillRect(sx - 6, hy, 12, 13);
  ctx.fillStyle = v.cabelo;
  const est = v.estilo;
  if (frente) {
    if (est === 'curto') { ctx.fillRect(sx - 7, hy - 3, 14, 6); ctx.fillRect(sx - 7, hy, 2, 6); ctx.fillRect(sx + 5, hy, 2, 4); }
    if (est === 'longo') { ctx.fillRect(sx - 7, hy - 3, 14, 6); ctx.fillRect(sx - 8, hy, 3, 16); ctx.fillRect(sx + 5, hy, 3, 16); }
    if (est === 'coque') { ctx.fillRect(sx - 7, hy - 3, 14, 5); ctx.fillRect(sx - 4, hy - 8, 8, 6); }
    if (est === 'cacheado') { for (const [ox, oy] of [[-6, -3], [-2, -5], [2, -5], [6, -3], [-7, 1], [7, 1]]) ctx.fillRect(sx + ox - 2, hy + oy, 5, 5); }
    // rosto
    ctx.fillStyle = '#222';
    ctx.fillRect(sx - 3 + lado, hy + 6, 2, 2); ctx.fillRect(sx + 2 + lado, hy + 6, 2, 2);
    ctx.fillStyle = '#c9876b'; ctx.fillRect(sx - 1 + lado, hy + 10, 3, 1);
    if (v.extra === 'oculos') { ctx.strokeStyle = '#222'; ctx.lineWidth = 1; ctx.strokeRect(sx - 4.5 + lado, hy + 4.5, 4, 4); ctx.strokeRect(sx + 0.5 + lado, hy + 4.5, 4, 4); }
  } else {
    if (est !== 'careca') ctx.fillRect(sx - 7, hy - 3, 14, est === 'longo' ? 20 : 14);
    else { ctx.fillStyle = sh(PELE, 0.92); ctx.fillRect(sx - 6, hy, 12, 13); }
    if (est === 'coque') { ctx.fillStyle = v.cabelo; ctx.fillRect(sx - 4, hy - 8, 8, 6); }
    if (est === 'cacheado') for (const [ox, oy] of [[-6, -3], [-2, -5], [2, -5], [6, -3]]) ctx.fillRect(sx + ox - 2, hy + oy, 5, 5);
  }
  if (v.extra === 'headset') {
    ctx.fillStyle = '#2b2f3a';
    ctx.fillRect(sx - 8, hy - 4, 16, 2); ctx.fillRect(sx - 9, hy + 3, 3, 5); ctx.fillRect(sx + 6, hy + 3, 3, 5);
    if (frente) { ctx.fillRect(sx - 7, hy + 9, 5, 1.5); }
  }
  return { x: sx, y: hy - 6 };
}
