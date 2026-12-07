// Gera o BRINDE para impressão: cartões de visita (um por pessoa) e papel timbrado, com sangria de 3 mm.
// Edite a lista PESSOAS e rode:  node ferramentas/brinde.js   (depois: python3 ferramentas/brinde_pdf.py)
const fs = require('fs');
const { chromium } = require('playwright');
const src = fs.readFileSync(__dirname + '/mk.js', 'utf8');
const head = src.slice(0, src.indexOf('const T=['));
const { img, base, brk, R } = new Function('require', 'process', head + '; return {img,base,brk,R,L};')(require, process);

// nome, cargo (deixe '' se não souber), e-mail pessoal
const PESSOAS = [
  { arq: 'denise-barbati', nome: 'Denise Barbati', cargo: '', email: 'denise.barbati@advmtech.com.br' },
  { arq: 'valeria-andrade', nome: 'Valéria Andrade', cargo: '', email: 'valeria.andrade@advmtech.com.br' },
];
const OUT = R + 'papelaria/impressao/';
fs.mkdirSync(OUT, { recursive: true });
const B = 35;                       // 3 mm a 300 dpi
const CW = 1063 + 2 * B, CH = 591 + 2 * B;   // 96 x 56 mm

const frente = `<div style="width:${CW}px;height:${CH}px;background:#06cc3e;display:grid;place-items:center">${img('logo-vertical-fundo-verde.svg', 'height:330px')}</div>`;
const verso = p => `<div style="width:${CW}px;height:${CH}px;background:#07120b;color:#effaf2;position:relative">
  ${img('simbolo-fundo-escuro.svg', `width:96px;position:absolute;right:${72 + B}px;top:${62 + B}px`)}
  <div style="position:absolute;left:${72 + B}px;top:${62 + B}px"><div class="o" style="font-size:54px">${p.nome}</div>${p.cargo ? `<div style="font-size:26px;color:#b9f0cb;margin-top:8px">${p.cargo}</div>` : ''}</div>
  <div style="position:absolute;left:${72 + B}px;bottom:${62 + B}px;font-size:25px;line-height:1.7;color:#d2f3dc">(11) 94506-7587<br>${p.email}<br>advmtech.com.br<br>Praça Barão de Japurá, 195, São Paulo, SP</div></div>`;

const PW = 2480 + 2 * B, PH = 3508 + 2 * B;      // 216 x 303 mm
const timbrado = `<div style="width:${PW}px;height:${PH}px;background:#fff;position:relative;color:#0c2415;overflow:hidden">
  <div style="position:absolute;left:${220 + B}px;top:${200 + B}px">${img('logo-horizontal-fundo-claro.svg', 'height:170px')}</div>
  <div style="position:absolute;right:0;top:0;width:${560 + B}px;height:${560 + B}px;opacity:.14">${brk('#06cc3e', 16)}</div>
  <div style="position:absolute;left:${220 + B}px;right:${220 + B}px;bottom:${200 + B}px;border-top:4px solid #06cc3e;padding-top:40px;font-size:38px;color:#3f644a;display:flex;justify-content:space-between"><span>ADVM tecnologia · CNPJ 47.141.967/0001-57</span><span>(11) 94506-7587 · comercial@advmtech.com.br</span></div></div>`;

(async () => {
  const b = await chromium.launch(); const pg = await b.newPage();
  const shot = async (name, w, h, body) => {
    await pg.setViewportSize({ width: w, height: h });
    await pg.setContent(`<html><head>${base}</head><body>${body}</body></html>`);
    await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(250);
    await pg.screenshot({ path: OUT + name });
  };
  await shot('cartao-frente.png', CW, CH, frente);
  for (const p of PESSOAS) await shot(`cartao-verso-${p.arq}.png`, CW, CH, verso(p));
  await shot('papel-timbrado-a4.png', PW, PH, timbrado);
  await b.close();
  fs.writeFileSync(OUT + 'pessoas.json', JSON.stringify(PESSOAS));
  console.log('ok', PESSOAS.length, 'pessoas');
})();
