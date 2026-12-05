// Equipe do Escritório KORA.
// "chaves": palavras que, se aparecerem na pasta ou no alvo da ferramenta usada pelo
// Claude Code, fazem esse agente "trabalhar" ao vivo. A primeira que bater vence.
// Para criar um agente novo: copie um bloco, mude id/nome/assento e as chaves.
export const AGENTES = [
  { id: 'videos', nome: 'Agente de Vídeos', setor: 'Marketing', assento: 'mkt1',
    visual: { camisa: '#ff7a45', calca: '#2b3242', cabelo: '#3a2a1e', estilo: 'curto', extra: 'headset' },
    chaves: ['openmontage', 'videos prontos', 'elevenlabs', 'rea-video', '.mp4'] },
  { id: 'site', nome: 'Agente do Site', setor: 'Marketing', assento: 'mkt2',
    visual: { camisa: '#ffb347', calca: '#34405a', cabelo: '#c9a24a', estilo: 'longo', extra: 'oculos' },
    chaves: ['kora-site', 'novo projeto', 'sistemakora'] },
  { id: 'leads', nome: 'Pescador de Leads', setor: 'Comercial', assento: 'com1',
    visual: { camisa: '#22b07d', calca: '#2b3242', cabelo: '#1d1d1d', estilo: 'cacheado' },
    chaves: ['\\cnpj', '/cnpj', 'pescador', 'leads'] },
  { id: 'disparo', nome: 'Agente de Disparo', setor: 'Comercial', assento: 'com2',
    visual: { camisa: '#3fcf8e', calca: '#3a3f4b', cabelo: '#6b3b22', estilo: 'coque', extra: 'headset' },
    chaves: ['disparo', 'gmail', 'e-mail'] },
  { id: 'financeiro', nome: 'Agente Financeiro', setor: 'Financeiro', assento: 'fin1',
    visual: { camisa: '#3d7bf0', calca: '#22283a', cabelo: '#2a2a2a', estilo: 'careca', extra: 'gravata' },
    chaves: ['painel', 'financeiro', 'planilha', '.xlsx'] },
  { id: 'projetos', nome: 'Agente de Projetos', setor: 'Administrativo', assento: 'adm2',
    visual: { camisa: '#8a5cf6', calca: '#2b3242', cabelo: '#5a3a1a', estilo: 'curto', extra: 'oculos' },
    chaves: ['escritorio-kora'] },
  { id: 'adm', nome: 'Agente Administrativo', setor: 'Administrativo', assento: 'adm1', padrao: true,
    visual: { camisa: '#b18cf7', calca: '#34405a', cabelo: '#2b1b12', estilo: 'longo' },
    chaves: [] },
  { id: 'recepcao', nome: 'Recepcionista', setor: 'Recepção', assento: 'rec1', fixo: true,
    visual: { camisa: '#12a4b8', calca: '#2b3242', cabelo: '#2b1b12', estilo: 'coque', extra: 'headset' },
    chaves: [] },
  { id: 'voce', nome: 'Você', setor: 'Sua Sala', assento: 'ceo', fixo: true, chefe: true,
    visual: { camisa: '#1c2c4c', calca: '#151a26', cabelo: '#2a1a10', estilo: 'curto', extra: 'gravata' },
    chaves: [] },
];

// Quando o escritório é aberto pelo site (painel), ele busca os status ao vivo aqui.
// Fica vazio até o servidor do CRM existir; aí vira 'https://crm.sistemakora.com.br/escritorio/estado'.
export const RELAY = { url: 'https://crm.sistemakora.com.br/escritorio/estado' };

// Mensageiro: anda pelo escritório levando tarefas de um setor para outro.
export const MENSAGEIRO = { id: 'mensageiro', nome: 'Mensageiro', setor: 'Corredor',
  visual: { camisa: '#e04f5f', calca: '#2b3242', cabelo: '#3a2414', estilo: 'curto', extra: 'cracha' } };

// O que aparece no balão conforme a ferramenta que o Claude Code está usando.
export function acaoDaFerramenta(nome = '') {
  const n = nome.toLowerCase();
  if (/^(edit|write|multiedit|notebookedit)$/.test(n)) return 'editando arquivos';
  if (/^(read|glob|grep|ls)$/.test(n)) return 'lendo arquivos';
  if (/^(bash|powershell)$/.test(n)) return 'rodando comandos';
  if (/^(websearch|webfetch)$/.test(n)) return 'pesquisando na web';
  if (n === 'agent' || n === 'task') return 'chamou um ajudante';
  if (n.includes('browser') || n.includes('chrome')) return 'usando o navegador';
  if (n.includes('gmail')) return 'cuidando dos e-mails';
  if (n.includes('drive')) return 'mexendo no Drive';
  if (n.includes('terminal')) return 'usando o terminal';
  return 'trabalhando';
}
