// Liga tudo: câmera, painel da equipe, dados ao vivo (ou demonstração) e o loop de desenho.
import { Mundo } from './agentes.js';
import { desenharFundo, desenharEstaticos, desenharDinamico, LIMITES } from './render.js';
import { SALAS } from './mapa.js';
import { RELAY } from './config.js';

const cv = document.getElementById('cena');
const ctx = cv.getContext('2d');
const mundo = new Mundo();
let selecionado = null;

// ---------- câmera ----------
const cam = { x: 0, y: 0, s: 1, alvo: null };
const larguraPainel = () => (innerWidth < 1000 ? 0 : 300);
document.getElementById('abrirEquipe').onclick = () => document.body.classList.toggle('painel-aberto');
function enquadrar() {
  const lw = LIMITES.maxX - LIMITES.minX, lh = LIMITES.maxY - LIMITES.minY;
  const area = { w: innerWidth - larguraPainel(), h: innerHeight - 70 };
  cam.s = Math.min(area.w / lw, area.h / lh) * 0.98;
  cam.x = (area.w - lw * cam.s) / 2 - LIMITES.minX * cam.s;
  cam.y = 70 + (area.h - lh * cam.s) / 2 - LIMITES.minY * cam.s;
  cam.alvo = null;
}
function redimensionar() {
  cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio;
  cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
}
addEventListener('resize', () => { redimensionar(); enquadrar(); });
redimensionar(); enquadrar();

let arrasto = null, moveu = false;
cv.addEventListener('pointerdown', e => { arrasto = [e.clientX - cam.x, e.clientY - cam.y]; moveu = false; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => {
  if (!arrasto) return;
  moveu = true; cam.alvo = null;
  cam.x = e.clientX - arrasto[0]; cam.y = e.clientY - arrasto[1];
});
cv.addEventListener('pointerup', e => { if (!moveu) clicar(e.clientX, e.clientY); arrasto = null; });
function zoom(f, px = innerWidth / 2, py = innerHeight / 2) {
  const ns = Math.max(0.3, Math.min(3, cam.s * f));
  cam.x = px - (px - cam.x) * ns / cam.s; cam.y = py - (py - cam.y) * ns / cam.s; cam.s = ns; cam.alvo = null;
}
cv.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX, e.clientY); }, { passive: false });
document.getElementById('zoomMais').onclick = () => zoom(1.25);
document.getElementById('zoomMenos').onclick = () => zoom(1 / 1.25);
document.getElementById('centralizar').onclick = () => { selecionado = null; enquadrar(); atualizarPainel(true); };

function focar(b) {
  const s = Math.max(cam.s, 1.4);
  const sx = (b.x - b.y) * 32, sy = (b.x + b.y) * 16 - 30;
  cam.alvo = { s, x: (innerWidth - larguraPainel()) / 2 - sx * s, y: innerHeight / 2 - sy * s };
}
function clicar(cx, cy) {
  // procura o boneco mais perto do clique (pela etiqueta/corpo)
  let melhor = null, dist = 40;
  for (const b of mundo.bonecos) {
    if (!b._etq) continue;
    const sx = cam.x + b._etq.x * cam.s, sy = cam.y + (b._etq.y + 25) * cam.s;
    const d = Math.hypot(cx - sx, cy - sy);
    if (d < dist) { dist = d; melhor = b; }
  }
  selecionado = melhor ? melhor.id : null;
  atualizarPainel(true);
}

// ---------- painel da equipe ----------
const painel = document.getElementById('lista');
const ROTULO = { trabalhando: 'trabalhando', aguardando: 'aguardando você', livre: 'livre' };
function atualizarPainel(forcar = false) {
  const linhas = mundo.bonecos.map(b => {
    const est = b.fixo || b.id === 'mensageiro' ? 'fixo' : mundo.estadoDe(b.id).estado;
    return `<li class="${est} ${selecionado === b.id ? 'sel' : ''}" data-id="${b.id}">
      <span class="ponto" style="background:${b.visual.camisa}"></span>
      <div><b>${b.nome}</b><small>${b.setor} · ${b.texto}</small></div>
      ${est !== 'fixo' ? `<em class="tag ${est}">${ROTULO[est]}</em>` : ''}
    </li>`;
  }).join('');
  if (forcar || painel._ultimo !== linhas) { painel.innerHTML = linhas; painel._ultimo = linhas; }
  const trab = mundo.bonecos.filter(b => mundo.estadoDe(b.id).estado === 'trabalhando').length;
  const agu = mundo.bonecos.filter(b => mundo.estadoDe(b.id).estado === 'aguardando').length;
  document.getElementById('resumo').innerHTML =
    `<div><b>${trab}</b><span>trabalhando</span></div><div><b>${agu}</b><span>esperando você</span></div><div><b>${SALAS.filter(s => s.nome && !s.reforma).length}</b><span>setores ativos</span></div>`;
}
painel.addEventListener('click', e => {
  const li = e.target.closest('li'); if (!li) return;
  const b = mundo.bonecos.find(x => x.id === li.dataset.id);
  selecionado = b.id; focar(b); atualizarPainel(true);
});

// ---------- dados ao vivo ----------
const selo = document.getElementById('modo');
function marcarModo(aoVivo) {
  selo.textContent = aoVivo ? '● AO VIVO' : 'DEMONSTRAÇÃO';
  selo.className = aoVivo ? 'vivo' : 'demo';
  selo.title = aoVivo ? 'Os bonecos mostram o que o Claude Code está fazendo agora' : 'Abra pelo iniciar.bat para ver os agentes de verdade';
}
marcarModo(false);
// ?demo = não conecta no servidor (útil para testes e fotos)
// ?foco=x,y,zoom = abre a câmera apontada para um ponto do mapa
const params = new URLSearchParams(location.search);
if (params.has('foco')) {
  const [fx, fy, fz] = params.get('foco').split(',').map(Number);
  const s = fz || 1.5, sx = (fx - fy) * 32, sy = (fx + fy) * 16 - 30;
  Object.assign(cam, { s, x: (innerWidth - larguraPainel()) / 2 - sx * s, y: innerHeight / 2 - sy * s });
}
// Pelo site (ou pela cópia dentro do /painel/): login obrigatório e status pelo relay.
// Direto no PC (servidor.mjs): status ao vivo pelo /eventos.
const pelosite = !['127.0.0.1', 'localhost'].includes(location.hostname) || location.pathname.includes('/painel/');
if (pelosite && location.protocol.startsWith('http')) {
  // Aberto pelo site: só entra quem passou pelo login do painel
  let acesso = null;
  try { acesso = sessionStorage.getItem('kora-acesso'); } catch { /* sem armazenamento */ }
  if (!acesso) location.replace('../');
  document.getElementById('voltarPainel').hidden = false;
  if (RELAY.url && !params.has('demo')) {
    let ultimo = 0;
    const buscar = () => fetch(RELAY.url, { cache: 'no-store' }).then(r => r.json()).then(d => {
      if (Date.now() - d.ts < 120000) { mundo.aplicarAoVivo(d.agentes); ultimo = Date.now(); marcarModo(true); }
    }).catch(() => {}).finally(() => { if (Date.now() - ultimo > 120000) { mundo.modoDemo = true; marcarModo(false); } });
    buscar(); setInterval(buscar, 10000);
  }
} else if (location.protocol.startsWith('http') && !params.has('demo')) {
  let ultimo = 0;
  const fonte = new EventSource('/eventos');
  fonte.onmessage = ev => {
    try { const d = JSON.parse(ev.data); mundo.aplicarAoVivo(d.agentes); ultimo = performance.now(); marcarModo(true); } catch { /* ignora */ }
  };
  setInterval(() => { if (ultimo && performance.now() - ultimo > 15000) { mundo.modoDemo = true; marcarModo(false); } }, 3000);
}

// ---------- loop ----------
// Desempenho: no máximo 30 quadros por segundo (bonecos em pixel art não precisam de 60)
// e o chão + paredes ficam guardados numa "foto" que só é refeita quando a câmera
// mexe ou a cada meio segundo.
const QUADRO_MS = 1000 / 30;
const fundo = document.createElement('canvas'), fctx = fundo.getContext('2d');
const cena = document.createElement('canvas'), cctx = cena.getContext('2d');
let chaveFundo = '', idadeFundo = 0;
let antes = performance.now(), acum = 0, ultimoDesenho = 0;
window.__desempenho = { ms: 0 };
function quadro(agora) {
  requestAnimationFrame(quadro);
  if (agora - ultimoDesenho < QUADRO_MS - 2) return;
  ultimoDesenho = agora;
  const dt = Math.min(0.1, (agora - antes) / 1000); antes = agora;
  const t0 = performance.now();
  mundo.atualizar(dt);
  if (cam.alvo) {
    const k = 1 - Math.pow(0.001, dt);
    cam.x += (cam.alvo.x - cam.x) * k; cam.y += (cam.alvo.y - cam.y) * k; cam.s += (cam.alvo.s - cam.s) * k;
  }
  if (selecionado && cam.alvo) { const b = mundo.bonecos.find(x => x.id === selecionado); if (b) focar(b); }
  const dpr = devicePixelRatio, k = dpr * cam.s;
  const chave = [cv.width, cv.height, cam.x.toFixed(1), cam.y.toFixed(1), cam.s.toFixed(4)].join('|');
  idadeFundo += dt;
  if (chave !== chaveFundo || idadeFundo > 0.8) {
    for (const c of [fundo, cena]) if (c.width !== cv.width || c.height !== cv.height) { c.width = cv.width; c.height = cv.height; }
    fctx.setTransform(1, 0, 0, 1, 0, 0);
    fctx.clearRect(0, 0, fundo.width, fundo.height);
    fctx.setTransform(k, 0, 0, k, cam.x * dpr, cam.y * dpr);
    desenharFundo(fctx, mundo, mundo.agora);
    cctx.setTransform(1, 0, 0, 1, 0, 0);
    cctx.clearRect(0, 0, cena.width, cena.height);
    cctx.drawImage(fundo, 0, 0);
    cctx.setTransform(k, 0, 0, k, cam.x * dpr, cam.y * dpr);
    desenharEstaticos(cctx, mundo, mundo.agora);
    chaveFundo = chave; idadeFundo = 0;
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.drawImage(cena, 0, 0);
  ctx.setTransform(k, 0, 0, k, cam.x * dpr, cam.y * dpr);
  desenharDinamico(ctx, mundo, mundo.agora, selecionado, () => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(fundo, 0, 0);
    ctx.setTransform(k, 0, 0, k, cam.x * dpr, cam.y * dpr);
  });
  window.__desempenho.ms = window.__desempenho.ms * 0.9 + (performance.now() - t0) * 0.1;
  acum += dt;
  if (acum > 0.5) { acum = 0; atualizarPainel(); document.getElementById('hora').textContent = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); }
}
mundo.atualizar(0);
atualizarPainel(true);
requestAnimationFrame(quadro);
window.__mundo = mundo; // para depuração no console
