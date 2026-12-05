// Móveis e objetos do escritório. Cada móvel é uma "caixa" com base no chão
// (x1,y1)-(x2,y2) em unidades de quadrado e uma função de desenho.
// A base é usada para duas coisas: bloquear o caminho dos bonecos e ordenar o desenho.
import { P, up, sh, poly, box, placaX, placaY, textoX, circulo } from './iso.js';

export function item(x1, y1, x2, y2, h, desenhar, extra = {}) {
  return { x1, y1, x2, y2, h, desenhar, bloqueia: true, ...extra };
}

// ---------- telas (conteúdo animado dos monitores) ----------
function tela(ctx, y, x1, x2, z1, z2, tipo, ligado, t, sem) {
  placaX(ctx, y, x1, x2, z1, z2, ligado ? '#0f1830' : '#1b1f2a', '#05070d');
  if (!ligado) return;
  const w = x2 - x1, hz = z2 - z1;
  const cores = { codigo: ['#7ee787', '#79c0ff', '#ffa657', '#d2a8ff'], video: ['#ff7a45', '#ffd166', '#4cc9f0'],
    grafico: ['#3d7bf0', '#22b07d', '#ffd166'], email: ['#22b07d', '#e6edf3', '#79c0ff'], planilha: ['#22b07d', '#e6edf3'] }[tipo] || ['#79c0ff'];
  if (tipo === 'grafico') {
    for (let i = 0; i < 5; i++) {
      const v = 0.3 + 0.6 * Math.abs(Math.sin(i * 1.7 + t * 0.6 + sem));
      const xa = x1 + w * (0.12 + i * 0.16);
      placaX(ctx, y, xa, xa + w * 0.1, z1 + 2, z1 + 2 + (hz - 5) * v, cores[i % cores.length]);
    }
    return;
  }
  if (tipo === 'video') {
    placaX(ctx, y, x1 + w * 0.1, x2 - w * 0.1, z1 + hz * 0.45, z2 - 2, '#2a3b5e');
    const pos = (t * 0.15 + sem) % 1;
    for (let i = 0; i < 3; i++) placaX(ctx, y, x1 + w * (0.1 + i * 0.27), x1 + w * (0.33 + i * 0.27), z1 + 2 + i * 0, z1 + hz * 0.3, cores[i]);
    placaX(ctx, y, x1 + w * (0.1 + pos * 0.8), x1 + w * (0.1 + pos * 0.8) + 0.012, z1 + 1, z2 - 1, '#ffffff');
    return;
  }
  const linhas = 5;
  for (let i = 0; i < linhas; i++) {
    const z = z2 - 3 - i * (hz - 4) / linhas;
    const rol = Math.floor(t * 2 + sem * 7);
    const len = 0.25 + 0.6 * Math.abs(Math.sin((i + rol) * 2.3 + sem));
    const ind = ((i + rol) % 3) * 0.08;
    placaX(ctx, y, x1 + w * (0.08 + ind), x1 + w * Math.min(0.92, 0.08 + ind + len * 0.7), z - 1.2, z, cores[(i + rol) % cores.length]);
  }
}

// ---------- estação de trabalho (mesa com 2 monitores, encostada atrás do assento) ----------
// A mesa fica no quadrado (x,y); quem trabalha senta em (x, y+1) olhando para a mesa.
export function mesaTrabalho(x, y, dono, telaTipo, cor = '#e9e4dc') {
  const sem = x * 0.37 + y * 0.91;
  return item(x + 0.06, y + 0.14, x + 0.94, y + 0.9, 46, (ctx, t, mundo) => {
    const ligado = mundo.telaLigada(dono);
    for (const [lx, ly] of [[0.1, 0.18], [0.84, 0.18], [0.1, 0.8], [0.84, 0.8]]) box(ctx, x + lx, y + ly, 0.05, 0.05, 18, '#5b6270');
    box(ctx, x + 0.06, y + 0.14, 0.88, 0.76, 4, cor, 18);
    // monitores (tela virada para quem está sentado = para a frente da cena)
    for (const mx of [0.1, 0.52]) {
      box(ctx, x + mx + 0.15, y + 0.24, 0.06, 0.06, 6, '#2b2f3a', 22);
      box(ctx, x + mx, y + 0.2, 0.38, 0.05, 20, '#20242e', 27);
      tela(ctx, y + 0.25, x + mx + 0.02, x + mx + 0.36, 29, 45, telaTipo, ligado, t, sem + mx);
    }
    box(ctx, x + 0.3, y + 0.55, 0.4, 0.14, 1.5, '#cfd3da', 22);
    box(ctx, x + 0.78, y + 0.6, 0.08, 0.08, 6, '#ffffff', 22, { topo: '#6b3f22' });
  });
}

// ---------- assentos (o boneco sentado é desenhado junto com a cadeira) ----------
// olha: para onde a pessoa sentada olha: 'y-' (de costas p/ nós), 'x-', 'y+' (de frente), 'x+'
export function desenharCadeira(ctx, s, parte) {
  const { x, y, tipo, olha, cor } = s;
  const cx = x + 0.5, cy = y + 0.5;
  if (tipo === 'puff') {
    if (parte !== 'base') return;
    const [sx, sy] = P(cx, cy);
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(sx, sy, 22, 10, 0, 0, 7); ctx.fill();
    ctx.fillStyle = sh(cor, 0.75); ctx.beginPath(); ctx.ellipse(sx, sy - 6, 20, 11, 0, 0, 7); ctx.fill();
    ctx.fillStyle = cor; ctx.beginPath(); ctx.ellipse(sx, sy - 10, 17, 9, 0, 0, 7); ctx.fill();
    return;
  }
  const alturaAss = tipo === 'sofa' ? 10 : 12;
  if (parte === 'base') {
    if (tipo === 'escritorio') {
      const [sx, sy] = P(cx, cy);
      ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(sx, sy, 14, 7, 0, 0, 7); ctx.fill();
      box(ctx, cx - 0.04, cy - 0.04, 0.08, 0.08, 9, '#3a3f4b');
      box(ctx, cx - 0.24, cy - 0.24, 0.48, 0.48, 3, cor, 9);
    } else if (tipo === 'sofa') {
      box(ctx, x + 0.04, y + 0.12, 0.92, 0.8, 10, cor);
    } else {
      for (const [lx, ly] of [[0.25, 0.25], [0.7, 0.25], [0.25, 0.7], [0.7, 0.7]]) box(ctx, x + lx, y + ly, 0.05, 0.05, alturaAss, '#4a4f5a');
      box(ctx, x + 0.22, y + 0.22, 0.56, 0.56, 3, cor, alturaAss - 2);
    }
    return;
  }
  // encosto: 'atras' = desenhado antes do boneco, 'frente' = depois (cobre as costas)
  const enc = (tipo === 'sofa') ? { h: 22, z: 10, e: 0.18 } : { h: 16, z: 12, e: 0.08 };
  const ehAtras = (olha === 'y+' || olha === 'x+');
  if ((parte === 'encostoAtras') !== ehAtras) return;
  const m = tipo === 'sofa' ? 0.04 : 0.24, L = tipo === 'sofa' ? 0.92 : 0.52;
  if (olha === 'y+') box(ctx, x + m, y + (tipo === 'sofa' ? 0.12 : 0.22), L, enc.e, enc.h, cor, enc.z);
  if (olha === 'y-') box(ctx, x + m, y + (tipo === 'sofa' ? 0.74 : 0.7), L, enc.e, enc.h, cor, enc.z);
  if (olha === 'x+') box(ctx, x + (tipo === 'sofa' ? 0.04 : 0.22), y + m, enc.e, L, enc.h, cor, enc.z);
  if (olha === 'x-') box(ctx, x + (tipo === 'sofa' ? 0.78 : 0.7), y + m, enc.e, L, enc.h, cor, enc.z);
}
export const alturaAssento = s => s.tipo === 'puff' ? 8 : s.tipo === 'sofa' ? 10 : 12;

// ---------- móveis diversos ----------
export function planta(x, y, grande = false) {
  const s = grande ? 1.35 : 1;
  return item(x + 0.22, y + 0.22, x + 0.78, y + 0.78, 60 * s, ctx => {
    box(ctx, x + 0.28, y + 0.28, 0.44, 0.44, 16, '#f2efe8');
    box(ctx, x + 0.31, y + 0.31, 0.38, 0.38, 1, '#5a3d2b', 16, { semContorno: true });
    const [sx, sy] = P(x + 0.5, y + 0.5);
    const b = sy - 18;
    circulo(ctx, sx, b - 14 * s, 15 * s, '#2f7d46');
    circulo(ctx, sx - 9 * s, b - 22 * s, 10 * s, '#3c9a57');
    circulo(ctx, sx + 9 * s, b - 24 * s, 9 * s, '#47ad63');
    circulo(ctx, sx + 1, b - 34 * s, 8 * s, '#5cc277');
  });
}
export function estante(x1, y1, x2, y2, h = 64, cor = '#d9d2c3') {
  return item(x1, y1, x2, y2, h, ctx => {
    box(ctx, x1, y1, x2 - x1, y2 - y1, h, cor);
    const livros = ['#e8743b', '#3d7bf0', '#22b07d', '#f2b705', '#8a5cf6', '#e04f5f'];
    const frente = (x2 - x1) > (y2 - y1); // prateleira virada para +y
    for (let r = 0; r < 3; r++) {
      const z = 8 + r * (h - 10) / 3;
      if (frente) {
        for (let i = 0; i < 6; i++) {
          const a = x1 + 0.05 + i * (x2 - x1 - 0.1) / 6;
          placaX(ctx, y2, a, a + (x2 - x1 - 0.1) / 7, z, z + 11 + (i % 3) * 2, livros[(i + r) % 6]);
        }
      } else {
        for (let i = 0; i < 6; i++) {
          const a = y1 + 0.05 + i * (y2 - y1 - 0.1) / 6;
          placaY(ctx, x2, a, a + (y2 - y1 - 0.1) / 7, z, z + 11 + (i % 3) * 2, livros[(i + r + 2) % 6]);
        }
      }
    }
  });
}
export function arquivo(x1, y1, x2, y2, cor = '#9aa4b5') {
  return item(x1, y1, x2, y2, 40, ctx => {
    box(ctx, x1, y1, x2 - x1, y2 - y1, 40, cor);
    for (let k = 0; k < 3; k++) placaX(ctx, y2, x1 + 0.08, x2 - 0.08, 6 + k * 12, 7 + k * 12, sh(cor, 0.55));
  });
}
export function balcaoRecepcao(x1, y1, x2, y2) {
  return item(x1, y1, x2, y2, 30, (ctx, t) => {
    box(ctx, x1, y1, x2 - x1, y2 - y1, 26, '#f7f5f0');
    box(ctx, x1 - 0.04, y1 - 0.04, x2 - x1 + 0.08, y2 - y1 + 0.08, 3, '#12a4b8', 26);
    placaX(ctx, y2, x1 + 0.05, x2 - 0.05, 3, 5, '#12a4b8');
    textoX(ctx, 'KORA', (x1 + x2) / 2, y2, 15, 'bold 13px "Segoe UI"', '#0e7f90');
    // monitor da recepção (de costas para nós)
    box(ctx, (x1 + x2) / 2 + 0.6, y1 + 0.15, 0.36, 0.05, 16, '#20242e', 29);
  });
}
export function balcaoCafe(x1, y1, x2, y2) {
  return item(x1, y1, x2, y2, 56, (ctx, t) => {
    box(ctx, x1, y1, x2 - x1, y2 - y1, 26, '#2f3542');
    box(ctx, x1 - 0.03, y1 - 0.03, x2 - x1 + 0.06, y2 - y1 + 0.06, 3, '#b7895c', 26);
    textoX(ctx, 'CAFÉ', (x1 + x2) / 2, y2, 13, 'bold 11px "Segoe UI"', '#f2c879');
    // máquina de café
    box(ctx, x1 + 0.3, y1 + 0.1, 0.55, 0.45, 26, '#c9ced6', 29);
    placaX(ctx, y1 + 0.55, x1 + 0.4, x1 + 0.75, 36, 46, '#22262f');
    const vap = (t * 18) % 16;
    const [sx, sy] = P(x1 + 0.58, y1 + 0.5);
    ctx.fillStyle = `rgba(255,255,255,${0.5 - vap / 34})`;
    ctx.fillRect(sx - 2, sy - 60 - vap, 3, 3);
    // xícaras
    for (let i = 0; i < 4; i++) box(ctx, x1 + 1.2 + i * 0.35, y1 + 0.35, 0.12, 0.12, 6, '#ffffff', 29, { topo: '#7a4a2a' });
    // pote de frutas
    const [fx, fy] = P(x2 - 0.5, y1 + 0.4);
    circulo(ctx, fx, fy - 33, 5, '#e04f5f'); circulo(ctx, fx + 6, fy - 32, 5, '#f2b705'); circulo(ctx, fx + 3, fy - 37, 4, '#7cc34a');
  });
}
export function pingPong(x1, y1, x2, y2) {
  return item(x1, y1, x2, y2, 30, (ctx, t) => {
    for (const [lx, ly] of [[0.15, 0.15], [x2 - x1 - 0.2, 0.15], [0.15, y2 - y1 - 0.2], [x2 - x1 - 0.2, y2 - y1 - 0.2]])
      box(ctx, x1 + lx, y1 + ly, 0.06, 0.06, 18, '#3a3f4b');
    box(ctx, x1, y1, x2 - x1, y2 - y1, 3, '#1f6fb2', 18);
    const xm = (x1 + x2) / 2;
    poly(ctx, [up(P(x1, (y1 + y2) / 2), 21), up(P(x2, (y1 + y2) / 2), 21)], null, '#ffffff', 1.5);
    poly(ctx, [up(P(x1 + 0.03, y1 + 0.03), 21), up(P(x2 - 0.03, y1 + 0.03), 21), up(P(x2 - 0.03, y2 - 0.03), 21), up(P(x1 + 0.03, y2 - 0.03), 21)], null, '#ffffff', 1.2);
    box(ctx, xm - 0.02, y1, 0.04, y2 - y1, 7, '#f1f1f1', 21, { alpha: 0.85 });
  });
}
export function arcade(x, y) {
  return item(x + 0.15, y + 0.12, x + 0.85, y + 0.85, 70, (ctx, t) => {
    box(ctx, x + 0.15, y + 0.12, 0.7, 0.73, 66, '#5b2a86');
    placaX(ctx, y + 0.85, x + 0.22, x + 0.78, 38, 58, '#0b0f1e');
    const cores = ['#ff4fd8', '#4cc9f0', '#ffd166'];
    for (let i = 0; i < 3; i++) {
      const fx = x + 0.3 + ((t * 0.3 + i * 0.33) % 1) * 0.4;
      placaX(ctx, y + 0.85, fx, fx + 0.06, 42 + i * 5, 46 + i * 5, cores[i]);
    }
    box(ctx, x + 0.2, y + 0.7, 0.6, 0.15, 4, '#2a1440', 30);
    textoX(ctx, 'ARCADE', x + 0.5, y + 0.85, 62, 'bold 7px "Segoe UI"', '#ffd166');
  });
}
export function mesaGrande(x1, y1, x2, y2, cor = '#6b4a33', h = 18) {
  return item(x1, y1, x2, y2, h + 4, ctx => {
    box(ctx, x1 + 0.4, y1 + 0.3, 0.1, y2 - y1 - 0.6, h, '#3a3f4b');
    box(ctx, x2 - 0.5, y1 + 0.3, 0.1, y2 - y1 - 0.6, h, '#3a3f4b');
    box(ctx, x1, y1, x2 - x1, y2 - y1, 4, cor, h);
  });
}
export function mesaCentro(x1, y1, x2, y2) {
  return item(x1, y1, x2, y2, 14, ctx => {
    box(ctx, x1, y1, x2 - x1, y2 - y1, 12, '#ffffff', 0, { topo: '#e9e2d6' });
    box(ctx, x1 + 0.2, y1 + 0.2, 0.18, 0.18, 4, '#12a4b8', 12);
  });
}
export function sofaEspera(x1, y1, x2, y2, cor) {
  // sofá encostado na parede da esquerda, virado para +x
  return item(x1, y1, x2, y2, 24, ctx => {
    box(ctx, x1, y1, x2 - x1, y2 - y1, 10, cor);
    box(ctx, x1, y1, 0.16, y2 - y1, 24, cor, 0);
    box(ctx, x1, y1, x2 - x1, 0.14, 18, cor);
    box(ctx, x1, y2 - 0.14, x2 - x1, 0.14, 18, cor);
  });
}
export function cofre(x, y) {
  return item(x + 0.12, y + 0.12, x + 0.88, y + 0.88, 34, ctx => {
    box(ctx, x + 0.12, y + 0.12, 0.76, 0.76, 34, '#4a5568');
    placaX(ctx, y + 0.88, x + 0.2, x + 0.8, 4, 30, '#566275', '#2d3441');
    const [sx, sy] = P(x + 0.5, y + 0.88);
    circulo(ctx, sx, sy - 17, 3.5, '#f2c879');
  });
}
export function impressora(x, y) {
  return item(x + 0.15, y + 0.2, x + 0.85, y + 0.8, 30, ctx => {
    box(ctx, x + 0.15, y + 0.2, 0.7, 0.6, 20, '#d5d9e0');
    box(ctx, x + 0.2, y + 0.25, 0.6, 0.45, 8, '#3a3f4b', 20);
    box(ctx, x + 0.3, y + 0.62, 0.4, 0.2, 1, '#ffffff', 12);
  });
}
export function estudioVideo(x, y) {
  // luz de anel + câmera no tripé (canto de gravação do Marketing)
  return item(x + 0.3, y + 0.3, x + 0.7, y + 0.7, 80, (ctx, t) => {
    box(ctx, x + 0.47, y + 0.47, 0.06, 0.06, 60, '#2b2f3a');
    const [sx, sy] = P(x + 0.5, y + 0.5);
    ctx.strokeStyle = 'rgba(255,241,184,.35)'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.ellipse(sx, sy - 70, 11, 13, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#fff7e0'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.ellipse(sx, sy - 70, 11, 13, 0, 0, 7); ctx.stroke();
    box(ctx, x + 0.44, y + 0.62, 0.14, 0.08, 7, '#111', 54);
  });
}
export function tripe(x, y) {
  return item(x + 0.3, y + 0.3, x + 0.7, y + 0.7, 50, ctx => {
    const [sx, sy] = P(x + 0.5, y + 0.5);
    ctx.strokeStyle = '#2b2f3a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(sx, sy - 34); ctx.lineTo(sx - 8, sy); ctx.moveTo(sx, sy - 34); ctx.lineTo(sx + 8, sy);
    ctx.moveTo(sx, sy - 34); ctx.lineTo(sx, sy + 3); ctx.stroke();
    box(ctx, x + 0.38, y + 0.42, 0.24, 0.16, 10, '#1b1b1f', 34);
    placaX(ctx, y + 0.58, x + 0.42, x + 0.5, 37, 42, '#3d7bf0');
  });
}

// ---------- reforma ----------
export function cone(x, y) {
  return item(x + 0.3, y + 0.3, x + 0.7, y + 0.7, 28, ctx => {
    box(ctx, x + 0.3, y + 0.3, 0.4, 0.4, 3, '#222');
    const [sx, sy] = P(x + 0.5, y + 0.5);
    ctx.fillStyle = '#ff7a1a';
    ctx.beginPath(); ctx.moveTo(sx - 8, sy - 3); ctx.lineTo(sx + 8, sy - 3); ctx.lineTo(sx, sy - 27); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(sx - 4, sy - 16, 8, 3);
  }, { bloqueia: false });
}
export function andaime(x1, y1, x2, y2) {
  return item(x1, y1, x2, y2, 84, ctx => {
    for (const [px, py] of [[x1, y1], [x2 - 0.1, y1], [x1, y2 - 0.1], [x2 - 0.1, y2 - 0.1]]) box(ctx, px, py, 0.1, 0.1, 80, '#9aa3ad');
    box(ctx, x1, y1, x2 - x1, y2 - y1, 4, '#c89b5a', 38);
    box(ctx, x1, y1, x2 - x1, y2 - y1, 4, '#c89b5a', 76);
    box(ctx, x1 + 0.2, y1 + 0.2, 0.3, 0.3, 10, '#e9e9e9', 80);
  }, { bloqueia: false });
}
export function escada(x, y) {
  return item(x + 0.2, y + 0.4, x + 0.85, y + 0.6, 66, ctx => {
    box(ctx, x + 0.2, y + 0.45, 0.08, 0.08, 64, '#c0c4ca');
    box(ctx, x + 0.75, y + 0.45, 0.08, 0.08, 64, '#c0c4ca');
    for (let k = 1; k < 6; k++) box(ctx, x + 0.2, y + 0.47, 0.63, 0.04, 2, '#c0c4ca', k * 11);
  }, { bloqueia: false });
}
export function baldes(x, y) {
  return item(x + 0.15, y + 0.15, x + 0.85, y + 0.85, 14, ctx => {
    box(ctx, x + 0.15, y + 0.2, 0.3, 0.3, 13, '#e9e9e9', 0, { topo: '#3d7bf0' });
    box(ctx, x + 0.5, y + 0.45, 0.3, 0.3, 13, '#e9e9e9', 0, { topo: '#ff7a45' });
  }, { bloqueia: false });
}
export function tabuas(x1, y1, x2, y2) {
  return item(x1, y1, x2, y2, 16, ctx => {
    for (let k = 0; k < 4; k++) box(ctx, x1, y1 + k * 0.04, x2 - x1, (y2 - y1) - 0.12, 4, '#b9884e', k * 4);
  }, { bloqueia: false });
}
export function barreira(x1, y1, x2, y2) {
  // cavaletes com fita zebrada fechando a porta do setor em reforma
  return item(x1, y1, x2, y2, 30, ctx => {
    box(ctx, x1, y1, 0.08, y2 - y1, 26, '#ff7a1a');
    box(ctx, x2 - 0.08, y1, 0.08, y2 - y1, 26, '#ff7a1a');
    const n = 8;
    for (let i = 0; i < n; i++) {
      const a = x1 + (x2 - x1) * i / n;
      box(ctx, a, (y1 + y2) / 2 - 0.02, (x2 - x1) / n, 0.04, 6, i % 2 ? '#1f1f1f' : '#f4c430', 18, { semContorno: true });
    }
  }, { bloqueia: false });
}
