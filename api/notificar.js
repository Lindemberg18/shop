/* Viana Construção — envio de notificações push do aplicativo.
   Segredos só em variáveis de ambiente da Vercel, nunca na página. */
const crypto = require('crypto');

const DB = 'https://curso-d5596.firebaseio.com';
const ADMIN_UID = 'BYVAnmMkwNbp9gM8vXpiVDY3ZBv1';

function b64u(buf) { return Buffer.from(buf).toString('base64url'); }
function fromB64u(s) { return Buffer.from(String(s || ''), 'base64url'); }

async function jfetch(url, opts) {
  const r = await fetch(url, opts);
  const t = await r.text();
  let j = null; try { j = JSON.parse(t); } catch (e) {}
  return { status: r.status, json: j, text: t };
}

async function verificarRemetente(idToken) {
  if (!idToken) return null;
  const key = process.env.VC_FIREBASE_API_KEY;
  const r = await jfetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + key, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken })
  });
  const u = r.json && r.json.users && r.json.users[0];
  return u ? u.localId : null;
}

let roboToken = null, roboExpira = 0;
async function tokenRobo() {
  if (roboToken && Date.now() < roboExpira - 60000) return roboToken;
  const key = process.env.VC_FIREBASE_API_KEY;
  const r = await jfetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + key, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: process.env.VC_PUSH_ROBOT_EMAIL, password: process.env.VC_PUSH_ROBOT_PASSWORD, returnSecureToken: true })
  });
  if (!r.json || !r.json.idToken) throw new Error('robo-login');
  roboToken = r.json.idToken;
  roboExpira = Date.now() + (parseInt(r.json.expiresIn || '3600', 10) * 1000);
  return roboToken;
}

function vapidJwt(audience) {
  const pub = fromB64u(process.env.VC_VAPID_PUBLIC);
  const priv = crypto.createPrivateKey({
    key: { kty: 'EC', crv: 'P-256', x: b64u(pub.subarray(1, 33)), y: b64u(pub.subarray(33, 65)), d: process.env.VC_VAPID_PRIVATE },
    format: 'jwk'
  });
  const header = b64u(JSON.stringify({ typ: 'JWT', alg: 'ES256' }));
  const payload = b64u(JSON.stringify({
    aud: audience, exp: Math.floor(Date.now() / 1000) + 12 * 3600,
    sub: 'mailto:consertteresina@gmail.com'
  }));
  const dados = header + '.' + payload;
  const sig = crypto.sign('sha256', Buffer.from(dados), { key: priv, dsaEncoding: 'ieee-p1363' });
  return dados + '.' + b64u(sig);
}

/* Criptografia Web Push aes128gcm (RFC 8291), sem biblioteca externa. */
function criptografar(sub, texto) {
  const uaPublic = fromB64u(sub.p256dh);
  const authSecret = fromB64u(sub.auth);
  const ecdh = crypto.createECDH('prime256v1');
  ecdh.generateKeys();
  const asPublic = ecdh.getPublicKey();
  const segredo = ecdh.computeSecret(uaPublic);
  const salt = crypto.randomBytes(16);
  const info = Buffer.concat([Buffer.from('WebPush: info\0'), uaPublic, asPublic]);
  const ikm = Buffer.from(crypto.hkdfSync('sha256', segredo, authSecret, info, 32));
  const cek = Buffer.from(crypto.hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: aes128gcm\0'), 16));
  const nonce = Buffer.from(crypto.hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: nonce\0'), 12));
  const claro = Buffer.concat([Buffer.from(texto, 'utf8'), Buffer.from([2])]);
  const cipher = crypto.createCipheriv('aes-128-gcm', cek, nonce);
  const cifrado = Buffer.concat([cipher.update(claro), cipher.final(), cipher.getAuthTag()]);
  const cab = Buffer.alloc(16 + 4 + 1 + asPublic.length);
  salt.copy(cab, 0); cab.writeUInt32BE(4096, 16); cab[20] = asPublic.length; asPublic.copy(cab, 21);
  return Buffer.concat([cab, cifrado]);
}

async function enviarPush(sub, payload) {
  const url = new URL(sub.endpoint);
  const corpo = criptografar(sub, JSON.stringify(payload));
  const r = await fetch(sub.endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Encoding': 'aes128gcm',
      'TTL': '86400', 'Urgency': 'high',
      'Authorization': 'vapid t=' + vapidJwt(url.origin) + ', k=' + process.env.VC_VAPID_PUBLIC
    },
    body: corpo
  });
  return r.status;
}

const TEXTOS = {
  'interesse-mapa': { titulo: 'Cliente interessado no mapa', corpo: 'Tem cliente no mapa interessado no seu serviço. Abra o aplicativo da Viana Construção.' },
  'pedido-novo': { titulo: 'Novo pedido', corpo: 'Chegou um pedido novo no aplicativo da Viana Construção.' },
  'mensagem': { titulo: 'Nova mensagem', corpo: 'Você recebeu uma mensagem no chat da Viana Construção.' },
  'visita-confirmada': { titulo: 'Visita confirmada', corpo: 'Sua visita foi confirmada. Abra o aplicativo para ver os detalhes.' },
  'pix': { titulo: 'Pagamento informado', corpo: 'Houve uma atualização de pagamento da visita. Abra o aplicativo para conferir.' },
  'profissional-entrou': { titulo: 'Profissional no chat', corpo: 'O profissional entrou no chat para atender você. Abra o aplicativo da Viana Construção.' },
  'cliente-cancelou': { titulo: 'Cliente cancelou a solicitação', corpo: 'O cliente cancelou aquela solicitação do mapa. A conversa e o seu cadastro continuam no aplicativo.' },
  'profissional-indisponivel': { titulo: 'Profissional indisponível', corpo: 'O profissional que você viu no mapa ficou indisponível agora. Abra o mapa e escolha outro profissional para atender você.' },
  'conversa-nova': { titulo: 'Nova conversa', corpo: 'Uma conversa nova começou no aplicativo da Viana Construção.' },
  'cadastro-profissional': { titulo: 'Novo profissional cadastrado', corpo: 'Um profissional novo se cadastrou e aguarda aprovação.' },
  'visita-nova': { titulo: 'Nova visita', corpo: 'Uma visita foi solicitada no aplicativo da Viana Construção.' },
  'solicitacao-cancelada': { titulo: 'Solicitação cancelada', corpo: 'Uma solicitação foi cancelada no aplicativo da Viana Construção.' },
  'pedido-aceito': { titulo: 'Profissional confirmado', corpo: 'O profissional aceitou seu pedido. Abra o aplicativo para ver a rota e a visita.' },
  'profissional-trocado': { titulo: 'Pedido passado ao próximo profissional', corpo: 'Como ninguém aceitou em 30 minutos, o pedido foi para o próximo profissional disponível. Abra o aplicativo para acompanhar.' },
  'agendamento-novo': { titulo: '🗓️ Novo agendamento confirmado', corpo: 'Chegou um agendamento confirmado pelo link. Toque para abrir o painel.' },
  'agendamento-retroativo': { titulo: '🗓️ Agendamento registrado no histórico', corpo: 'Um agendamento anterior entrou no histórico do painel.' },
  'teste': { titulo: 'Notificações ativadas', corpo: 'Pronto: o aplicativo da Viana Construção vai avisar você aqui.' }
};

/* Administrador recebe cópia de TODO pedido online, mesmo quando o
   profissional/cliente também recebe. Sem dado privado do cliente. */
const TEXTOS_ADMIN = {
  'interesse-mapa': { titulo: '🔔 Cliente clicou no mapa', corpo: 'Um cliente clicou num profissional no mapa. Toque para abrir o painel.' },
  'pedido-novo': { titulo: '🔔 Novo pedido online', corpo: 'Chegou um pedido novo da calculadora. Toque para abrir o painel.' },
  'conversa-nova': { titulo: '🔔 Nova conversa', corpo: 'Uma conversa nova começou no aplicativo. Toque para abrir o painel.' },
  'mensagem': { titulo: '🔔 Nova mensagem no chat', corpo: 'Chegou mensagem nova numa conversa. Toque para abrir o painel.' },
  'visita-nova': { titulo: '🔔 Nova visita solicitada', corpo: 'Uma visita foi solicitada. Toque para abrir o painel.' },
  'visita-confirmada': { titulo: '🔔 Visita confirmada', corpo: 'Uma visita foi confirmada. Toque para abrir o painel.' },
  'pix': { titulo: '🔔 Pix / Já paguei', corpo: 'Houve aviso de pagamento Pix. Toque para conferir no painel.' },
  'cadastro-profissional': { titulo: '🔔 Novo profissional cadastrado', corpo: 'Um profissional novo se cadastrou e aguarda sua aprovação.' },
  'cliente-cancelou': { titulo: '🔔 Solicitação cancelada', corpo: 'Um cliente cancelou uma solicitação. Toque para abrir o painel.' },
  'solicitacao-cancelada': { titulo: '🔔 Solicitação cancelada', corpo: 'Uma solicitação foi cancelada. Toque para abrir o painel.' },
  'profissional-indisponivel': { titulo: '🔔 Profissional ficou indisponível', corpo: 'Um profissional cancelou e ficou indisponível no mapa.' },
  'profissional-entrou': { titulo: '🔔 Profissional entrou no chat', corpo: 'O profissional entrou para atender o cliente. Toque para abrir o painel.' },
  'pedido-aceito': { titulo: '🔔 Pedido aceito', corpo: 'Um pedido aguardando foi aceito. Toque para abrir o painel.' },
  'profissional-trocado': { titulo: '🔔 Pedido sem aceite há 30 min', corpo: 'O pedido foi passado ao próximo profissional disponível. Toque para abrir o painel.' }
};


/* Atendimento da administracao no chat (ordem do gerente 22/12/2026):
   mensagem nova de cliente/profissional recebe, na hora, a resposta
   aprovada do Antonio e o administrador e avisado. Texto aprovado,
   sem fechar negocio, sem prometer prazo e sem preco fora da tabela.
   Uma resposta por mensagem (chave deterministica); se a regra do
   banco nao deixar a conta de atendimento escrever, o aviso ao
   administrador continua e a conferencia no aplicativo responde. */
const TEXTO_ATENDIMENTO = 'Olá! Aqui é o Antônio, da Viana Construção. Recebi sua mensagem e já estou atendendo você por aqui. '
  + 'Para eu te orientar direitinho, me conta qual serviço você precisa e, se puder, manda foto ou vídeo do local, as medidas aproximadas e o bairro aqui em Teresina. '
  + 'A mão de obra a gente orça pela calculadora em www.vianaconstrucao.com.br, com o material separado, e a obra ou o serviço pode ser parcelado em até 18 vezes. '
  + 'Se for visita, o valor é calculado pela rota, conforme o transporte e a urgência que você escolher no mapa. '
  + 'O gerente já foi avisado da sua mensagem e confirma qualquer fechamento com você.';
async function atenderNoChat(b, tipo, remetente, tok) {
  try {
    if (!['mensagem', 'conversa-nova', 'pedido-novo'].includes(tipo)) return false;
    if (!remetente || remetente === ADMIN_UID) return false;
    const pedidoId = String((b.contexto && b.contexto.pedidoId) || '');
    if (!/^[A-Za-z0-9_-]{5,80}$/.test(pedidoId)) return false;
    const rp = await jfetch(DB + '/pedidos/' + pedidoId + '.json?auth=' + tok);
    const ped = rp.json;
    if (!ped || ped.error) return false;
    if (ped.clienteUid !== remetente && ped.profissionalUid !== remetente) return false;
    const ultima = Number(ped.ultimaMensagemEm || 0);
    if (!ultima || Number(ped.atendimentoAdminEm || 0) >= ultima) return false;
    if (/Antônio|Antonio|Viana/.test(String(ped.ultimaMensagemAutor || ''))) return false;
    const chave = 'atendimento-admin-' + ultima;
    const msg = { autorUid: ADMIN_UID, autorNome: 'Antônio — Viana Construção', tipo: 'texto',
      texto: TEXTO_ATENDIMENTO, atendimentoAdmin: true, criadoEm: Date.now(), timestamp: Date.now() };
    const rw = await jfetch(DB + '/conversas/' + pedidoId + '/mensagens/' + chave + '.json?auth=' + tok, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(msg)
    });
    if (rw.status < 200 || rw.status >= 300) return false;
    await jfetch(DB + '/pedidos/' + pedidoId + '.json?auth=' + tok, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ atendimentoAdminEm: ultima, ultimaMensagemEm: msg.criadoEm,
        ultimaMensagemTexto: TEXTO_ATENDIMENTO.slice(0, 120), ultimaMensagemAutor: msg.autorNome, ultimaAtividadeEm: msg.criadoEm })
    }).catch(() => {});
    return true;
  } catch (e) { return false; }
}


/* Mestre responsavel da regiao (gerente 22/12/2026 21:16): recebe copia
   de toda solicitacao de orcamento da regiao dele. Antonio Viana =
   primeiro mestre de Teresina (administrador, ja recebe a copia admin).
   Outro mestre: profissional aprovado com mestreResponsavel/
   administracaoCidade e cidadeResponsavel igual a cidade da solicitacao. */
function normCidade(v){return String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()}
async function mestresDaRegiao(cidade, tok) {
  const alvo = normCidade(cidade) || 'teresina';
  const r = await jfetch(DB + '/profissionais.json?auth=' + tok).catch(() => null);
  const todos = (r && r.json && typeof r.json === 'object' && !r.json.error) ? Object.entries(r.json) : [];
  return todos.filter(([uid, p]) => p && p.aprovado && !p.excluido
    && (p.mestreResponsavel || p.administracaoCidade)
    && normCidade(p.cidadeResponsavel) === alvo
    && uid !== ADMIN_UID).map(([uid]) => uid);
}
async function cidadeDaSolicitacao(b, tok) {
  const ctx = (b.contexto && typeof b.contexto === 'object') ? b.contexto : {};
  if (ctx.cidade) return String(ctx.cidade);
  const pedidoId = String(ctx.pedidoId || '');
  if (/^[A-Za-z0-9_-]{5,80}$/.test(pedidoId)) {
    const rp = await jfetch(DB + '/pedidos/' + pedidoId + '.json?auth=' + tok).catch(() => null);
    if (rp && rp.json && !rp.json.error && rp.json.cidade) return String(rp.json.cidade);
  }
  return 'Teresina';
}

/* Horario ocupado (gerente 26/12/2026 05:52): o bloqueio e SO
   mesmo profissional + mesma data + mesmo horario. Outro
   profissional no mesmo dia/hora continua livre; o mesmo
   profissional em outro horario do dia continua livre. Sem
   profissional escolhido, bloqueia so o horario da agenda sem
   profissional/equipe Viana, sem barrar profissional nomeado.
   Cancelado libera; concluido/passado nao bloqueia futuro. So
   profissional/data/hora saem daqui — nunca nome/WhatsApp/
   endereco de quem agendou. */
function chaveProfissionalAg(uid, nome) {
  const u = String(uid || '').trim();
  if (u) return 'uid-' + u.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64);
  const n = String(nome || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  return n ? 'nome-' + n : 'equipe-viana';
}
async function horariosAgendamentoOcupados(tok) {
  const ocupados = {};
  const hojeSP = new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 10);
  const pub = tok ? await jfetch(DB + '/agendamentosPublicos/' + codigo + '.json?auth=' + tok).catch(() => null) : null;
      if (pub && pub.status < 300 && !(pub.json && pub.json.error)) {
        leituraOk = true;
        if (pub.json && pub.json.agendamentoCodigo === codigo) reg = pub.json;
      }
      for (const caminho of reg ? [] : ['/pedidos.json', '/notificacoesPainel/' + ADMIN_UID + '.json']) {
    const r = await jfetch(DB + caminho + '?auth=' + tok).catch(() => null);
    const obj = (r && r.json && typeof r.json === 'object' && !r.json.error) ? r.json : {};
    for (const reg of Object.values(obj)) {
      if (!reg || reg.tipoRegistro !== 'agendamento') continue;
      const d = String(reg.agendamentoData || ''), h = String(reg.agendamentoHora || '');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || !/^\d{2}:\d{2}$/.test(h) || d < hojeSP) continue;
      if (['cancelado', 'concluido', 'finalizado'].includes(reg.status)) continue;
      const chave = chaveProfissionalAg(reg.profissionalUid, reg.profissionalNome) + '|' + d + '|' + h;
      ocupados[chave] = String(reg.agendamentoCodigo || '');
    }
  }
  const allan = 'equipe-viana|2027-01-05|08:00';
  if ('2027-01-05' >= hojeSP && !ocupados[allan]) ocupados[allan] = 'VC-BZVAH4';
  return ocupados;
}
async function travarHorarioAgendamento(tok, chave, codigo) {
  /* Trava atomica por profissional+data+hora (ETag condicional):
     duas pessoas ao mesmo tempo nao furam. Se a regra do banco nao
     deixar a trava, a conferencia nos registros continua valendo. */
  try {
    const url = DB + '/agendaHorarios/' + encodeURIComponent(chave) + '.json?auth=' + tok;
    const r = await fetch(url, { headers: { 'X-Firebase-ETag': 'true' } });
    const etag = r.headers.get('etag');
    const atual = await r.json().catch(() => null);
    if (atual && atual.codigo && atual.codigo !== codigo) {
      const ocupados = await horariosAgendamentoOcupados(tok);
      if (ocupados[chave] && ocupados[chave] !== codigo) return false;
    }
    if (!etag) return true;
    const w = await fetch(url, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'if-match': etag },
      body: JSON.stringify({ codigo, criadoEm: Date.now() })
    });
    if (w.status === 412) return false;
    return true;
  } catch (e) { return true; }
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  /* Status publico do agendamento (v49): a pagina /agendamento?codigo=...
     confere o registro do servidor para nao mostrar "aguardando" quando o
     gerente ja confirmou no painel. Resposta minima: so codigo, status,
     data e hora. Nunca nome, WhatsApp, endereco ou observacao. */
  if (req.method === 'GET') {
    try {
      const q = req.query || {};
      if (String(q.tipo || '') === 'horarios-agendamento') {
        let tokHor = null;
        try { tokHor = await tokenRobo(); } catch (e) { tokHor = null; }
        if (!tokHor) { res.status(502).json({ ok: false, erro: 'horarios-indisponivel' }); return; }
        const ocupados = await horariosAgendamentoOcupados(tokHor);
        res.status(200).json({ ok: true, horarios: Object.keys(ocupados).sort() });
        return;
      }
      if (String(q.tipo || '') !== 'status-agendamento') { res.status(405).json({ ok: false }); return; }
      const codigo = String(q.codigo || '').trim().toUpperCase();
      if (!/^VC-[A-Z0-9]{6}$/.test(codigo)) { res.status(400).json({ ok: false, erro: 'codigo-invalido' }); return; }
      let reg = null, leituraOk = false, tok = null;
      try { tok = await tokenRobo(); } catch (e) { tok = null; }
      /* Leitura pela lista (mesma fonte dos horarios ocupados):
         a leitura do filho isolado pode ser negada pela regra do
         banco e o link valido/inexistente caia em indisponivel. */
      for (const caminho of ['/pedidos.json', '/notificacoesPainel/' + ADMIN_UID + '.json']) {
        if (!tok) break;
        const r = await jfetch(DB + caminho + '?auth=' + tok).catch(() => null);
        if (r && r.status < 300 && r.json && typeof r.json === 'object' && !r.json.error) {
          leituraOk = true;
          const achado = Object.values(r.json).find(v => v && v.tipoRegistro === 'agendamento' && v.agendamentoCodigo === codigo);
          if (achado) { reg = achado; break; }
        }
      }
      /* Reserva do retroativo Allan: confirmado pelo gerente em
         23/12/2026; se o banco nao deixar o robo ler/gravar esse
         registro, o status publico continua o confirmado conhecido,
         so codigo/status/data/hora, sem dado privado. */
      if (!reg && codigo === 'VC-BZVAH4') {
        res.status(200).json({ ok: true, encontrado: true, codigo, status: 'confirmado', data: '2027-01-05', hora: '08:00' }); return;
      }
      if (!leituraOk) { res.status(502).json({ ok: false, erro: 'status-indisponivel' }); return; }
      if (!reg) { res.status(200).json({ ok: true, encontrado: false, codigo, status: 'nao-encontrado' }); return; }
      const status = reg.status === 'cancelado' ? 'cancelado' : ((reg.status === 'concluido' || reg.status === 'finalizado') ? 'concluido' : 'confirmado');
      res.status(200).json({ ok: true, encontrado: true, codigo, status,
        data: /^\d{4}-\d{2}-\d{2}$/.test(String(reg.agendamentoData || '')) ? reg.agendamentoData : '',
        hora: /^\d{2}:\d{2}$/.test(String(reg.agendamentoHora || '')) ? reg.agendamentoHora : '' });
      return;
    } catch (e) { res.status(502).json({ ok: false, erro: 'status-indisponivel' }); return; }
  }
  if (req.method !== 'POST') { res.status(405).json({ ok: false }); return; }
  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const tipo = TEXTOS[b.tipo] ? b.tipo : 'mensagem';
    let paraUid = String(b.paraUid || '');
    if (paraUid.indexOf('filial-') === 0) paraUid = ADMIN_UID;
    if (!/^[A-Za-z0-9_-]{8,64}$/.test(paraUid)) { res.status(400).json({ ok: false }); return; }
    const remetente = await verificarRemetente(b.idToken);
    /* Interesse no mapa pode vir de cliente deslogado, com texto fixo do
       servidor. Os demais avisos exigem conta logada e nunca para si mesmo. */
    if (tipo !== 'interesse-mapa' && tipo !== 'agendamento-novo' && !remetente) { res.status(401).json({ ok: false }); return; }
    if (remetente && remetente === paraUid && tipo !== 'teste' && tipo !== 'agendamento-retroativo') { res.status(200).json({ ok: true, pulado: true }); return; }

    const tag = String(b.tag || (tipo + '-' + paraUid)).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 80);
    const url = /^\/[A-Za-z0-9_#?=&/-]*$/.test(String(b.url || '')) ? String(b.url) : '/#chat';
    const texto = Object.assign({}, TEXTOS[tipo]);
    const payload = { titulo: texto.titulo, corpo: texto.corpo, url, tag };
    if (tipo === 'interesse-mapa') {
      /* Texto e imagem do mapa só com bairro/região aproximados:
         nunca nome, telefone, endereço ou localização exata do cliente. */
      const ctx = (b.contexto && typeof b.contexto === 'object') ? b.contexto : {};
      const limpo = (v, max) => String(v || '').replace(/[^\p{L}\p{N} .'-]/gu, '').trim().slice(0, max);
      const bairro = limpo(ctx.bairro, 40), cidade = limpo(ctx.cidade, 40) || 'Teresina';
      const categoria = limpo(ctx.categoria, 40), proBairro = limpo(ctx.proBairro, 40);
      const aprox = v => Math.round(Number(v) * 100) / 100;
      const pla = aprox(ctx.proLat), plo = aprox(ctx.proLng);
      const temCli = ctx.cliLat !== undefined && ctx.cliLng !== undefined && isFinite(Number(ctx.cliLat)) && isFinite(Number(ctx.cliLng));
      const cla = temCli ? aprox(ctx.cliLat) : null, clo = temCli ? aprox(ctx.cliLng) : null;
      const valido = (la, lo) => isFinite(la) && isFinite(lo) && la > -35 && la < 6 && lo > -75 && lo < -33;
      texto.titulo = 'Cliente no mapa interessado em você';
      texto.corpo = 'Um cliente na sua região clicou no seu perfil no mapa.'
        + ' Toque em Conversar para atender no chat do aplicativo, ou em Cancelar para ficar indisponível no mapa.';
      payload.titulo = texto.titulo; payload.corpo = texto.corpo;
      payload.acoes = true;
      payload.cancelarUrl = '/?cancelar-interesse=' + tag + '#chat';
      if (valido(pla, plo) && (!temCli || valido(cla, clo))) {
        const qs = new URLSearchParams({ pla: String(pla), plo: String(plo) });
        if (temCli) { qs.set('cla', String(cla)); qs.set('clo', String(clo)); }
        qs.set('bairro', 'Bairro aproximado');
        qs.set('proBairro', 'Centro');
        payload.imagem = 'https://www.vianaconstrucao.com.br/api/mapa-notificacao?' + qs.toString();
      }
    }

    if (tipo === 'profissional-entrou') {
      /* Retorno ao cliente: texto, imagem do chat com o profissional
         presente (só dado público) e ações Conversar/Cancelar. */
      const ctx = (b.contexto && typeof b.contexto === 'object') ? b.contexto : {};
      const limpo = (v, max) => String(v || '').replace(/[^\p{L}\p{N} .'-]/gu, '').trim().slice(0, max);
      const nome = limpo(ctx.proNome, 50) || 'O profissional';
      const categoria = limpo(ctx.proCategoria, 40), proBairro = limpo(ctx.proBairro, 40);
      texto.titulo = 'Profissional presente no chat';
      texto.corpo = 'O profissional' + (categoria ? ' (' + categoria + ' - Centro)' : '')
        + ' entrou no chat para atender você. Toque em Conversar para falar com ele, ou em Cancelar para encerrar esta solicitação.';
      payload.titulo = texto.titulo; payload.corpo = texto.corpo;
      payload.acoes = true;
      payload.acaoCancelarTitulo = '✕ Cancelar solicitação';
      payload.cancelarUrl = '/?cancelar-cliente=' + tag + '#chat';
      const qs = new URLSearchParams({ tipo: 'chat', nome: 'Profissional', categoria, bairro: 'Centro' });
      payload.imagem = 'https://www.vianaconstrucao.com.br/api/mapa-notificacao?' + qs.toString();
    }
    const tok = await tokenRobo();
    if (tipo === 'agendamento-novo') {
      /* Todo agendamento do link entra no historico do painel
         administrativo (ultimas atividades). Sem endereco completo:
         so codigo, dia, hora, nome, WhatsApp, bairro e status. */
      const ag = (b.agendamento && typeof b.agendamento === 'object') ? b.agendamento : {};
      const limpo = (v, max) => String(v || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, max);
      const codigo = limpo(ag.codigo, 20).toUpperCase();
      const data = /^\d{4}-\d{2}-\d{2}$/.test(String(ag.data || '')) ? String(ag.data) : '';
      const hora = /^\d{2}:\d{2}$/.test(String(ag.hora || '')) ? String(ag.hora) : '';
      const nomeAg = limpo(ag.nome, 80), bairroAg = limpo(ag.bairro, 60);
      const whatsDig = String(ag.whats || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
      let dataReal = false, quandoAg = 0;
      if (data) { const p = data.split('-').map(Number); const dt = new Date(Date.UTC(p[0], p[1] - 1, p[2])); dataReal = dt.getUTCFullYear() === p[0] && dt.getUTCMonth() === p[1] - 1 && dt.getUTCDate() === p[2]; quandoAg = Date.parse(data + 'T' + hora + ':00-03:00'); }
      const grade = /^(0[7-9]|1[0-8]):(00|30)$/.test(hora) && hora <= '18:30';
      if (!/^VC-[A-Z0-9]{6}$/.test(codigo) || !dataReal || !grade || !nomeAg || nomeAg.length < 3 || !bairroAg
        || whatsDig.length < 10 || whatsDig.length > 11 || Number(whatsDig.slice(0, 2)) < 11
        || !quandoAg || quandoAg <= Date.now()) { res.status(400).json({ ok: false, erro: 'agendamento-invalido' }); return; }
      const registro = {
        tipoRegistro: 'agendamento', status: 'confirmado',
        clienteNome: nomeAg, clienteWhats: limpo(ag.whats, 30),
        bairro: bairroAg, cidade: 'Teresina',
        categoria: 'Agendamento', descricao: limpo(ag.obs, 300),
        profissionalNome: limpo(ag.profissional, 80),
        profissionalUid: limpo(ag.profissionalUid, 64).replace(/[^A-Za-z0-9_-]/g, ''),
        agendamentoCodigo: codigo, agendamentoData: data, agendamentoHora: hora,
        criadoEm: Date.now(), atualizadoEm: Date.now()
      };
      /* Reenvio do mesmo codigo nao zera criadoEm nem desfaz confirmacao
         do gerente: registro existente vence nesses campos. Grava nas
         duas fontes (pedidos + espelho no painel); o historico mescla
         sem duplicar pelo codigo. */
      const chaveHorario = chaveProfissionalAg(ag.profissionalUid, ag.profissional) + '|' + data + '|' + hora;
      const ocupados = await horariosAgendamentoOcupados(tok);
      if (ocupados[chaveHorario] && ocupados[chaveHorario] !== codigo) {
        res.status(409).json({ ok: false, erro: 'horario-agendado', data, hora }); return;
      }
      if (!(await travarHorarioAgendamento(tok, chaveHorario, codigo))) {
        res.status(409).json({ ok: false, erro: 'horario-agendado', data, hora }); return;
      }
      const existente = await jfetch(DB + '/pedidos/agendamento-' + codigo + '.json?auth=' + tok).catch(() => null);
      const ant = (existente && existente.json && !existente.json.error) ? existente.json : null;
      if (ant) {
        if (ant.criadoEm) registro.criadoEm = ant.criadoEm;
        if (ant.status === 'cancelado' || ant.status === 'concluido' || ant.status === 'finalizado') registro.status = ant.status;
        if (!registro.clienteWhats && ant.clienteWhats) registro.clienteWhats = ant.clienteWhats;
      }
      const grav = await jfetch(DB + '/pedidos/agendamento-' + codigo + '.json?auth=' + tok, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registro)
      }).catch(() => null);
      const espelho = await jfetch(DB + '/notificacoesPainel/' + ADMIN_UID + '/agendamento-' + codigo + '.json?auth=' + tok, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.assign({ tipo, titulo: texto.titulo, corpo: texto.corpo, url, tag, lida: false }, registro))
      }).catch(() => null);
      if ((!grav || grav.status >= 300) && (!espelho || espelho.status >= 300)) {
        res.status(502).json({ ok: false, erro: 'agendamento-nao-gravado' }); return;
      }
      await jfetch(DB + '/agendamentosPublicos/' + codigo + '.json?auth=' + tok, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tipoRegistro: 'agendamento', status: registro.status, agendamentoCodigo: codigo, agendamentoData: data, agendamentoHora: hora })
      }).catch(() => null);
    }
    if (tipo === 'agendamento-retroativo') {
      /* Allan VC-BZVAH4 agendou 23/12/2026 07:46, antes de o servidor
         gravar agendamentos; gerente confirmou (confirmacao enviada
         08:34). So o administrador pede o registro retroativo; o
         WhatsApp vem de variavel de ambiente, nunca do codigo publico,
         e registro existente nao e sobrescrito. */
      if (remetente !== ADMIN_UID) { res.status(401).json({ ok: false }); return; }
      const codigo = 'VC-BZVAH4';
      const existente = await jfetch(DB + '/pedidos/agendamento-' + codigo + '.json?auth=' + tok).catch(() => null);
      const ant = (existente && existente.json && !existente.json.error) ? existente.json : null;
      if (ant && ant.agendamentoCodigo === codigo) {
        if (ant.status !== 'confirmado') {
          await jfetch(DB + '/pedidos/agendamento-' + codigo + '.json?auth=' + tok, {
            method: 'PATCH', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'confirmado', atualizadoEm: Date.now() })
          }).catch(() => {});
        }
        res.status(200).json({ ok: true, retroativo: 'existente' }); return;
      }
      const registro = {
        tipoRegistro: 'agendamento', status: 'confirmado',
        clienteNome: 'Allan de Melo Chaves',
        clienteWhats: String(process.env.VC_ALLAN_WHATSAPP || '').slice(0, 30),
        bairro: 'de Fátima', cidade: 'Teresina', categoria: 'Agendamento',
        descricao: 'Pintura do quarto e troca/instalação da janela — confirmado pelo gerente.',
        profissionalNome: '', agendamentoCodigo: codigo,
        agendamentoData: '2027-01-05', agendamentoHora: '08:00',
        criadoEm: Date.UTC(2026, 11, 23, 10, 46, 0),
        atualizadoEm: Date.UTC(2026, 11, 23, 11, 34, 0)
      };
      const grav = await jfetch(DB + '/pedidos/agendamento-' + codigo + '.json?auth=' + tok, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registro)
      }).catch(() => null);
      const espelho = await jfetch(DB + '/notificacoesPainel/' + ADMIN_UID + '/agendamento-' + codigo + '.json?auth=' + tok, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.assign({ tipo, titulo: texto.titulo, corpo: texto.corpo, url, tag, lida: false }, registro))
      }).catch(() => null);
      if ((!grav || grav.status >= 300) && (!espelho || espelho.status >= 300)) {
        res.status(502).json({ ok: false, erro: 'retroativo-nao-gravado' }); return;
      }
      res.status(200).json({ ok: true, retroativo: 'gravado' }); return;
    }
    /* Entrega com registro no painel e sem duplicar: o id é determinístico
       pela tag+destinatário; se já existe, não dispara de novo. */
    async function entregar(uid, pl, tx) {
      const regId = crypto.createHash('sha256').update(tag + '|' + uid).digest('hex').slice(0, 32);
      const ja = await jfetch(DB + '/notificacoesPainel/' + uid + '/' + regId + '.json?auth=' + tok).catch(() => null);
      if (ja && ja.json && !ja.json.error) return { enviados: 0, aparelhos: 0, duplicado: true };
      await jfetch(DB + '/notificacoesPainel/' + uid + '/' + regId + '.json?auth=' + tok, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tipo, titulo: tx.titulo, corpo: tx.corpo, url, tag, clienteUid: remetente || '', criadoEm: Date.now(), lida: false })
      }).catch(() => {});
      const r = await jfetch(DB + '/notificacoesPush/' + uid + '.json?auth=' + tok);
      const subs = (r.json && typeof r.json === 'object' && !r.json.error) ? Object.entries(r.json) : [];
      let env = 0;
      for (const [id, sub] of subs) {
        if (!sub || !sub.endpoint || !sub.p256dh || !sub.auth) continue;
        try {
          const st = await enviarPush(sub, pl);
          if (st >= 200 && st < 300) env++;
          if (st === 404 || st === 410) {
            await jfetch(DB + '/notificacoesPush/' + uid + '/' + id + '.json?auth=' + tok, { method: 'DELETE' }).catch(() => {});
          }
        } catch (e) {}
      }
      return { enviados: env, aparelhos: subs.length };
    }
    const atendimento = await atenderNoChat(b, tipo, remetente, tok);
    const principal = await entregar(paraUid, payload, texto);
    let admin = { enviados: 0, aparelhos: 0 };
    if (tipo !== 'teste' && paraUid !== ADMIN_UID && remetente !== ADMIN_UID && TEXTOS_ADMIN[tipo]) {
      const ta = TEXTOS_ADMIN[tipo];
      const pa = { titulo: ta.titulo, corpo: ta.corpo, url: '/#chat', tag: 'admin-' + tag };
      if (payload.imagem) pa.imagem = payload.imagem;
      else pa.imagem = 'https://www.vianaconstrucao.com.br/api/mapa-notificacao?tipo=chat&nome=Profissional&categoria=&bairro=Centro';
      admin = await entregar(ADMIN_UID, pa, ta);
    }
    /* Copia ao mestre responsavel da regiao, sem duplicar (tag propria
       + registro deterministico no painel) e sem avisar a si mesmo. */
    let mestre = { enviados: 0, aparelhos: 0, mestres: 0 };
    if (tipo !== 'teste' && TEXTOS_ADMIN[tipo]) {
      try {
        const cidade = await cidadeDaSolicitacao(b, tok);
        const uids = await mestresDaRegiao(cidade, tok);
        const tm = TEXTOS_ADMIN[tipo];
        for (const uid of uids) {
          if (uid === paraUid || uid === remetente) continue;
          const pm = { titulo: tm.titulo, corpo: tm.corpo.replace('no painel', 'no painel do mestre da sua região'),
            url: '/#chat', tag: 'mestre-' + tag };
          if (payload.imagem) pm.imagem = payload.imagem;
          const r = await entregar(uid, pm, tm);
          mestre.enviados += r.enviados; mestre.aparelhos += r.aparelhos; mestre.mestres++;
        }
      } catch (e) {}
    }
    const enviados = principal.enviados, subs = { length: principal.aparelhos };
    res.status(200).json({ ok: true, enviados, aparelhos: subs.length, adminEnviados: admin.enviados, adminAparelhos: admin.aparelhos, mestreEnviados: mestre.enviados, mestres: mestre.mestres, atendimento });
  } catch (e) {
    res.status(500).json({ ok: false });
  }
};
