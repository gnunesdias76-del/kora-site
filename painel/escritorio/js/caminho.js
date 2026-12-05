// Busca de caminho (A*) na grade de quadrados, respeitando paredes, portas e móveis.
// Só anda em 4 direções: assim o boneco nunca "corta quina" de parede ou de móvel.
import { andavel, temParede, chave } from './mapa.js';

const VIZ = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// evitar: Set de chaves "x,y" que devem ser evitadas (ex.: quadrado ocupado por outro boneco)
export function acharCaminho(ox, oy, dx, dy, evitar = null) {
  if (ox === dx && oy === dy) return [];
  const passa = (x, y) => (x === dx && y === dy) || (andavel(x, y) && !(evitar && evitar.has(chave(x, y))));
  const h = (x, y) => Math.abs(x - dx) + Math.abs(y - dy);
  const aberto = [{ x: ox, y: oy, g: 0, f: h(ox, oy) }];
  const veio = new Map(), custo = new Map([[chave(ox, oy), 0]]);
  let passos = 0;
  while (aberto.length && passos++ < 6000) {
    let mi = 0;
    for (let i = 1; i < aberto.length; i++) if (aberto[i].f < aberto[mi].f) mi = i;
    const c = aberto.splice(mi, 1)[0];
    if (c.x === dx && c.y === dy) {
      const rota = [];
      let k = chave(dx, dy);
      while (veio.has(k)) { const [x, y] = k.split(',').map(Number); rota.unshift([x, y]); k = veio.get(k); }
      return rota;
    }
    for (const [vx, vy] of VIZ) {
      const nx = c.x + vx, ny = c.y + vy;
      if (!passa(nx, ny) || temParede(c.x, c.y, nx, ny)) continue;
      const g = c.g + 1, k = chave(nx, ny);
      if (g < (custo.get(k) ?? Infinity)) {
        custo.set(k, g); veio.set(k, chave(c.x, c.y));
        aberto.push({ x: nx, y: ny, g, f: g + h(nx, ny) });
      }
    }
  }
  return null; // sem caminho
}
