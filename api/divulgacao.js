/* Viana Construção — cliques dos links de divulgação (UTM).
   POST público validado: só campanha/canal/página, sem dado pessoal.
   GET só administrador/mestre (token Firebase conferido no servidor).
   Registro no Realtime Database curso-d5596, nó divulgacaoCliques,
   gravado pelo robô já usado nas notificações (segredo só na Vercel). */
const DB = 'https://curso-d5596.firebaseio.com';
const ADMIN_UID = 'BYVAnmMkwNbp9gM8vXpiVDY3ZBv1';
const CAMPANHAS = ['clientes', 'profissionais'];
const CANAIS = ['facebook_teresina','facebook_timon','facebook','instagram','threads','olx','mercado_profissional','whatsapp','google','youtube','tiktok','outro'];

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
async function uidDoToken(idToken) {
  if (!idToken) return null;
  const key = process.env.VC_FIREBASE_API_KEY;
  const r = await jfetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + key, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken })
  });
  const u = r.json && r.json.users && r.json.users[0];
  return u ? u.localId : null;
}
function canalLimpo(v) {
  const c = String(v || '').toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 40);
  return CANAIS.includes(c) ? c : 'outro';
}
function paginaLimpa(v) {
  const p = String(v || '/').split('?')[0].split('#')[0].slice(0, 80);
  return /^\/[A-Za-z0-9_\/-]*$/.test(p) ? p : '/';
}
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'POST') {
      const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const campanha = String(b.campanha || '').toLowerCase();
      if (!CAMPANHAS.includes(campanha)) { res.status(400).json({ ok: false }); return; }
      const registro = {
        campanha,
        canal: canalLimpo(b.canal),
        pagina: paginaLimpa(b.pagina),
        criadoEm: Date.now()
      };
      const tok = await tokenRobo();
      const grav = await jfetch(DB + '/divulgacaoCliques.json?auth=' + tok, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registro)
      });
      if (grav.status >= 300) { res.status(502).json({ ok: false }); return; }
      res.status(200).json({ ok: true });
      return;
    }
    if (req.method === 'GET') {
      const auth = String(req.headers.authorization || '');
      const uid = await uidDoToken(auth.replace(/^Bearer\s+/i, ''));
      if (uid !== ADMIN_UID) { res.status(401).json({ ok: false }); return; }
      const tok = await tokenRobo();
      const r = await jfetch(DB + '/divulgacaoCliques.json?auth=' + tok + '&orderBy=%22criadoEm%22&limitToLast=5000');
      if (r.status >= 300) { res.status(502).json({ ok: false }); return; }
      const lista = Object.entries(r.json || {}).map(([id, v]) => Object.assign({ id }, v || {}))
        .filter(v => CAMPANHAS.includes(v.campanha))
        .sort((a, b) => (b.criadoEm || 0) - (a.criadoEm || 0));
      res.status(200).json({ ok: true, cliques: lista });
      return;
    }
    res.status(405).json({ ok: false });
  } catch (e) {
    res.status(502).json({ ok: false });
  }
};
