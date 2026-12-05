// Desenho da cena completa: chão, paredes, móveis, assentos e bonecos, na ordem certa.
import { P, up, sh, poly, box } from './iso.js';
import { W, H, SALAS, PAREDES, MOVEIS, ASSENTOS, ASSENTO_EM, ALTURA_EXTERNA, chave,
  desenharParedesExternas, desenharDetalhesDoChao } from './mapa.js';
import { desenharCadeira, alturaAssento } from './moveis.js';
import { limitesParede, limitesAssento, limitesBoneco, prepararOrdem, ordenarComMoveis, telaDe, ALTURA_VIDRO } from './ordem.js';
import { desenharBoneco } from './personagem.js';

// ---------- objetos fixos (montados uma vez) ----------
const FIXOS = [];
for (const p of PAREDES) {
  if (p.tipo === 'externa') continue;
  const L = limitesParede(p);
  FIXOS.push({ ...L, desenhar: ctx => desenharVidro(ctx, L, p) });
}
for (const m of MOVEIS) FIXOS.push(m);
const OBJ_ASSENTO = new Map();
for (const a of ASSENTOS) {
  const o = { ...limitesAssento(a), assento: a, ocupantes: [] };
  o.desenhar = (ctx, t) => desenharAssento(ctx, o, t);
  FIXOS.push(o); OBJ_ASSENTO.set(a, o);
}

function desenharVidro(ctx, L, p) {
  const w = L.x2 - L.x1, d = L.y2 - L.y1;
  box(ctx, L.x1, L.y1, w, d, 5, '#8f9aa8');
  box(ctx, L.x1, L.y1, w, d, ALTURA_VIDRO - 8, '#d6eefa', 5, { alpha: 0.3, contorno: 'rgba(110,150,180,.45)' });
  box(ctx, L.x1, L.y1, w, d, 3, '#8f9aa8', ALTURA_VIDRO - 3);
  // montante no começo de cada painel
  if (p.eixo === 'h') box(ctx, L.x1, L.y1, 0.05, d, ALTURA_VIDRO, '#8f9aa8');
  else box(ctx, L.x1, L.y1, w, 0.05, ALTURA_VIDRO, '#8f9aa8');
}

function desenharAssento(ctx, o, t) {
  const a = o.assento;
  desenharCadeira(ctx, a, 'base');
  desenharCadeira(ctx, a, 'encostoAtras');
  for (const b of o.ocupantes) b._etq = desenharBoneco(ctx, b, t, alturaAssento(a));
  desenharCadeira(ctx, a, 'encostoFrente');
}

// ---------- chão ----------
function corDoPiso(s, i, j) {
  const c = s.piso;
  switch (s.padrao) {
    case 'madeira': return sh(c, (j % 2) ? 0.94 : ((i + Math.floor(j / 2)) % 3 === 0 ? 1.03 : 1));
    case 'pedra': return sh(c, ((i + j) % 2) ? 0.97 : 1.02);
    case 'obra': return sh(c, ((i * 7 + j * 3) % 5 === 0) ? 0.86 : 1);
    case 'corredor': return sh(c, ((i + j) % 2) ? 0.98 : 1);
    default: return sh(c, ((i + j) % 2) ? 0.97 : 1);
  }
}
function desenharChao(ctx) {
  // base do prédio
  poly(ctx, [P(0, 0), P(W, 0), P(W, H), P(0, H)], '#c9c3b8');
  const borda = 10;
  poly(ctx, [P(W, 0), P(W, H), up(P(W, H), -borda), up(P(W, 0), -borda)], '#8d8678');
  poly(ctx, [P(0, H), P(W, H), up(P(W, H), -borda), up(P(0, H), -borda)], '#a39b8c');
  for (const s of SALAS) for (let i = 0; i < s.w; i++) for (let j = 0; j < s.h; j++)
    poly(ctx, [P(s.x + i, s.y + j), P(s.x + i + 1, s.y + j), P(s.x + i + 1, s.y + j + 1), P(s.x + i, s.y + j + 1)], corDoPiso(s, i, j), 'rgba(0,0,0,.05)');
  desenharDetalhesDoChao(ctx);
}

// ---------- placas das salas ----------
function desenharPlacas(ctx) {
  for (const s of SALAS) {
    if (!s.nome) continue;
    const fundo = s.y === 0;
    const [sx, sy0] = fundo ? P(s.x + s.w / 2, 0)
      : s.reforma ? P(s.x + s.w / 2, s.y + s.h / 2)
      : P(s.x + s.w / 2, s.y + s.h - 0.55);
    const sy = sy0 - (fundo ? ALTURA_EXTERNA + 18 : s.reforma ? 118 : 4);
    ctx.font = 'bold 13px "Segoe UI"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (s.reforma) {
      const txt = 'SUPORTE · EM REFORMA', w = ctx.measureText(txt).width + 26;
      ctx.fillStyle = '#f4c430'; ctx.fillRect(sx - w / 2, sy - 14, w, 28);
      ctx.save(); ctx.beginPath(); ctx.rect(sx - w / 2, sy - 14, w, 28); ctx.clip();
      ctx.fillStyle = '#1f1f1f';
      for (let k = -w; k < w; k += 14) { ctx.beginPath(); ctx.moveTo(sx - w / 2 + k, sy + 14); ctx.lineTo(sx - w / 2 + k + 7, sy + 14); ctx.lineTo(sx - w / 2 + k + 35, sy - 14); ctx.lineTo(sx - w / 2 + k + 28, sy - 14); ctx.fill(); }
      ctx.restore();
      ctx.fillStyle = '#1f1f1f'; ctx.fillRect(sx - w / 2 + 6, sy - 10, w - 12, 20);
      ctx.fillStyle = '#f4c430'; ctx.fillText(txt, sx, sy);
      ctx.font = '600 11px "Segoe UI"';
      const sub = 'em breve · setor em construção', ws = ctx.measureText(sub).width + 14;
      ctx.fillStyle = 'rgba(15,28,46,.85)'; ctx.beginPath(); ctx.roundRect(sx - ws / 2, sy + 18, ws, 18, 5); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillText(sub, sx, sy + 27);
      continue;
    }
    const txt = s.nome.toUpperCase(), w = ctx.measureText(txt).width + 28;
    ctx.fillStyle = 'rgba(15,28,46,.9)';
    ctx.beginPath(); ctx.roundRect(sx - w / 2, sy - 13, w, 26, 7); ctx.fill();
    ctx.fillStyle = s.acento; ctx.beginPath(); ctx.arc(sx - w / 2 + 12, sy, 4, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillText(txt, sx + 6, sy + 1);
  }
}

// ---------- etiquetas dos bonecos ----------
const COR_ESTADO = { trabalhando: '#22b07d', aguardando: '#ff9f1c', livre: '#8a94a6' };
function desenharEtiquetas(ctx, mundo, t, selecionado) {
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  const lista = mundo.bonecos.filter(b => b._etq).sort((a, b) => a._etq.y - b._etq.y);
  for (const b of lista) {
    const { x, y } = b._etq;
    const est = b.fixo || b.id === 'mensageiro' ? (b.chefe && b.texto.includes('esperando') ? 'aguardando' : 'livre') : mundo.estadoDe(b.id).estado;
    const pontos = est === 'trabalhando' ? '.'.repeat(1 + Math.floor(t * 2) % 3) : '';
    const l2 = b.texto + pontos;
    ctx.font = 'bold 10px "Segoe UI"';
    const w1 = ctx.measureText(b.nome).width;
    ctx.font = '9px "Segoe UI"';
    const w = Math.max(w1, ctx.measureText(l2 + '...').width) + 20;
    const sel = selecionado === b.id;
    ctx.fillStyle = b.chefe ? 'rgba(255,226,140,.97)' : sel ? 'rgba(220,245,255,.98)' : 'rgba(255,255,255,.94)';
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - 27, w, 26, 6); ctx.fill();
    if (sel) { ctx.strokeStyle = '#12a4b8'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(x - 4, y - 1); ctx.lineTo(x + 4, y - 1); ctx.lineTo(x, y + 4); ctx.fill();
    ctx.fillStyle = COR_ESTADO[est]; ctx.beginPath(); ctx.arc(x - w / 2 + 8, y - 18, 3, 0, 7); ctx.fill();
    ctx.font = 'bold 10px "Segoe UI"'; ctx.fillStyle = '#111827'; ctx.fillText(b.nome, x + 3, y - 15);
    ctx.font = '9px "Segoe UI"'; ctx.fillStyle = est === 'livre' ? '#6b7280' : COR_ESTADO[est]; ctx.fillText(l2, x + 3, y - 5);
  }
}

// ---------- poeira da reforma ----------
function desenharPoeira(ctx, t) {
  for (let n = 0; n < 16; n++) {
    const px = 28 + ((n * 37) % 70) / 10, py = 10 + ((n * 23) % 45) / 10;
    const [sx, sy] = P(px, py);
    const h = (t * 12 + n * 9) % 60;
    ctx.fillStyle = `rgba(235,230,215,${0.5 - h / 130})`;
    ctx.fillRect(sx + Math.sin(t + n) * 6, sy - 10 - h, 3, 3);
  }
}

// ---------- quadro completo ----------
// Desempenho: as relações de "quem fica na frente" entre os ~400 objetos fixos são
// calculadas UMA vez. A cada quadro só entram as relações dos bonecos em pé (poucos).
const PREP = prepararOrdem(FIXOS);

// Lista na ordem de desenho (fixos + bonecos em pé). Exportada para os testes.
export function ordemDoQuadro(mundo) {
  for (const o of OBJ_ASSENTO.values()) o.ocupantes.length = 0;
  const moveis = [];
  for (const b of mundo.bonecos) {
    b._etq = null;
    // quem está no quadrado de um assento (sentando ou levantando) é desenhado junto com ele
    const a = b.sentadoEm || ASSENTO_EM.get(chave(Math.floor(b.x), Math.floor(b.y)));
    if (a) { OBJ_ASSENTO.get(a).ocupantes.push(b); continue; }
    moveis.push({ ...limitesBoneco(b.x, b.y), b });
  }
  return ordenarComMoveis(PREP, moveis);
}

// Chão e paredes externas: mudam pouco, então main.js guarda isso numa "foto" e só redesenha
// quando a câmera mexe ou a cada meio segundo (para o neon e as TVs).
export function desenharFundo(ctx, mundo, t) {
  desenharChao(ctx);
  desenharParedesExternas(ctx, t, mundo);
}

// Tudo o que é fixo, na ordem certa e com as cadeiras vazias (vai para a "foto" da cena).
const ORDEM_ESTATICA = ordenarComMoveis(PREP, []);
export function desenharEstaticos(ctx, mundo, t) {
  for (const o of OBJ_ASSENTO.values()) o.ocupantes.length = 0;
  for (const o of ORDEM_ESTATICA) o.desenhar(ctx, t, mundo);
}

// A cada quadro: só os recortes da tela onde há boneco (em pé ou sentado) são refeitos,
// com tudo o que cruza esses recortes desenhado na ordem completa. O resto vem da foto.
export function desenharDinamico(ctx, mundo, t, selecionado, pintarFundo) {
  const lista = ordemDoQuadro(mundo);
  const rects = [];
  for (const o of lista) {
    if (!o.b && !(o.ocupantes && o.ocupantes.length)) continue;
    const T = telaDe(o);
    rects.push([T.minX - 8, T.minY - 8, T.maxX + 8, T.maxY + 6]);
  }
  ctx.save();
  ctx.beginPath();
  for (const r of rects) ctx.rect(r[0], r[1], r[2] - r[0], r[3] - r[1]);
  ctx.clip();
  pintarFundo();
  for (const o of lista) {
    const T = telaDe(o);
    if (!rects.some(r => T.minX < r[2] && T.maxX > r[0] && T.minY < r[3] && T.maxY > r[1])) continue;
    if (o.b) o.b._etq = desenharBoneco(ctx, o.b, t);
    else o.desenhar(ctx, t, mundo);
  }
  ctx.restore();
  desenharPoeira(ctx, t);
  desenharPlacas(ctx);
  desenharEtiquetas(ctx, mundo, t, selecionado);
}

export function desenharObjetos(ctx, mundo, t, selecionado) {
  for (const o of ordemDoQuadro(mundo)) {
    if (o.b) o.b._etq = desenharBoneco(ctx, o.b, t);
    else o.desenhar(ctx, t, mundo);
  }
  desenharPoeira(ctx, t);
  desenharPlacas(ctx);
  desenharEtiquetas(ctx, mundo, t, selecionado);
}

export function desenharCena(ctx, mundo, t, selecionado) {
  desenharFundo(ctx, mundo, t);
  desenharObjetos(ctx, mundo, t, selecionado);
}

// limites da cena na tela (para enquadrar a câmera)
export const LIMITES = { minX: P(0, H)[0], maxX: P(W, 0)[0], minY: -ALTURA_EXTERNA - 40, maxY: P(W, H)[1] + 20 };
