// Ordem de desenho (quem fica na frente de quem).
// Cada objeto tem uma base retangular no chão. A fica ATRÁS de B se a base de A
// termina antes de B começar no eixo x ou no eixo y. Como as bases nunca se
// sobrepõem (os testes garantem), essa regra não se contradiz.
import { P } from './iso.js';

const E = 0.001;
export const ESPESSURA_PAREDE = 0.05;
export const ALTURA_VIDRO = 58;

export function limitesParede(p) {
  const t = ESPESSURA_PAREDE;
  return p.eixo === 'h'
    ? { x1: p.x, y1: p.y - t, x2: p.x + 1, y2: p.y + t, h: ALTURA_VIDRO }
    : { x1: p.x - t, y1: p.y, x2: p.x + t, y2: p.y + 1, h: ALTURA_VIDRO };
}
export const limitesAssento = a => ({ x1: a.x + 0.1, y1: a.y + 0.1, x2: a.x + 0.9, y2: a.y + 0.9, h: 64 });
export const limitesBoneco = (x, y) => ({ x1: x - 0.2, y1: y - 0.2, x2: x + 0.2, y2: y + 0.2, h: 80 });

export const atras = (a, b) => a.x2 <= b.x1 + E || a.y2 <= b.y1 + E;

export const telaDe = o => o._tela || (o._tela = tela(o));
function tela(o) {
  return { minX: P(o.x1, o.y2)[0], maxX: P(o.x2, o.y1)[0], minY: P(o.x1, o.y1)[1] - (o.h || 60), maxY: P(o.x2, o.y2)[1] };
}
export function sobrepoeTela(a, b) {
  const A = a._tela || (a._tela = tela(a)), B = b._tela || (b._tela = tela(b));
  return A.minX < B.maxX && B.minX < A.maxX && A.minY < B.maxY && B.minY < A.maxY;
}

// Versão rápida para cada quadro: as relações entre objetos fixos são calculadas uma vez
// só; a cada quadro entram apenas as relações dos bonecos (poucos) com o resto.
export function prepararOrdem(fixos) {
  const n = fixos.length, antes = Array.from({ length: n }, () => []);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const a = fixos[i], b = fixos[j];
    if (!sobrepoeTela(a, b)) continue;
    if (primeiro(a, b)) antes[j].push(i); else antes[i].push(j);
  }
  return { fixos, antes };
}
const primeiro = (a, b) => {
  const ab = atras(a, b), ba = atras(b, a);
  if (ab !== ba) return ab;
  return a.x1 + a.x2 + a.y1 + a.y2 <= b.x1 + b.x2 + b.y1 + b.y2;
};
export function ordenarComMoveis(prep, moveis) {
  const { fixos, antes } = prep, n = fixos.length, total = n + moveis.length;
  const extra = new Map(); // índice -> lista de índices que vêm antes (só relações com bonecos)
  const pushExtra = (k, v) => { let l = extra.get(k); if (!l) extra.set(k, l = []); l.push(v); };
  for (let m = 0; m < moveis.length; m++) {
    const o = moveis[m], im = n + m;
    for (let i = 0; i < n; i++) {
      const f = fixos[i];
      if (!sobrepoeTela(f, o)) continue;
      if (primeiro(f, o)) pushExtra(im, i); else pushExtra(i, im);
    }
    for (let q = m + 1; q < moveis.length; q++) {
      const p = moveis[q];
      if (!sobrepoeTela(o, p)) continue;
      if (primeiro(o, p)) pushExtra(n + q, im); else pushExtra(im, n + q);
    }
  }
  const est = new Uint8Array(total), saida = [];
  const obj = i => (i < n ? fixos[i] : moveis[i - n]);
  const visitar = i => {
    if (est[i]) return;
    est[i] = 1;
    if (i < n) for (const k of antes[i]) visitar(k);
    const e = extra.get(i); if (e) for (const k of e) visitar(k);
    est[i] = 2; saida.push(obj(i));
  };
  for (let i = 0; i < total; i++) visitar(i);
  return saida;
}

// Ordenação topológica: desenha primeiro tudo o que está atrás.
export function ordenar(objs) {
  const n = objs.length, antes = Array.from({ length: n }, () => []);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const a = objs[i], b = objs[j];
    if (!sobrepoeTela(a, b)) continue;
    const ab = atras(a, b), ba = atras(b, a);
    if (ab && !ba) antes[j].push(i);
    else if (ba && !ab) antes[i].push(j);
    else if (a.x1 + a.x2 + a.y1 + a.y2 <= b.x1 + b.x2 + b.y1 + b.y2) antes[j].push(i);
    else antes[i].push(j);
  }
  const est = new Uint8Array(n), saida = [];
  const visitar = i => {
    if (est[i]) return;
    est[i] = 1;
    for (const k of antes[i]) visitar(k);
    est[i] = 2; saida.push(objs[i]);
  };
  for (let i = 0; i < n; i++) visitar(i);
  return saida;
}
