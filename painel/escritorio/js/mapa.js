// Planta do Escritório KORA: salas, paredes (nas bordas dos quadrados), portas,
// móveis, assentos e pontos de descanso. Nada aqui depende do navegador,
// então os testes automáticos (tests/verificar.mjs) importam este arquivo direto.
import { P, up, sh, poly, box, chao, placaX, placaY, textoX, textoY, textoChao, circulo } from './iso.js';
import * as M from './moveis.js';

export const W = 36, H = 23;

export const SALAS = [
  { id: 'mkt', nome: 'Marketing',       x: 0,  y: 0,  w: 9,  h: 7, piso: '#f6dcc6', acento: '#ff7a45', padrao: 'carpete' },
  { id: 'rec', nome: 'Recepção',        x: 9,  y: 0,  w: 9,  h: 7, piso: '#ece8e1', acento: '#12a4b8', padrao: 'pedra' },
  { id: 'com', nome: 'Comercial',       x: 18, y: 0,  w: 9,  h: 7, piso: '#d3ecdf', acento: '#22b07d', padrao: 'carpete' },
  { id: 'fin', nome: 'Financeiro',      x: 27, y: 0,  w: 9,  h: 7, piso: '#d9e3f8', acento: '#3d7bf0', padrao: 'carpete' },
  { id: 'cA',  nome: null,              x: 0,  y: 7,  w: 36, h: 2, piso: '#dfe3e8', padrao: 'corredor' },
  { id: 'adm', nome: 'Administrativo',  x: 0,  y: 9,  w: 9,  h: 6, piso: '#e8def8', acento: '#8a5cf6', padrao: 'carpete' },
  { id: 'lou', nome: 'Café & Lounge',   x: 9,  y: 9,  w: 18, h: 6, piso: '#d9b68c', acento: '#b7895c', padrao: 'madeira' },
  { id: 'sup', nome: 'Suporte',         x: 27, y: 9,  w: 9,  h: 6, piso: '#a9a9a6', acento: '#f4c430', padrao: 'obra', reforma: true },
  { id: 'cB',  nome: null,              x: 0,  y: 15, w: 36, h: 2, piso: '#dfe3e8', padrao: 'corredor' },
  { id: 'tre', nome: 'Treinamento',     x: 0,  y: 17, w: 12, h: 6, piso: '#f5e9b8', acento: '#f2b705', padrao: 'carpete' },
  { id: 'reu', nome: 'Sala de Reunião', x: 12, y: 17, w: 12, h: 6, piso: '#d3e9f4', acento: '#0ea5e9', padrao: 'carpete' },
  { id: 'ceo', nome: 'Sua Sala',        x: 24, y: 17, w: 12, h: 6, piso: '#c4976b', acento: '#d4a017', padrao: 'madeira' },
];
export const salaDe = (x, y) => SALAS.find(s => x >= s.x && x < s.x + s.w && y >= s.y && y < s.y + s.h);

// ---------- paredes ----------
// 'h' = parede na borda horizontal y, do quadrado x até x+1 (separa (x,y-1) de (x,y))
// 'v' = parede na borda vertical x, do quadrado y até y+1 (separa (x-1,y) de (x,y))
export const PAREDES = [];
const chaveParede = (eixo, x, y) => `${eixo}:${x}:${y}`;
const mapaParedes = new Map();
function paredeH(y, x1, x2, portas = [], tipo = 'vidro') {
  for (let x = x1; x < x2; x++) if (!portas.includes(x)) { const p = { eixo: 'h', x, y, tipo }; PAREDES.push(p); mapaParedes.set(chaveParede('h', x, y), p); }
}
function paredeV(x, y1, y2, portas = [], tipo = 'vidro') {
  for (let y = y1; y < y2; y++) if (!portas.includes(y)) { const p = { eixo: 'v', x, y, tipo }; PAREDES.push(p); mapaParedes.set(chaveParede('v', x, y), p); }
}
paredeH(0, 0, W, [], 'externa');
paredeV(0, 0, H, [], 'externa');
paredeV(9, 0, 7); paredeV(18, 0, 7); paredeV(27, 0, 7);
paredeH(7, 0, 9, [4, 5]); paredeH(7, 9, 18, [11, 12, 13, 14]); paredeH(7, 18, 27, [22, 23]); paredeH(7, 27, 36, [31, 32]);
paredeH(9, 0, 9, [4, 5]); paredeH(9, 27, 36, [31, 32]);
paredeV(9, 9, 15); paredeV(27, 9, 15);
paredeH(15, 0, 9, [4, 5]); paredeH(15, 27, 36, [31, 32]);
paredeH(17, 0, 12, [5, 6]); paredeH(17, 12, 24, [17, 18]); paredeH(17, 24, 36, [26, 27]);
paredeV(12, 17, 23); paredeV(24, 17, 23);

// Existe parede entre dois quadrados vizinhos?
export function temParede(ax, ay, bx, by) {
  if (ax !== bx) return mapaParedes.has(chaveParede('v', Math.max(ax, bx), ay));
  return mapaParedes.has(chaveParede('h', ax, Math.max(ay, by)));
}

// ---------- assentos ----------
// olha: para onde quem senta olha. 'y-' e 'x-' = de costas para quem assiste.
export const ASSENTOS = [];
const assento = (id, x, y, tipo, olha, cor) => ASSENTOS.push({ id, x, y, tipo, olha, cor });
// mesas de trabalho (cadeira atrás da mesa, pessoa de frente para o monitor)
assento('mkt1', 2, 1, 'escritorio', 'y-', '#ff7a45');
assento('mkt2', 5, 1, 'escritorio', 'y-', '#ff7a45');
assento('com1', 20, 1, 'escritorio', 'y-', '#22b07d');
assento('com2', 23, 1, 'escritorio', 'y-', '#22b07d');
assento('fin1', 29, 1, 'escritorio', 'y-', '#3d7bf0');
assento('adm1', 2, 10, 'escritorio', 'y-', '#8a5cf6');
assento('adm2', 7, 10, 'escritorio', 'y-', '#8a5cf6');
assento('rec1', 13, 1, 'escritorio', 'y+', '#12a4b8');
assento('ceo', 30, 18, 'escritorio', 'y+', '#1c1c24');
// lounge
assento('puff1', 21, 12, 'puff', 'y+', '#ff7a45');
assento('puff2', 22, 13, 'puff', 'y+', '#12a4b8');
assento('puff3', 20, 13, 'puff', 'y+', '#f2b705');
assento('sofa1', 24, 10, 'sofa', 'y+', '#3d4a63');
assento('sofa2', 25, 10, 'sofa', 'y+', '#3d4a63');
// treinamento (olhando para a tela na parede da esquerda)
for (const x of [3, 5]) for (const y of [18, 19, 20, 21]) assento(`tre-${x}-${y}`, x, y, 'plastica', 'x-', '#f2b705');
// reunião
for (const x of [16, 17, 18, 19]) { assento(`reuN-${x}`, x, 18, 'escritorio', 'y+', '#2f4f6b'); assento(`reuS-${x}`, x, 21, 'escritorio', 'y-', '#2f4f6b'); }
// sofá da sua sala
for (const x of [32, 33, 34]) assento(`ceoSofa-${x}`, x, 22, 'sofa', 'y-', '#7a2f2f');
export const assentoPorId = id => ASSENTOS.find(a => a.id === id);

// ---------- móveis ----------
export const MOVEIS = [];
const add = m => (MOVEIS.push(m), m);
// Marketing
add(M.mesaTrabalho(2, 0, 'videos', 'video'));
add(M.mesaTrabalho(5, 0, 'site', 'codigo'));
add(M.estante(0.1, 1.15, 0.6, 3.85));
add(M.estudioVideo(7, 5));
add(M.tripe(6, 4));
add(M.planta(8, 0, true));
add(M.planta(0, 6));
// Recepção
add(M.balcaoRecepcao(11.1, 2.15, 15.9, 2.85));
add(M.sofaEspera(9.1, 4.1, 9.8, 6.9, '#12a4b8'));
add(M.mesaCentro(10.25, 5.25, 10.85, 5.85));
add(M.planta(9, 0, true));
add(M.planta(17, 0, true));
add(M.planta(17, 6));
// Comercial
add(M.mesaTrabalho(20, 0, 'leads', 'planilha'));
add(M.mesaTrabalho(23, 0, 'disparo', 'email'));
add(M.estante(18.12, 2.1, 18.65, 4.9));
add(M.planta(26, 0, true));
add(M.planta(26, 6));
// Financeiro
add(M.mesaTrabalho(29, 0, 'financeiro', 'grafico'));
add(M.arquivo(33.1, 0.12, 33.9, 0.7));
add(M.arquivo(34.1, 0.12, 34.9, 0.7));
add(M.cofre(35, 0));
add(M.estante(27.12, 2.1, 27.65, 4.9));
add(M.planta(35, 6, true));
// Administrativo
add(M.mesaTrabalho(2, 9, 'adm', 'planilha'));
add(M.mesaTrabalho(7, 9, 'projetos', 'codigo'));
add(M.arquivo(0.1, 11.1, 0.7, 13.9, '#b39bd1'));
add(M.impressora(8, 13));
add(M.planta(8, 14));
// Café & Lounge
add(M.balcaoCafe(10.1, 9.15, 13.9, 9.8));
add(M.pingPong(16.1, 10.55, 18.9, 12.45));
add(M.mesaCentro(24.15, 11.2, 25.85, 11.8));
add(M.arcade(26, 13));
add(M.planta(9, 9, true));
add(M.planta(14, 14, true));
add(M.planta(26, 9, true));
add(M.planta(35, 8));
// Suporte (em reforma: nada aqui bloqueia, a sala inteira é interditada)
add(M.barreira(31.05, 9.3, 32.95, 9.6));
add(M.barreira(31.05, 14.4, 32.95, 14.7));
add(M.andaime(29.1, 10.6, 31.2, 12.0));
add(M.escada(33, 11));
add(M.baldes(29, 13));
add(M.tabuas(33.2, 13.3, 35.6, 13.7));
add(M.cone(28, 10)); add(M.cone(34, 10)); add(M.cone(30, 14)); add(M.cone(35, 12));
// Treinamento
add(M.planta(0, 17));
add(M.planta(11, 22, true));
add(M.planta(8, 17));
// Sala de Reunião
add(M.mesaGrande(15.15, 19.15, 20.85, 20.85));
add(M.planta(23, 17, true));
add(M.planta(12, 22));
// Sua Sala
add(M.item(29.1, 19.1, 31.9, 19.85, 40, ctx => {
  box(ctx, 29.1, 19.1, 2.8, 0.75, 22, '#4a2f1d');
  box(ctx, 29.05, 19.05, 2.9, 0.85, 3, '#2a1a10', 22);
  textoX(ctx, 'CEO · KORA', 30.5, 19.85, 11, 'bold 9px "Segoe UI"', '#d4a017');
  box(ctx, 30.25, 19.5, 0.5, 0.05, 18, '#20242e', 25);   // monitor de costas para nós
  box(ctx, 29.4, 19.3, 0.2, 0.2, 8, '#d4a017', 25);       // troféu
}));
add(M.mesaCentro(32.2, 20.2, 34.8, 20.8));
add(M.estante(32.1, 17.12, 34.9, 17.65, 70, '#5a3a24'));
add(M.planta(24, 22, true));
add(M.planta(35, 17));
add(M.planta(28, 17));

// ---------- tapetes e marcas no chão ----------
export function desenharDetalhesDoChao(ctx) {
  chao(ctx, 11.6, 3.2, 3.8, 2.4, '#12a4b8', 'rgba(0,0,0,.12)');
  textoChao(ctx, 'BEM-VINDO', 13.5, 4.4, 'bold 20px "Segoe UI"', 'rgba(255,255,255,.85)');
  chao(ctx, 14.6, 18.6, 6.8, 3.8, '#9ec7dc', 'rgba(0,0,0,.1)');
  chao(ctx, 31.4, 19.5, 4.2, 2.3, '#7a2f2f', 'rgba(0,0,0,.15)');
  chao(ctx, 19.4, 11.6, 3.8, 2.8, '#f6efe4', 'rgba(0,0,0,.08)');
  textoChao(ctx, 'KORA', 13.0, 12.4, 'bold 46px "Segoe UI"', 'rgba(255,255,255,.28)');
  // faixa guia nos corredores
  for (const y of [8, 16]) { chao(ctx, 0.2, y - 0.04, W - 0.4, 0.08, 'rgba(18,164,184,.35)'); }
  // poeira / tinta no chão da reforma
  for (const [x, y] of [[29.5, 13.6], [33.6, 10.4], [31.5, 12.6]]) {
    const [sx, sy] = P(x, y); ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.beginPath(); ctx.ellipse(sx, sy, 18, 8, 0, 0, 7); ctx.fill();
  }
}

// ---------- paredes externas e o que está pendurado nelas ----------
export const ALTURA_EXTERNA = 104;
export function desenharParedesExternas(ctx, t, mundo) {
  const A = ALTURA_EXTERNA;
  for (let i = 0; i < W; i++) {
    const a = P(i, 0), b = P(i + 1, 0);
    poly(ctx, [a, b, up(b, A), up(a, A)], '#e2dccf', 'rgba(0,0,0,.06)');
  }
  for (let j = 0; j < H; j++) {
    const a = P(0, j), b = P(0, j + 1);
    poly(ctx, [a, b, up(b, A), up(a, A)], '#cbc3b2', 'rgba(0,0,0,.06)');
  }
  // rodapé e topo
  poly(ctx, [P(0, 0), P(W, 0), up(P(W, 0), 6), up(P(0, 0), 6)], '#b9b2a3');
  poly(ctx, [P(0, 0), P(0, H), up(P(0, H), 6), up(P(0, 0), 6)], '#a8a090');
  poly(ctx, [up(P(0, 0), A), up(P(W, 0), A), up(P(W, -0.25), A), up(P(-0.25, -0.25), A), up(P(-0.25, H), A), up(P(0, H), A)], '#f4f0e8', 'rgba(0,0,0,.15)');
  // janelões
  const janelaX = (x1, x2) => { placaX(ctx, 0, x1, x2, 26, 86, '#a9dcff', '#6b7f95'); placaX(ctx, 0, (x1 + x2) / 2 - 0.02, (x1 + x2) / 2 + 0.02, 26, 86, '#6b7f95'); placaX(ctx, 0, x1, x2, 54, 56, '#6b7f95'); };
  const janelaY = (y1, y2) => { placaY(ctx, 0, y1, y2, 26, 86, '#93cdf5', '#6b7f95'); placaY(ctx, 0, (y1 + y2) / 2 - 0.02, (y1 + y2) / 2 + 0.02, 26, 86, '#6b7f95'); placaY(ctx, 0, y1, y2, 54, 56, '#6b7f95'); };
  janelaX(0.6, 1.8); janelaX(19.2, 20.0); janelaX(21.2, 22.6); janelaX(27.4, 28.8);
  janelaY(4.2, 5.8); janelaY(7.3, 8.7); janelaY(15.3, 16.7);
  // Marketing: quadro branco com post-its
  placaX(ctx, 0, 2.6, 6.4, 32, 80, '#ffffff', '#8a8f99');
  const cores = ['#ffd166', '#ff9fb2', '#9be7c4', '#a0c4ff'];
  for (let i = 0; i < 10; i++) {
    const x = 2.85 + (i % 5) * 0.7, z = 70 - Math.floor(i / 5) * 18;
    placaX(ctx, 0, x, x + 0.45, z - 10, z, cores[i % 4]);
  }
  textoX(ctx, 'CAMPANHAS', 4.5, 0, 38, 'bold 9px "Segoe UI"', '#ff7a45');
  // Recepção: letreiro neon KORA
  const pisca = mundo.agora % 9 > 8.85 ? 0.35 : 1;
  placaX(ctx, 0, 10.6, 16.4, 34, 92, '#1d2433', '#0e121c');
  ctx.save(); ctx.globalAlpha = pisca; ctx.shadowColor = '#3ff0ff'; ctx.shadowBlur = 18;
  textoX(ctx, 'KORA', 13.5, 0, 68, 'bold 44px "Segoe UI"', '#7ff7ff');
  ctx.restore();
  textoX(ctx, 'gestão para o seu negócio', 13.5, 0, 44, '600 10px "Segoe UI"', '#9fb3cc');
  // Comercial: TV com funil de vendas
  placaX(ctx, 0, 24.3, 26.6, 40, 84, '#0f1830', '#05070d');
  [[1, '#22b07d'], [0.75, '#3fcf8e'], [0.5, '#9be7c4'], [0.28, '#ffd166']].forEach(([f, c], i) => {
    const m = 25.45, w = 1.0 * f; placaX(ctx, 0, m - w, m + w, 74 - i * 9, 80 - i * 9, c);
  });
  textoX(ctx, 'FUNIL', 25.45, 0, 46, 'bold 8px "Segoe UI"', '#9fb3cc');
  // Financeiro: TV com gráfico
  placaX(ctx, 0, 30.4, 34.0, 44, 90, '#0f1830', '#05070d');
  for (let i = 0; i < 7; i++) {
    const v = 0.35 + 0.55 * Math.abs(Math.sin(i * 0.9 + t * 0.4));
    const x = 30.65 + i * 0.47; placaX(ctx, 0, x, x + 0.28, 50, 50 + 34 * v, i % 2 ? '#22b07d' : '#3d7bf0');
  }
  // Administrativo: quadro kanban na parede da esquerda
  placaY(ctx, 0, 9.4, 11.0, 30, 82, '#ffffff', '#8a8f99');
  for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) {
    const y = 9.55 + c * 0.5; placaY(ctx, 0, y, y + 0.36, 70 - r * 14, 78 - r * 14, cores[(c + r) % 4]);
  }
  // Treinamento: tela de projeção com slides que mudam
  placaY(ctx, 0, 18.2, 21.8, 30, 90, '#ffffff', '#555b66');
  const slide = Math.floor(mundo.agora / 6) % 3;
  textoY(ctx, ['Como usar o KORA', 'Estoque sem dor', 'Vendas no automático'][slide], 0, 20.0, 80, 'bold 11px "Segoe UI"', '#1c2c4c');
  for (let i = 0; i < 4; i++) {
    const y = 18.7 + i * 0.75, hgt = 10 + ((i + slide) % 4) * 7;
    placaY(ctx, 0, y, y + 0.45, 38, 38 + hgt, ['#f2b705', '#3d7bf0', '#22b07d', '#ff7a45'][i]);
  }
}

// ---------- pontos de descanso (para onde os bonecos vão quando estão livres) ----------
// tipo 'assento' usa um assento; tipo 'pe' = ficar de pé num quadrado, olhando para algo.
export const PONTOS = [
  { id: 'cafe1', tipo: 'pe', x: 11, y: 10, olha: 'y-', acao: 'pegando um café' },
  { id: 'cafe2', tipo: 'pe', x: 12, y: 10, olha: 'y-', acao: 'pegando um café' },
  { id: 'ping1', tipo: 'pe', x: 15, y: 11, olha: 'x+', acao: 'jogando pingue-pongue' },
  { id: 'ping2', tipo: 'pe', x: 19, y: 11, olha: 'x-', acao: 'jogando pingue-pongue' },
  { id: 'arcade', tipo: 'pe', x: 26, y: 14, olha: 'y-', acao: 'jogando fliperama' },
  { id: 'janela', tipo: 'pe', x: 1, y: 8, olha: 'x-', acao: 'olhando a vista' },
  { id: 'puff1', tipo: 'assento', assento: 'puff1', acao: 'descansando' },
  { id: 'puff2', tipo: 'assento', assento: 'puff2', acao: 'descansando' },
  { id: 'puff3', tipo: 'assento', assento: 'puff3', acao: 'descansando' },
  { id: 'sofa1', tipo: 'assento', assento: 'sofa1', acao: 'no sofá' },
  { id: 'sofa2', tipo: 'assento', assento: 'sofa2', acao: 'no sofá' },
  ...['tre-3-19', 'tre-5-20', 'tre-3-21'].map(a => ({ id: a, tipo: 'assento', assento: a, acao: 'num treinamento' })),
  ...['reuN-17', 'reuS-18', 'reuN-19'].map(a => ({ id: a, tipo: 'assento', assento: a, acao: 'em reunião' })),
];

// ---------- grade de caminhada ----------
const chave = (x, y) => x + ',' + y;
export const BLOQUEADOS = new Set();
for (const m of MOVEIS) if (m.bloqueia) {
  for (let x = Math.floor(m.x1); x < Math.ceil(m.x2); x++)
    for (let y = Math.floor(m.y1); y < Math.ceil(m.y2); y++) BLOQUEADOS.add(chave(x, y));
}
export const ASSENTO_EM = new Map(ASSENTOS.map(a => [chave(a.x, a.y), a]));
export const dentro = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
export const interditado = (x, y) => !!salaDe(x, y)?.reforma;
// Quadrado onde dá para andar (assentos só entram como destino final)
export const livre = (x, y) => dentro(x, y) && !BLOQUEADOS.has(chave(x, y)) && !interditado(x, y);
export const andavel = (x, y) => livre(x, y) && !ASSENTO_EM.has(chave(x, y));
export { chave };
