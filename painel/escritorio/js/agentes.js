// Comportamento dos bonecos: ir para a mesa quando há trabalho, descansar no
// lounge quando estão livres e nunca ocupar o mesmo quadrado que outro boneco.
import { AGENTES, MENSAGEIRO } from './config.js';
import { ASSENTOS, PONTOS, assentoPorId, andavel, temParede, chave, salaDe } from './mapa.js';
import { acharCaminho } from './caminho.js';

const VELOCIDADE = 2.0;        // quadrados por segundo
const ESPERA_REPLANEJAR = 0.6; // s parado esperando alguém sair da frente

function gerador(semente) {
  let s = (semente >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

const ACOES_DEMO = {
  videos: ['renderizando vídeo', 'cortando cenas', 'gerando legendas'],
  site: ['editando página', 'publicando o site', 'ajustando textos'],
  leads: ['buscando contatos', 'filtrando CNPJs', 'montando lista'],
  disparo: ['enviando e-mails', 'conferindo respostas', 'aquecendo envio'],
  financeiro: ['conferindo painel', 'fechando relatório', 'lendo planilha'],
  projetos: ['programando', 'testando o escritório', 'revisando código'],
  adm: ['organizando tarefas', 'lendo arquivos', 'atualizando agenda'],
};

// Quadrado ao lado de uma mesa onde o mensageiro para para entregar algo
function pontoDeEntrega(assento) {
  for (const [vx, vy] of [[1, 0], [-1, 0], [0, 1]]) {
    const x = assento.x + vx, y = assento.y + vy;
    if (andavel(x, y) && !temParede(assento.x, assento.y, x, y)) return { x, y };
  }
  return null;
}

class Boneco {
  constructor(cfg, mundo, inicio) {
    Object.assign(this, { id: cfg.id, nome: cfg.nome, visual: cfg.visual, setor: cfg.setor, fixo: !!cfg.fixo, chefe: !!cfg.chefe });
    this.mundo = mundo;
    this.casa = cfg.assento ? assentoPorId(cfg.assento) : null;
    const pos = this.casa || inicio;
    this.tx = pos.x; this.ty = pos.y;
    this.x = pos.x + 0.5; this.y = pos.y + 0.5;
    this.rota = []; this.prox = null;
    this.objetivo = null;    // { tipo: 'assento'|'pe', assento?, ponto?, x, y, acao, ficar }
    this.sentadoEm = null;
    this.parado = 0;         // tempo restante no lugar atual
    this.espera = 0; this.travado = 0; this.travadoMax = 0; this.distancia = 0;
    this.virado = 'frente'; this.eixo = 'y';
    this.texto = '';
    mundo.reservar(chave(this.tx, this.ty), this.id);
    if (this.casa) { this.sentar(this.casa); }
  }

  get emMovimento() { return !!this.prox; }

  sentar(a) {
    this.sentadoEm = a; a.ocupante = this.id;
    this.virado = (a.olha === 'y+' || a.olha === 'x+') ? 'frente' : 'costas';
    this.eixo = a.olha[0];
  }
  levantar() {
    if (this.sentadoEm) { if (this.sentadoEm.ocupante === this.id) this.sentadoEm.ocupante = null; this.sentadoEm = null; }
  }
  soltarObjetivo() {
    const o = this.objetivo;
    if (!o) return;
    if (o.assento && o.assento.ocupante === this.id && this.sentadoEm !== o.assento) o.assento.ocupante = null;
    if (o.ponto && this.mundo.pontos.get(o.ponto.id) === this.id) this.mundo.pontos.delete(o.ponto.id);
    this.objetivo = null;
  }
  irPara(obj) {
    this.soltarObjetivo();
    this.objetivo = obj;
    if (obj.assento) obj.assento.ocupante = this.id;
    if (obj.ponto) this.mundo.pontos.set(obj.ponto.id, this.id);
    if (this.sentadoEm && this.sentadoEm !== obj.assento) this.levantar();
    this.rota = acharCaminho(this.tx, this.ty, obj.x, obj.y) || [];
    if (!this.rota.length && !(this.tx === obj.x && this.ty === obj.y)) this.soltarObjetivo();
  }
  chegou() { return this.objetivo && !this.prox && this.tx === this.objetivo.x && this.ty === this.objetivo.y; }

  decidir() {
    const m = this.mundo;
    if (this.fixo) return;
    const est = m.estadoDe(this.id);
    if (this.id === MENSAGEIRO.id) {
      if (this.objetivo && !this.chegou()) return;
      if (this.parado > 0) return;
      const destino = m.proximaEntrega(this) ;
      if (destino) { this.irPara(destino); this.parado = 2.5 + m.rand() * 2; }
      return;
    }
    if (est.estado !== 'livre') {
      if (!this.objetivo || this.objetivo.assento !== this.casa) {
        this.irPara({ tipo: 'assento', assento: this.casa, x: this.casa.x, y: this.casa.y, acao: 'indo para a mesa' });
      }
      return;
    }
    // livre: fica um tempo onde está e depois escolhe outro lugar
    if (this.objetivo && !this.chegou()) return;
    if (this.parado > 0) return;
    const r = m.rand();
    if (r < 0.65) {
      const opcoes = PONTOS.filter(p => !m.pontos.has(p.id) && (p.tipo === 'pe' || !assentoPorId(p.assento).ocupante));
      if (opcoes.length) {
        const p = opcoes[Math.floor(m.rand() * opcoes.length)];
        const a = p.tipo === 'assento' ? assentoPorId(p.assento) : null;
        this.irPara({ tipo: p.tipo, ponto: p, assento: a, x: a ? a.x : p.x, y: a ? a.y : p.y, acao: p.acao, olha: p.olha });
        this.parado = 10 + m.rand() * 14;
        return;
      }
    }
    this.irPara({ tipo: 'assento', assento: this.casa, x: this.casa.x, y: this.casa.y, acao: 'na mesa' });
    this.parado = 8 + m.rand() * 10;
  }

  replanejar() {
    const m = this.mundo;
    const o = this.objetivo;
    if (!o) { this.rota = []; return; }
    // se o próximo passo já é o destino e tem alguém parado nele, desiste desse destino
    if (this.rota.length === 1) { this.soltarObjetivo(); this.rota = []; this.parado = 0.5; return; }
    const evitar = new Set();
    for (const [k, dono] of m.reservas) if (dono !== this.id) evitar.add(k);
    evitar.delete(chave(o.x, o.y));
    const nova = acharCaminho(this.tx, this.ty, o.x, o.y, evitar);
    if (nova && nova.length) { this.rota = nova; return; }
    // sem saída: dá um passo para o lado para destravar o corredor
    const lados = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([vx, vy]) => [this.tx + vx, this.ty + vy])
      .filter(([x, y]) => andavel(x, y) && !temParede(this.tx, this.ty, x, y) && !m.reservas.has(chave(x, y)));
    if (lados.length) {
      const l = lados[Math.floor(m.rand() * lados.length)];
      this.rota = [l, ...(acharCaminho(l[0], l[1], o.x, o.y) || [])];
    }
  }

  atualizar(dt) {
    const m = this.mundo;
    if (this.parado > 0 && (!this.objetivo || this.chegou())) this.parado -= dt;
    this.decidir();

    if (this.prox) {
      const [nx, ny] = this.prox;
      const cx = nx + 0.5, cy = ny + 0.5;
      const dx = cx - this.x, dy = cy - this.y, d = Math.hypot(dx, dy), passo = VELOCIDADE * dt;
      if (d <= passo) {
        m.liberar(chave(this.tx, this.ty), this.id);
        this.x = cx; this.y = cy; this.tx = nx; this.ty = ny; this.prox = null; this.distancia += 1;
      } else { this.x += dx / d * passo; this.y += dy / d * passo; }
      this.travado = 0;
    } else if (this.rota.length) {
      const [nx, ny] = this.rota[0];
      const k = chave(nx, ny);
      const dono = m.reservas.get(k);
      if (!dono || dono === this.id) {
        if (this.sentadoEm) this.levantar();
        m.reservar(k, this.id);
        this.rota.shift(); this.prox = [nx, ny]; this.espera = 0;
        const vx = nx - this.tx, vy = ny - this.ty;
        this.virado = (vx > 0 || vy > 0) ? 'frente' : 'costas';
        this.eixo = vx !== 0 ? 'x' : 'y';
      } else {
        this.espera += dt; this.travado += dt;
        this.travadoMax = Math.max(this.travadoMax, this.travado);
        if (this.espera > ESPERA_REPLANEJAR) { this.espera = 0; this.replanejar(); }
      }
    } else if (this.chegou()) {
      const o = this.objetivo;
      if (o.assento && !this.sentadoEm) this.sentar(o.assento);
      if (o.tipo === 'pe' && o.olha) { this.virado = (o.olha === 'y+' || o.olha === 'x+') ? 'frente' : 'costas'; this.eixo = o.olha[0]; }
      if (o.entregaPara) { const alvo = m.bonecos.find(b => b.id === o.entregaPara); if (alvo) { this.virado = alvo.x > this.x || alvo.y > this.y ? 'frente' : 'costas'; this.eixo = Math.abs(alvo.x - this.x) > Math.abs(alvo.y - this.y) ? 'x' : 'y'; } }
      this.travado = 0;
    } else {
      this.travado = 0;
    }
    this.texto = this.calcularTexto();
  }

  get digitando() {
    return this.sentadoEm && this.sentadoEm === this.casa && this.mundo.estadoDe(this.id).estado === 'trabalhando';
  }

  calcularTexto() {
    const m = this.mundo, est = m.estadoDe(this.id);
    if (this.chefe) {
      const n = m.bonecos.filter(b => m.estadoDe(b.id).estado === 'aguardando').length;
      return n ? `${n} ${n > 1 ? 'tarefas esperando' : 'tarefa esperando'} você` : 'no comando';
    }
    if (this.id === 'recepcao') return m.modoDemo ? 'recebendo visitas' : 'de olho no escritório';
    if (this.id === MENSAGEIRO.id) return this.prox ? 'levando tarefa' : 'entregando';
    if (est.estado === 'trabalhando') return this.sentadoEm === this.casa ? est.acao : 'indo trabalhar';
    if (est.estado === 'aguardando') return this.sentadoEm === this.casa ? 'aguardando você' : 'voltando p/ a mesa';
    if (this.prox || this.rota.length) return 'andando';
    if (this.objetivo) return this.objetivo.acao || 'livre';
    return 'livre';
  }
}

export class Mundo {
  constructor({ semente = Date.now() } = {}) {
    this.rand = gerador(semente);
    this.agora = 0;
    this.modoDemo = true;
    this.reservas = new Map();  // "x,y" -> id do boneco
    this.pontos = new Map();    // id do ponto -> id do boneco
    this.estados = new Map();   // id -> { estado, acao, ate }
    this.entregas = [];         // fila de ids de agentes que receberam tarefa nova
    for (const a of ASSENTOS) a.ocupante = null;
    this.bonecos = AGENTES.map(c => new Boneco(c, this));
    this.bonecos.push(new Boneco(MENSAGEIRO, this, { x: 18, y: 8 }));
    for (const b of this.bonecos) if (!b.fixo && b.casa) this.estados.set(b.id, { estado: 'livre', acao: '', ate: 3 + this.rand() * 10 });
  }

  reservar(k, id) { this.reservas.set(k, id); }
  liberar(k, id) { if (this.reservas.get(k) === id) this.reservas.delete(k); }

  estadoDe(id) { return this.estados.get(id) || { estado: 'livre', acao: '' }; }
  telaLigada(dono) {
    const b = this.bonecos.find(x => x.id === dono);
    return !!b && b.sentadoEm === b.casa && this.estadoDe(dono).estado !== 'livre';
  }

  // Recebe do servidor o estado real dos agentes do Claude Code
  aplicarAoVivo(lista) {
    this.modoDemo = false;
    for (const e of lista) {
      const antes = this.estadoDe(e.id).estado;
      this.estados.set(e.id, { estado: e.estado, acao: e.acao || '' });
      if (e.estado === 'trabalhando' && antes !== 'trabalhando') this.entregas.push(e.id);
    }
  }

  proximaEntrega(mens) {
    let alvo = null;
    while (this.entregas.length && !alvo) {
      const id = this.entregas.shift();
      const b = this.bonecos.find(x => x.id === id);
      if (b && b.casa) alvo = b;
    }
    if (!alvo) {
      const cand = this.bonecos.filter(b => b.casa && !b.fixo);
      alvo = cand[Math.floor(this.rand() * cand.length)];
    }
    const p = pontoDeEntrega(alvo.casa);
    if (!p || this.reservas.has(chave(p.x, p.y))) return null;
    return { tipo: 'pe', x: p.x, y: p.y, acao: 'entregando', entregaPara: alvo.id };
  }

  simular(dt) {
    for (const [id, e] of this.estados) {
      e.ate -= dt;
      if (e.ate > 0) continue;
      const r = this.rand();
      const estado = r < 0.55 ? 'trabalhando' : r < 0.9 ? 'livre' : 'aguardando';
      const acoes = ACOES_DEMO[id] || ['trabalhando'];
      if (estado === 'trabalhando' && e.estado !== 'trabalhando') this.entregas.push(id);
      Object.assign(e, { estado, acao: acoes[Math.floor(this.rand() * acoes.length)], ate: 15 + this.rand() * 30 });
    }
  }

  atualizar(dt) {
    this.agora += dt;
    if (this.modoDemo) this.simular(dt);
    for (const b of this.bonecos) b.atualizar(dt);
  }

  salaDoBoneco(b) { return salaDe(Math.floor(b.x), Math.floor(b.y)); }
}
