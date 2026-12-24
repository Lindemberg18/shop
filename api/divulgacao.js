/* Viana Construção — monitoramento dos links de divulgação (UTM), v87.
   POST público validado: sessão anônima + eventos de tela.
   Nome só quando a pessoa está logada: vem do token Firebase conferido
   no servidor (só displayName; e-mail/telefone/documento/IP/localização
   nunca são lidos nem gravados). GET só administrador/mestre.
   Nós: divulgacaoCliques (legado v86) e divulgacaoSessoes (v87),
   gravados pelo robô das notificações (segredo só na Vercel). */
const DB = 'https://curso-d5596.firebaseio.com';
const ADMIN_UID = 'BYVAnmMkwNbp9gM8vXpiVDY3ZBv1';
const CAMPANHAS = ['clientes', 'profissionais'];
const CANAIS = ['facebook_teresina','facebook_timon','facebook','instagram','threads','olx','mercado_profissional','whatsapp','google','youtube','tiktok','outro'];
const EVENTOS = ['entrada','inicio','calculadora','servico','mapa','profissional','chat','login','cadastro','agendamento','pix','whatsapp','projetos','catalogo','financiamento','perfil','pedido','atendimento','obras','contato','youtube','retorno','ocultou','saida','heartbeat'];

async function jfetch(url, opts) {
  const r = await fetch(url, opts);
  const t = await r.text();
  let j = null; try { j = JSON.parse(t); } catch (e) {}
  return { status: r.status, json: j };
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
async function usuarioDoToken(idToken) {
  if (!idToken) return null;
  const key = process.env.VC_FIREBASE_API_KEY;
  const r = await jfetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + key, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken })
  });
  const u = r.json && r.json.users && r.json.users[0];
  if (!u) return null;
  /* Só uid (para barrar o admin) e displayName. Nada mais sai daqui. */
  return { uid: u.localId, nome: String(u.displayName || '').slice(0, 60) };
}
function canalLimpo(v) {
  const c = String(v || '').toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 40);
  return CANAIS.includes(c) ? c : 'outro';
}
function paginaLimpa(v) {
  const p = String(v || '/').split('?')[0].split('#')[0].slice(0, 80);
  return /^\/[A-Za-z0-9_\/-]*$/.test(p) ? p : '/';
}
function sessaoLimpa(v) {
  const s = String(v || '');
  return /^[A-Za-z0-9_-]{12,48}$/.test(s) ? s : null;
}
function detalheLimpo(v) {
  /* Detalhe curto de tela/serviço/categoria. Sem @, sem dígitos longos
     (telefone/documento), sem texto livre da pessoa. */
  const d = String(v || '').replace(/[^\p{L}\p{N} _\/.-]/gu, '').trim().slice(0, 60);
  if (!d || /@/.test(d) || /\d{7,}/.test(d.replace(/\D/g, ''))) return '';
  return d;
}
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'POST') {
      const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const campanha = String(b.campanha || '').toLowerCase();
      if (!CAMPANHAS.includes(campanha)) { res.status(400).json({ ok: false }); return; }
      const canal = canalLimpo(b.canal);
      const pagina = paginaLimpa(b.pagina);
      const sessao = sessaoLimpa(b.sessao);
      const agora = Date.now();
      const tok = await tokenRobo();
      if (!sessao) {
        /* Legado v86: clique solto, sem sessão. */
        const grav = await jfetch(DB + '/divulgacaoCliques.json?auth=' + tok, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ campanha, canal, pagina, criadoEm: agora })
        });
        if (grav.status >= 300) { res.status(502).json({ ok: false }); return; }
        res.status(200).json({ ok: true });
        return;
      }
      const evento = EVENTOS.includes(String(b.evento || '')) ? String(b.evento) : 'inicio';
      /* Nome só logado e conferido; admin nunca é rastreado. */
      let nome = '';
      if (b.idToken) {
        const u = await usuarioDoToken(String(b.idToken));
        if (u && u.uid === ADMIN_UID) { res.status(200).json({ ok: true, ignorado: 'admin' }); return; }
        if (u && u.nome) nome = u.nome;
      }
      const base = DB + '/divulgacaoSessoes/' + sessao;
      const patch = { campanha, canal, ultimaTela: evento, ultimoEm: agora, pagina };
      if (evento === 'entrada') { patch.entradaEm = agora; patch.origem = pagina; }
      if (evento === 'saida') patch.saiuEm = agora;
      if (nome) patch.nome = nome;
      const p = await jfetch(base + '.json?auth=' + tok, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch)
      });
      if (p.status >= 300) { res.status(502).json({ ok: false }); return; }
      if (evento !== 'heartbeat') {
        const ev = { evento, pagina, em: agora };
        const det = detalheLimpo(b.detalhe);
        if (det) ev.detalhe = det;
        const g = await jfetch(base + '/eventos.json?auth=' + tok, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(ev)
        });
        if (g.status >= 300) { res.status(502).json({ ok: false }); return; }
      }
      res.status(200).json({ ok: true });
      return;
    }
    if (req.method === 'GET') {
      const auth = String(req.headers.authorization || '');
      const u = await usuarioDoToken(auth.replace(/^Bearer\s+/i, ''));
      if (!u || u.uid !== ADMIN_UID) { res.status(401).json({ ok: false }); return; }
      const tok = await tokenRobo();
      const [rc, rs] = await Promise.all([
        jfetch(DB + '/divulgacaoCliques.json?auth=' + tok + '&orderBy=%22criadoEm%22&limitToLast=5000'),
        jfetch(DB + '/divulgacaoSessoes.json?auth=' + tok + '&orderBy=%22ultimoEm%22&limitToLast=300')
      ]);
      if (rc.status >= 300 && rs.status >= 300) { res.status(502).json({ ok: false }); return; }
      const cliques = Object.entries(rc.json || {}).map(([id, v]) => Object.assign({ id }, v || {}))
        .filter(v => CAMPANHAS.includes(v.campanha))
        .sort((a, b) => (b.criadoEm || 0) - (a.criadoEm || 0));
      const sessoes = Object.entries(rs.json || {}).map(([id, v]) => {
        const s = Object.assign({ id }, v || {});
        s.eventos = Object.values(s.eventos || {})
          .filter(e => e && EVENTOS.includes(e.evento))
          .sort((a, b) => (a.em || 0) - (b.em || 0))
          .slice(-120);
        return s;
      }).filter(s => CAMPANHAS.includes(s.campanha))
        .sort((a, b) => (b.ultimoEm || b.entradaEm || 0) - (a.ultimoEm || a.entradaEm || 0));
      res.status(200).json({ ok: true, cliques, sessoes });
      return;
    }
    res.status(405).json({ ok: false });
  } catch (e) {
    res.status(502).json({ ok: false });
  }
};
