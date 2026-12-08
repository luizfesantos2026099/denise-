// Gera o MOCKUP do Instagram da ADVM (9 posts de exemplo + perfil no celular).
// Rode:  node ferramentas/instagram.js   (saída em identidade-advm/instagram/)
// Tudo é ILUSTRAÇÃO de apresentação: nome de usuário e textos dos posts são exemplos.
const fs = require('fs');
const { chromium } = require('playwright');
const src = fs.readFileSync(__dirname + '/mk.js', 'utf8');
const head = src.slice(0, src.indexOf('const T=['));
const { img, base, brk, R } = new Function('require', 'process', head + '; return {img,base,brk,R,L};')(require, process);
const OUT = R + 'instagram/';
fs.mkdirSync(OUT, { recursive: true });

const S = (b, extra = '') => `<div style="width:1080px;height:1080px;position:relative;overflow:hidden;${extra}">${b}</div>`;
const mini = (c) => `<svg viewBox="0 0 100 100" style="width:74px;height:74px"><path d="M12 34V12H34M66 12H88V34M88 66V88H66M34 88H12V66" fill="none" stroke="#06cc3e" stroke-width="7" stroke-linecap="square"/><path d="M32 70L50 30L68 70" fill="none" stroke="${c}" stroke-width="7.5"/><path d="M40 58H60" fill="none" stroke="${c}" stroke-width="5"/></svg>`;

const tiles = [
  ['p1', S(`<div style="position:absolute;inset:0;background:#06cc3e;color:#07120b;padding:90px;display:flex;flex-direction:column;justify-content:space-between">
    ${img('logo-horizontal-fundo-verde.svg', 'height:96px;align-self:flex-start')}
    <div><div class="o" style="font-size:380px;line-height:.9;font-weight:600">+300</div><h1 style="font-size:96px;line-height:1.05;margin-top:20px">obras entregues em São Paulo e região.</h1></div>
    <div style="font-size:34px;color:#0c2415">Projeto, instalação e integração.</div></div>`)],
  ['p2', S(`<div style="position:absolute;inset:0;background:#07120b;color:#effaf2;padding:90px">
    <div style="position:absolute;right:60px;top:60px;width:300px;height:300px;opacity:.5">${brk('#06cc3e', 6)}</div>
    <div style="font-size:30px;color:#06cc3e;font-weight:600;margin-bottom:24px">Como trabalhamos</div>
    <h1 style="font-size:104px;line-height:1.02;margin-bottom:56px">Tudo começa<br>pelo projeto.</h1>
    ${['Levantamento de riscos', 'Planta técnica', 'Infraestrutura e cabeamento', 'Integração dos sistemas'].map((t, i) => `<div style="display:flex;gap:26px;align-items:center;margin:20px 0;font-size:46px"><span style="width:60px;height:60px;border-radius:50%;background:#06cc3e;color:#07120b;display:grid;place-items:center;font-weight:700;font-size:32px;flex:none">${i + 1}</span>${t}</div>`).join('')}</div>`)],
  ['p3', S(`<div style="position:absolute;inset:0;background:#effaf2;color:#0c2415;padding:90px">
    <div style="font-size:30px;color:#058a2b;font-weight:600;margin-bottom:20px">Integração</div>
    <h1 style="font-size:100px;line-height:1.02">Tudo conversa<br>entre si.</h1>
    <svg viewBox="0 0 400 300" style="position:absolute;left:90px;right:90px;bottom:70px;width:900px;height:560px">
      <g stroke="#06cc3e" stroke-width="3" fill="none"><path d="M200 150L80 60M200 150L320 60M200 150L80 240M200 150L320 240"/></g>
      <g fill="#effaf2" stroke="#0c2415" stroke-width="3"><rect x="40" y="25" width="80" height="70" rx="14"/><rect x="280" y="25" width="80" height="70" rx="14"/><rect x="40" y="205" width="80" height="70" rx="14"/><rect x="280" y="205" width="80" height="70" rx="14"/></g>
      <rect x="160" y="110" width="80" height="80" rx="16" fill="#0c2415"/>
      <path d="M176 172L200 124L224 172" fill="none" stroke="#b9f0cb" stroke-width="7"/><path d="M186 156H214" stroke="#b9f0cb" stroke-width="5"/>
      <g font-family="Inter" font-size="13" fill="#0c2415" text-anchor="middle" font-weight="600"><text x="80" y="66">Câmeras</text><text x="320" y="66">Acesso</text><text x="80" y="246">Incêndio</text><text x="320" y="246">Alarme</text></g></svg></div>`)],
  ['p4', S(`<div style="position:absolute;inset:0;background:#0c2415;color:#effaf2;padding:90px">
    <div style="font-size:30px;color:#06cc3e;font-weight:600;margin-bottom:24px">Dica de segurança</div>
    <h1 style="font-size:96px;line-height:1.04;margin-bottom:50px">4 perguntas antes de instalar câmeras</h1>
    ${['Onde ficam os pontos cegos?', 'A imagem serve à noite?', 'Por quanto tempo gravar?', 'Quem pode ver as imagens?'].map(t => `<div style="font-size:44px;margin:16px 0;color:#d2f3dc;border-left:6px solid #06cc3e;padding-left:24px">${t}</div>`).join('')}</div>`)],
  ['p5', S(`<div style="position:absolute;inset:0;background:#07120b;padding:70px;color:#effaf2;display:flex;flex-direction:column;gap:34px">
    <div style="position:relative;flex:1;background:linear-gradient(135deg,#14311d,#1d4f2c);border-radius:6px"><div style="position:absolute;inset:36px">${brk('#06cc3e', 7)}</div><div style="position:absolute;inset:0;display:grid;place-items:center;color:#86b193;font-size:34px;text-align:center;line-height:1.4">Foto da obra<br>(com autorização do cliente)</div></div>
    <div style="display:flex;justify-content:space-between;align-items:flex-end"><div><div style="font-size:26px;color:#b9f0cb;margin-bottom:8px">Obra entregue</div><h2 style="font-size:64px;line-height:1.05">Nome da obra,<br>cidade</h2></div>${img('simbolo-fundo-escuro.svg', 'width:110px')}</div></div>`)],
  ['p6', S(`<div style="position:absolute;inset:0;background:#effaf2;color:#0c2415;padding:90px;display:flex;flex-direction:column;justify-content:space-between">
    ${img('logo-horizontal-fundo-claro.svg', 'height:96px;align-self:flex-start')}
    <div><div style="font-size:34px;color:#058a2b;margin-bottom:26px;font-weight:600">Controle de acesso</div><h1 style="font-size:120px;line-height:1.0">Quem entra, quando e por onde.</h1></div>
    <div style="font-size:32px;color:#3f644a">Leitores, catracas e cancelas com biometria e crachá.</div></div>`)],
  ['p7', S(`<div style="position:absolute;inset:0;background:radial-gradient(ellipse 80% 70% at 100% 0,#005a1e,transparent 70%),#07120b;color:#effaf2;padding:90px;display:flex;flex-direction:column;justify-content:space-between">
    <div style="font-size:30px;color:#06cc3e;font-weight:600">Alarme de incêndio</div>
    <h1 style="font-size:112px;line-height:1.02">Detector sem manutenção não protege.</h1>
    <div style="display:flex;justify-content:space-between;align-items:flex-end"><div style="font-size:34px;color:#b9f0cb;max-width:640px">Projeto, instalação e revisão periódica.</div>${mini('#b9f0cb')}</div></div>`)],
  ['p8', S(`<div style="position:absolute;inset:0;background:#0c2415;padding:70px;color:#effaf2;display:flex;flex-direction:column;gap:34px">
    <div style="position:relative;flex:1;background:linear-gradient(135deg,#1d4f2c,#14311d);border-radius:6px"><div style="position:absolute;inset:36px">${brk('#b9f0cb', 7)}</div><div style="position:absolute;inset:0;display:grid;place-items:center;color:#86b193;font-size:34px;text-align:center;line-height:1.4">Foto da equipe</div></div>
    <div style="display:flex;justify-content:space-between;align-items:flex-end"><h2 style="font-size:64px;line-height:1.05">Quem faz<br>a diferença</h2>${img('simbolo-fundo-escuro.svg', 'width:110px')}</div></div>`)],
  ['p9', S(`<div style="position:absolute;inset:0;background:#06cc3e;color:#07120b;padding:90px;display:flex;flex-direction:column;justify-content:space-between">
    ${img('logo-horizontal-fundo-verde.svg', 'height:96px;align-self:flex-start')}
    <h1 style="font-size:124px;line-height:1.0">Seu projeto de segurança começa aqui.</h1>
    <div><div style="font-size:50px;font-weight:600">(11) 94506-7587</div><div style="font-size:40px;margin-top:8px;color:#0c2415">advmtech.com.br</div></div></div>`)],
];

(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1080, height: 1080 } });
  for (const [n, body] of tiles) {
    await pg.setContent(`<html><head>${base}</head><body>${body}</body></html>`);
    await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(200);
    await pg.screenshot({ path: OUT + `post-${n.slice(1)}.png` });
  }
  const uri = n => 'data:image/png;base64,' + fs.readFileSync(OUT + `post-${n}.png`).toString('base64');
  const av = 'data:image/png;base64,' + fs.readFileSync(R + 'redes/avatar-1080.png').toString('base64');
  const grid = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<img src="${uri(n)}" style="width:100%;aspect-ratio:1;object-fit:cover;display:block">`).join('');
  const hl = ['Obras', 'Serviços', 'Projetos', 'Equipe', 'Contato'].map(t => `<div style="text-align:center;width:76px"><div style="width:64px;height:64px;border-radius:50%;border:2px solid #dbdbdb;margin:0 auto 6px;padding:3px"><div style="width:100%;height:100%;border-radius:50%;background:#0c2415;display:grid;place-items:center">${mini('#b9f0cb').replace('74px', '34px').replace('74px', '34px')}</div></div><div style="font-size:12px">${t}</div></div>`).join('');
  const phone = `<div style="width:1000px;height:1900px;background:radial-gradient(ellipse 70% 50% at 50% 0,#0c3a1c,transparent 70%),#07120b;display:flex;justify-content:center;align-items:flex-start;padding-top:60px;position:relative">
   <div style="width:460px;height:1000px;background:#fff;border-radius:46px;border:10px solid #111;box-shadow:0 30px 80px #000a;overflow:hidden;color:#262626;font-family:Inter,sans-serif;transform:scale(1.7);transform-origin:top center;margin-top:20px">
    <div style="display:flex;justify-content:space-between;padding:12px 24px 4px;font-size:13px;font-weight:600"><span>17:30</span><span>●●● 5G ▮</span></div>
    <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 16px;font-weight:700;font-size:18px"><span>←&nbsp;&nbsp;advmtecnologia ✓</span><span>⋯</span></div>
    <div style="display:flex;align-items:center;gap:18px;padding:6px 16px"><div style="width:86px;height:86px;border-radius:50%;overflow:hidden;border:1px solid #dbdbdb"><img src="${av}" style="width:100%;height:100%"></div>
      <div style="display:flex;gap:18px;text-align:center;flex:1;justify-content:space-around;font-size:13px"><div><b style="font-size:17px">9</b><br>publicações</div><div><b style="font-size:17px">—</b><br>seguidores</div><div><b style="font-size:17px">—</b><br>seguindo</div></div></div>
    <div style="padding:6px 16px;font-size:13.5px;line-height:1.4"><b>ADVM tecnologia</b><br><span style="color:#737373">Segurança eletrônica</span><br>CFTV · Controle de acesso · Alarme e incêndio<br>+300 obras em São Paulo e região<br>Parceira Intelbras<br><span style="color:#00376b">advmtech.com.br</span></div>
    <div style="display:flex;gap:6px;padding:8px 16px"><div style="flex:1;background:#06cc3e;color:#07120b;border-radius:8px;text-align:center;padding:7px;font-weight:700;font-size:13px">Seguir</div><div style="flex:1;background:#efefef;border-radius:8px;text-align:center;padding:7px;font-weight:600;font-size:13px">Mensagem</div><div style="flex:1;background:#efefef;border-radius:8px;text-align:center;padding:7px;font-weight:600;font-size:13px">E-mail</div></div>
    <div style="display:flex;gap:10px;padding:8px 16px 10px;justify-content:space-between">${hl}</div>
    <div style="display:flex;border-top:1px solid #dbdbdb;border-bottom:1px solid #efefef;font-size:18px"><div style="flex:1;text-align:center;padding:8px;border-bottom:2px solid #262626">▦</div><div style="flex:1;text-align:center;padding:8px;color:#8e8e8e">▶</div><div style="flex:1;text-align:center;padding:8px;color:#8e8e8e">☺</div></div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:2px;margin-top:2px">${grid}</div></div>
   <div style="position:absolute;left:0;right:0;bottom:46px;text-align:center;color:#86b193;font:26px Inter,sans-serif">Ilustração para apresentação: nome de usuário e posts são exemplos.</div></div>`;
  const p2 = await b.newPage({ viewport: { width: 1000, height: 1900 } });
  await p2.setContent(`<html><head>${base}</head><body>${phone}</body></html>`);
  await p2.evaluate(() => document.fonts.ready); await p2.waitForTimeout(400);
  await p2.screenshot({ path: OUT + 'mockup-instagram.png' });
  await b.close(); console.log('ok');
})();
