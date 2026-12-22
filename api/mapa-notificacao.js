/* Viana Construção — imagem do mapa para a notificação do profissional.
   Só ponto aproximado do bairro/região do cliente e do profissional:
   nunca localização exata, endereço, nome ou telefone do cliente.
   Mapa real com blocos do OpenStreetMap (© OpenStreetMap contributors);
   se os blocos falharem, desenha um mapa esquemático. Sem custo. */
const zlib = require('zlib');

const W = 720, H = 360, RODAPE = 44;

/* ---------- PNG: ler blocos do mapa e gravar a imagem final ---------- */
function crc32(buf) {
  let tabela = crc32.t;
  if (!tabela) {
    tabela = crc32.t = [];
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      tabela[n] = c >>> 0;
    }
  }
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = tabela[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(tipo, dados) {
  const cab = Buffer.alloc(8);
  cab.writeUInt32BE(dados.length, 0);
  cab.write(tipo, 4, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([Buffer.from(tipo, 'ascii'), dados])), 0);
  return Buffer.concat([cab, dados, crc]);
}
function gravarPng(px, w, h) {
  const linhas = Buffer.alloc(h * (1 + w * 3));
  for (let y = 0; y < h; y++) {
    linhas[y * (1 + w * 3)] = 0;
    px.copy(linhas, y * (1 + w * 3) + 1, y * w * 3, (y + 1) * w * 3);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 2; /* 8 bits, RGB */
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(linhas, { level: 6 })),
    chunk('IEND', Buffer.alloc(0))
  ]);
}
function lerPng(buf) {
  if (!buf || buf.length < 8 || buf[0] !== 137) return null;
  let pos = 8, w = 0, h = 0, bits = 0, tipo = 0, paleta = null, trns = null;
  const idat = [];
  while (pos + 8 <= buf.length) {
    const tam = buf.readUInt32BE(pos);
    const nome = buf.toString('ascii', pos + 4, pos + 8);
    const dados = buf.subarray(pos + 8, pos + 8 + tam);
    if (nome === 'IHDR') { w = dados.readUInt32BE(0); h = dados.readUInt32BE(4); bits = dados[8]; tipo = dados[9]; }
    else if (nome === 'PLTE') paleta = dados;
    else if (nome === 'tRNS') trns = dados;
    else if (nome === 'IDAT') idat.push(dados);
    else if (nome === 'IEND') break;
    pos += 12 + tam;
  }
  if (!w || bits !== 8 || ![0, 2, 3, 4, 6].includes(tipo)) return null;
  const canais = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[tipo];
  let cru;
  try { cru = zlib.inflateSync(Buffer.concat(idat)); } catch (e) { return null; }
  const passo = w * canais;
  if (cru.length < h * (1 + passo)) return null;
  const px = Buffer.alloc(w * h * 3);
  let ant = Buffer.alloc(passo);
  for (let y = 0; y < h; y++) {
    const filtro = cru[y * (1 + passo)];
    const linha = Buffer.from(cru.subarray(y * (1 + passo) + 1, (y + 1) * (1 + passo)));
    for (let i = 0; i < passo; i++) {
      const a = i >= canais ? linha[i - canais] : 0;
      const b = ant[i];
      const c = i >= canais ? ant[i - canais] : 0;
      let v = linha[i];
      if (filtro === 1) v = (v + a) & 255;
      else if (filtro === 2) v = (v + b) & 255;
      else if (filtro === 3) v = (v + ((a + b) >> 1)) & 255;
      else if (filtro === 4) {
        const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
        v = (v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 255;
      }
      linha[i] = v;
    }
    ant = linha;
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 3, s = x * canais;
      if (tipo === 2 || tipo === 6) { px[o] = linha[s]; px[o + 1] = linha[s + 1]; px[o + 2] = linha[s + 2]; }
      else if (tipo === 3 && paleta) { const p = linha[s] * 3; px[o] = paleta[p] || 0; px[o + 1] = paleta[p + 1] || 0; px[o + 2] = paleta[p + 2] || 0; }
      else { px[o] = px[o + 1] = px[o + 2] = linha[s]; }
    }
  }
  return { px, w, h };
}

/* ---------- desenho ---------- */
function ponto(px, x, y, cor) {
  x = Math.round(x); y = Math.round(y);
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const o = (y * W + x) * 3;
  px[o] = cor[0]; px[o + 1] = cor[1]; px[o + 2] = cor[2];
}
function retangulo(px, x0, y0, x1, y1, cor) {
  for (let y = Math.max(0, y0); y < Math.min(H, y1); y++)
    for (let x = Math.max(0, x0); x < Math.min(W, x1); x++) ponto(px, x, y, cor);
}
function circulo(px, cx, cy, r, cor) {
  for (let y = cy - r; y <= cy + r; y++)
    for (let x = cx - r; x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) ponto(px, x, y, cor);
}
function linha(px, x0, y0, x1, y1, cor, grossura, tracejada) {
  const passos = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= passos; i++) {
    if (tracejada && Math.floor(i / 10) % 2) continue;
    circulo(px, Math.round(x0 + (x1 - x0) * i / passos), Math.round(y0 + (y1 - y0) * i / passos), grossura, cor);
  }
}
/* Fonte 5x7 simples, só maiúsculas sem acento. */
const FONTE = {
  A: [14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[14,17,16,16,16,17,14],D:[28,18,17,17,17,18,28],
  E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[14,17,16,23,17,17,15],H:[17,17,17,31,17,17,17],
  I:[14,4,4,4,4,4,14],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],
  M:[17,27,21,21,17,17,17],N:[17,25,21,19,17,17,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],
  Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],
  U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,27,17],X:[17,10,4,4,4,10,17],
  Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],
  '0':[14,17,19,21,25,17,14],'1':[4,12,4,4,4,4,14],'2':[14,17,1,2,4,8,31],'3':[31,2,4,2,1,17,14],
  '4':[2,6,10,18,31,2,2],'5':[31,16,30,1,1,17,14],'6':[6,8,16,30,17,17,14],'7':[31,1,2,4,8,8,8],
  '8':[14,17,17,14,17,17,14],'9':[14,17,17,15,1,2,12],
  ' ':[0,0,0,0,0,0,0],'-':[0,0,0,31,0,0,0],'.':[0,0,0,0,0,12,12],'/':[1,1,2,4,8,16,16],
  '(': [2,4,8,8,8,4,2],')':[8,4,2,2,2,4,8],':':[0,12,12,0,12,12,0],',':[0,0,0,0,12,4,8]
};
function texto(px, txt, x, y, escala, cor) {
  const limpo = String(txt || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
  let cx = x;
  for (const ch of limpo) {
    const g = FONTE[ch] || FONTE[' '];
    for (let ly = 0; ly < 7; ly++)
      for (let lx = 0; lx < 5; lx++)
        if (g[ly] & (16 >> lx)) retangulo(px, cx + lx * escala, y + ly * escala, cx + (lx + 1) * escala, y + (ly + 1) * escala, cor);
    cx += 6 * escala;
  }
  return cx - x;
}
function larguraTexto(txt, escala) { return String(txt || '').length * 6 * escala; }
function rotulo(px, txt, cx, cy, corFundo) {
  const escala = 2, larg = larguraTexto(txt, escala) + 16, alt = 7 * escala + 12;
  let x = Math.max(6, Math.min(W - larg - 6, Math.round(cx - larg / 2)));
  let y = Math.max(6, Math.min(H - RODAPE - alt - 6, Math.round(cy)));
  retangulo(px, x, y, x + larg, y + alt, corFundo);
  texto(px, txt, x + 8, y + 6, escala, [255, 255, 255]);
}
function pino(px, x, y, cor) {
  circulo(px, x, y - 14, 13, [255, 255, 255]);
  circulo(px, x, y - 14, 11, cor);
  circulo(px, x, y - 14, 4, [255, 255, 255]);
  for (let i = 0; i < 14; i++) linha(px, x - Math.round((14 - i) * 0.55), y - 4 + i, x + Math.round((14 - i) * 0.55), y - 4 + i, cor, 1, false);
}

/* ---------- projeção e blocos do mapa ---------- */
function projetar(lat, lng, zoom) {
  const n = Math.pow(2, zoom) * 256;
  const x = (lng + 180) / 360 * n;
  const s = Math.sin(lat * Math.PI / 180);
  const y = (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n;
  return [x, y];
}
async function buscarBloco(z, x, y) {
  const hosts = ['a', 'b', 'c'];
  for (const host of hosts) {
    try {
      const r = await fetch('https://' + host + '.tile.openstreetmap.org/' + z + '/' + x + '/' + y + '.png', {
        headers: { 'User-Agent': 'VianaConstrucao-Notificacao/1.0 (www.vianaconstrucao.com.br)' },
        signal: AbortSignal.timeout(4000)
      });
      if (!r.ok) continue;
      const img = lerPng(Buffer.from(await r.arrayBuffer()));
      if (img && img.w === 256) return img;
    } catch (e) {}
  }
  return null;
}
function fundoEsquematico(px) {
  retangulo(px, 0, 0, W, H, [232, 240, 226]);
  for (let x = 40; x < W; x += 90) retangulo(px, x, 0, x + 10, H, [255, 255, 255]);
  for (let y = 30; y < H; y += 80) retangulo(px, 0, y, W, y + 10, [255, 255, 255]);
  for (let i = -H; i < W; i += 150) linha(px, i, 0, i + H, H, [250, 225, 160], 5, false);
  linha(px, 0, H - 90, W, 60, [170, 205, 235], 16, false);
}

/* Cartão do chat para a notificação de retorno ao cliente: profissional
   presente, só nome/categoria/bairro públicos, sem dado privado. */
function imagemChat(q) {
  const limpo = (v, max) => String(v || '').replace(/[^\p{L}\p{N} .'-]/gu, '').trim().slice(0, max);
  const nome = limpo(q.nome, 42) || 'Profissional';
  const categoria = limpo(q.categoria, 36), bairro = limpo(q.bairro, 36);
  const px = Buffer.alloc(W * H * 3);
  retangulo(px, 0, 0, W, H, [240, 244, 248]);
  retangulo(px, 0, 0, W, 92, [10, 37, 64]);
  circulo(px, 58, 46, 34, [255, 193, 7]);
  const iniciais = nome.split(' ').filter(Boolean).slice(0, 2).map(x => x[0]).join('');
  texto(px, iniciais, 58 - larguraTexto(iniciais, 3) / 2 + 3, 46 - 10, 3, [10, 37, 64]);
  texto(px, nome, 112, 22, 3, [255, 255, 255]);
  texto(px, (categoria || 'Profissional') + (bairro ? ' - ' + bairro : ''), 112, 52, 2, [255, 193, 7]);
  circulo(px, W - 120, 46, 9, [37, 211, 102]);
  texto(px, 'ONLINE', W - 102, 39, 2, [255, 255, 255]);
  /* Balões da conversa */
  retangulo(px, 36, 122, 470, 178, [255, 255, 255]);
  texto(px, 'OLA! JA ESTOU NO CHAT', 56, 136, 2, [10, 37, 64]);
  texto(px, 'PARA ATENDER VOCE.', 56, 156, 2, [10, 37, 64]);
  retangulo(px, 250, 196, W - 36, 252, [217, 242, 226]);
  texto(px, 'TOQUE EM CONVERSAR', 276, 210, 2, [10, 37, 64]);
  texto(px, 'PARA FALAR COMIGO.', 276, 230, 2, [10, 37, 64]);
  retangulo(px, 0, H - RODAPE, W, H, [10, 37, 64]);
  texto(px, 'VIANA CONSTRUCAO - PROFISSIONAL PRESENTE NO CHAT', 16, H - RODAPE + 8, 2, [255, 193, 7]);
  texto(px, 'WWW.VIANACONSTRUCAO.COM.BR', 16, H - RODAPE + 26, 1, [255, 255, 255]);
  return gravarPng(px, W, H);
}

module.exports = async (req, res) => {
  try {
    const q = req.query || {};
    if (q.tipo === 'chat') {
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.status(200).send(imagemChat(q));
      return;
    }
    const aprox = v => Math.round(Number(v) * 100) / 100;
    const pla = aprox(q.pla), plo = aprox(q.plo);
    const temCli = q.cla !== undefined && q.clo !== undefined && isFinite(Number(q.cla)) && isFinite(Number(q.clo));
    const cla = temCli ? aprox(q.cla) : null, clo = temCli ? aprox(q.clo) : null;
    const valido = (la, lo) => isFinite(la) && isFinite(lo) && la > -35 && la < 6 && lo > -75 && lo < -33;
    if (!valido(pla, plo) || (temCli && !valido(cla, clo))) { res.status(400).send(''); return; }
    const bairro = String(q.bairro || '').replace(/[^\p{L}\p{N} .'-]/gu, '').slice(0, 40);
    const proBairro = String(q.proBairro || '').replace(/[^\p{L}\p{N} .'-]/gu, '').slice(0, 40);

    /* Zoom para caber os dois pontos aproximados com folga. */
    let zoom = 14;
    if (temCli) {
      const d = Math.max(Math.abs(cla - pla), Math.abs(clo - plo));
      zoom = d > 0.16 ? 11 : d > 0.08 ? 12 : d > 0.035 ? 13 : 14;
    }
    const centroLat = temCli ? (pla + cla) / 2 : pla;
    const centroLng = temCli ? (plo + clo) / 2 : plo;
    const [cx, cy] = projetar(centroLat, centroLng, zoom);
    const origemX = cx - W / 2, origemY = cy - (H - RODAPE) / 2;

    const px = Buffer.alloc(W * H * 3);
    retangulo(px, 0, 0, W, H, [238, 242, 238]);
    const tx0 = Math.floor(origemX / 256), tx1 = Math.floor((origemX + W) / 256);
    const ty0 = Math.floor(origemY / 256), ty1 = Math.floor((origemY + H - RODAPE) / 256);
    const pedidos = [];
    for (let ty = ty0; ty <= ty1; ty++)
      for (let tx = tx0; tx <= tx1; tx++)
        pedidos.push(buscarBloco(zoom, tx, ty).then(img => ({ tx, ty, img })));
    const blocos = await Promise.all(pedidos);
    let algum = false;
    for (const b of blocos) {
      if (!b.img) continue;
      algum = true;
      const dx = Math.round(b.tx * 256 - origemX), dy = Math.round(b.ty * 256 - origemY);
      for (let y = 0; y < 256; y++) {
        const yy = dy + y;
        if (yy < 0 || yy >= H - RODAPE) continue;
        for (let x = 0; x < 256; x++) {
          const xx = dx + x;
          if (xx < 0 || xx >= W) continue;
          const o = (yy * W + xx) * 3, s = (y * 256 + x) * 3;
          px[o] = b.img.px[s]; px[o + 1] = b.img.px[s + 1]; px[o + 2] = b.img.px[s + 2];
        }
      }
    }
    if (!algum) fundoEsquematico(px);

    const paraTela = (la, lo) => {
      const [x, y] = projetar(la, lo, zoom);
      return [Math.round(x - origemX), Math.round(y - origemY)];
    };
    const [proX, proY] = paraTela(pla, plo);
    if (temCli) {
      const [cliX, cliY] = paraTela(cla, clo);
      linha(px, proX, proY, cliX, cliY, [255, 255, 255], 5, true);
      linha(px, proX, proY, cliX, cliY, [10, 37, 64], 3, true);
      pino(px, cliX, cliY, [209, 47, 47]);
      rotulo(px, 'CLIENTE' + (bairro ? ' - ' + bairro : '') + ' (APROX.)', cliX, cliY + 8, [209, 47, 47]);
    } else if (bairro) {
      rotulo(px, 'CLIENTE NO BAIRRO ' + bairro + ' (APROX.)', W / 2, 14, [209, 47, 47]);
    }
    pino(px, proX, proY, [10, 37, 64]);
    rotulo(px, 'VOCE' + (proBairro ? ' - ' + proBairro : ''), proX, proY - 62, [10, 37, 64]);

    retangulo(px, 0, H - RODAPE, W, H, [10, 37, 64]);
    texto(px, 'VIANA CONSTRUCAO - CLIENTE NO MAPA, BAIRRO APROXIMADO', 16, H - RODAPE + 8, 2, [255, 193, 7]);
    texto(px, algum ? 'MAPA (C) OPENSTREETMAP' : 'MAPA ESQUEMATICO DA REGIAO', 16, H - RODAPE + 26, 1, [255, 255, 255]);

    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.status(200).send(gravarPng(px, W, H));
  } catch (e) {
    res.status(500).send('');
  }
};
