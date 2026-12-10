// Motion graphic "Projeção do plano Crescimento": mês a mês, passo a passo (dezembro de preparação, gravações a partir de janeiro,
// contrato mínimo de 6 meses), com narração, efeitos sonoros e trilha.
// Rode:  node ferramentas/motion_projecao.js  [--preview] [--mix]   (precisa de ffmpeg e de ferramentas/sfx_projecao.py)
// Entradas: narração em ferramentas/projecao-narracao/n0..n6.wav (gerada pela Speko; textos em ferramentas/projecao-narracao/roteiro.txt).
// Saída: identidade-advm/instagram/projecao-crescimento.mp4. TUDO É ILUSTRAÇÃO: os números do relatório são EXEMPLO.
const fs = require('fs'), os = require('os'), path = require('path');
const { spawn, spawnSync } = require('child_process');
const { chromium } = require('playwright');
const src = fs.readFileSync(__dirname + '/mk.js', 'utf8');
const head = src.slice(0, src.indexOf('const T=['));
const { img, base, R } = new Function('require', 'process', head + '; return {img,base,brk,R,L};')(require, process);
const CURTA = process.argv.includes('--curta');   // versão curta (~50 s), narração em projecao-narracao-curta/c0..c6.wav
const IG = R + 'instagram/', NARR = __dirname + (CURTA ? '/projecao-narracao-curta/' : '/projecao-narracao/');
const TAG = CURTA ? '_projc' : '_proj';
const durOf = f => parseFloat(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }).stdout);
const U = f => 'file://' + f;
const FPS = 30;
let DUR = 90.5, Z = 1, INTRO = { a: 1.0, b: 4.3 };
// cenas: 0 abertura | 1 dezembro | 2 janeiro | 3 fevereiro | 4 março | 5 abril a junho | 6 fecho
let SC = [[0, 8.7], [8.7, 24.8], [24.8, 36.6], [36.6, 49.2], [49.2, 63.6], [63.6, 74.9], [74.9, 90.5]];
let NAR = [[0.6, 'n0'], [8.95, 'n1'], [25.07, 'n2'], [36.83, 'n3'], [49.45, 'n4'], [63.86, 'n5'], [75.11, 'n6']];
// momentos-chave (segundos)
let K = {
  dez: { badge: 11.2, s: [13.5, 14.9, 19.4, 21.6] },
  jan: { c: 26.0, g1: 28.2, g2: 29.4, perfis: 31.2, cal: 32.6 },
  fev: { tile: 37.0, cnt: 39.4, ad: 41.9, nb: 44.5 },
  mar: { rep: 49.6, k1: 52.1, k2: 54.5, k3: 56.5, bars: 57.6, stamp: 59.5, toast: 61.6 },
  abj: { ch: 64.0, it: [66.4, 67.4, 68.3, 69.3, 70.7], bar: [64.5, 73.0], done: 73.5 },
  fim: { road: 75.2, final: 78.4, plan: 83.2, cta: 85.0 },
};
if (CURTA) {
  const names = ['c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6'];
  const D = names.map(n => durOf(NARR + n + '.wav'));
  let t0 = 0.5; const st = [];
  D.forEach(d => { st.push(t0); t0 += d + 0.35; });
  NAR = st.map((x, i) => [x, names[i]]);
  DUR = Math.ceil((st[6] + D[6] + 3.2) * 2) / 2;
  SC = [[0, st[1] - 0.2]]; for (let i = 1; i <= 5; i++) SC.push([st[i] - 0.2, st[i + 1] - 0.2]); SC.push([st[6] - 0.2, DUR]);
  Z = 0.6; INTRO = { a: 0.8, b: 2.0 };
  K = {
    dez: { badge: st[1] + 0.6, s: [st[1] + 3.8, st[1] + 4.6, st[1] + 5.4, st[1] + 6.2] },
    jan: { c: st[2] + 0.4, g1: st[2] + 1.7, g2: st[2] + 2.5, perfis: st[2] + 3.4, cal: st[2] + 4.1 },
    fev: { tile: st[3] + 0.3, cnt: st[3] + 2.9, ad: st[3] + 5.2, nb: st[3] + 6.4 },
    mar: { rep: st[4] + 0.2, k1: st[4] + 1.9, k2: st[4] + 3.6, k3: st[4] + 4.8, bars: st[4] + 5.3, stamp: st[4] + 7.0, toast: st[4] + 7.8 },
    abj: { ch: st[5] + 0.2, it: [st[5] + 0.9, st[5] + 1.4, st[5] + 1.9, st[5] + 2.4, st[5] + 2.9], bar: [st[5] + 0.4, st[5] + 4.6], done: st[5] + 4.8 },
    fim: { road: st[6] + 60, final: st[6] - 0.1, plan: st[6] + 0.4, cta: st[6] + 1.5 },
  };
}

/* ---------- eventos sonoros ---------- */
const FX = [];
const fx = (t, k) => FX.push({ t, k });
SC.slice(1).forEach(([b]) => fx(b - 0.25, 'rush'));
fx(1.95, 'thunk'); fx(INTRO.b + 0.2, 'pop');
fx(K.dez.badge, 'pop'); K.dez.s.forEach(t => { fx(t, 'click'); fx(t + 0.12, 'pop'); }); fx(K.dez.s[1] + 0.8, 'chime');
fx(K.jan.c, 'pop'); fx(K.jan.g1 - 0.2, 'beep'); fx(K.jan.g1 + 0.6, 'shutter'); fx(K.jan.g2 - 0.2, 'beep'); fx(K.jan.g2 + 0.6, 'shutter');
[0, .5, 1.0].forEach(d => { fx(K.jan.perfis + d * Z, 'click'); fx(K.jan.perfis + d * Z + .1, 'pop'); });
for (let i = 0; i < 20; i++) fx(K.jan.cal + i * 0.13 * Z, 'tick'); fx(K.jan.cal + 20 * 0.13 * Z, 'chime');
for (let i = 0; i < 9; i++) fx(K.fev.tile + i * 0.45 * Z, 'pop');
for (let i = 0; i < 12; i++) fx(K.fev.cnt + i * 0.15 * Z, 'tick'); fx(K.fev.ad - 0.3, 'rush'); fx(K.fev.ad + 0.1, 'ping'); fx(K.fev.nb, 'chime');
fx(K.mar.rep, 'pop');
for (let i = 0; i < 14; i++) fx(K.mar.k1 + i * 0.13 * Z, 'tick');
for (let i = 0; i < 10; i++) fx(K.mar.k2 + i * 0.13 * Z, 'tick');
fx(K.mar.k3, 'pop'); for (let i = 0; i < 8; i++) fx(K.mar.k3 + .2 + i * 0.13 * Z, 'tick');
[0, .5, 1.0, 1.5].forEach(d => fx(K.mar.bars + d * Z, 'rush')); fx(K.mar.stamp, 'chime'); fx(K.mar.toast, 'ding');
[0, .4, .8].forEach(d => fx(K.abj.ch + d * Z, 'click')); K.abj.it.forEach(t => { fx(t, 'tick'); fx(t + .05, 'pop'); }); fx(K.abj.done, 'chime');
for (let i = 0; i < 7; i++) fx(K.fim.road + i * 0.35 * Z, 'click');
fx(K.fim.final - 0.2, 'rush'); fx(K.fim.plan, 'chime'); fx(K.fim.cta, 'pop'); fx(K.fim.cta + .1, 'swell');
fs.writeFileSync(IG + (CURTA ? 'projecao-curta-sfx.json' : 'projecao-sfx.json'), JSON.stringify({ dur: DUR, ev: FX }));

const sym = (c = '#b9f0cb', w = 100) => `<svg viewBox="0 0 100 100" style="width:${w}px;height:${w}px"><path d="M12 34V12H34M66 12H88V34M88 66V88H66M34 88H12V66" fill="none" stroke="#06cc3e" stroke-width="7" stroke-linecap="square"/><path d="M32 70L50 30L68 70" fill="none" stroke="${c}" stroke-width="7.5"/><path d="M40 58H60" fill="none" stroke="${c}" stroke-width="5"/></svg>`;
const tile = n => U(IG + `post-${n}.png`);
const avatar = U(R + 'redes/avatar-1080.png');
const BR = 'M12 34V12H34M66 12H88V34M88 66V88H66M34 88H12V66';
const row = (n, t, sub) => `<div class="rw" style="display:flex;gap:26px;align-items:center;padding:22px 0;border-bottom:1px solid #1a3a28;opacity:0"><span style="width:74px;height:74px;border-radius:50%;background:#06cc3e;color:#07120b;display:grid;place-items:center;font:700 40px Inter;flex:none">${n}</span><div><div style="font:500 42px/1.15 Outfit">${t}</div><div style="font-size:27px;color:#a8cdb6;margin-top:4px">${sub}</div></div></div>`;
const road = ['Dez', 'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'];

const html = `<html><head>${base}<style>
body{width:1080px;height:1920px;overflow:hidden;background:#07120b;color:#effaf2;position:relative;font-family:Inter,sans-serif}
.sc{position:absolute;inset:0;display:none}.abs{position:absolute;left:0;right:0;text-align:center}
.card{position:absolute;left:80px;width:920px;background:#0e2015;border:2px solid #1a3a28;border-radius:36px;padding:34px 40px}
.card h3{font:500 52px/1.1 Outfit;margin:0 0 6px}.card .s{font-size:30px;color:#a8cdb6}
.pill{display:inline-flex;align-items:center;gap:12px;background:#0f2a18;border:2px solid #1a3a28;border-radius:99px;padding:12px 24px;font:600 32px Inter;margin:18px 14px 0 0}
.pill i{width:36px;height:36px;border-radius:50%;background:#06cc3e;color:#07120b;display:inline-grid;place-items:center;font:700 22px Inter;font-style:normal}
.cell{width:128px;height:44px;border-radius:10px;background:#12301d;border:2px solid #1a3a28}
#step{position:absolute;left:0;right:0;top:90px;display:flex;justify-content:center;gap:12px;opacity:0}
#step div{font:600 28px Outfit;padding:12px 26px;border-radius:99px;border:2px solid #1a3a28;color:#6e9580}
#step div.on{background:#06cc3e;border-color:#06cc3e;color:#07120b}
.big{font:500 120px/1 Outfit}.sub{font-size:42px;color:#a8cdb6}
.kpi{position:absolute;top:140px;width:272px;background:#0f2a18;border-radius:28px;padding:22px 20px}
.kpi small{display:block;font-size:24px;color:#a8cdb6;line-height:1.2;height:58px}.kpi b{font:600 76px/1 Outfit;color:#5be887}
.bar{display:flex;align-items:center;gap:18px;margin:30px 0;font-size:34px}.bar span{width:220px;color:#d2f3dc}.bar div{height:48px;border-radius:10px;background:linear-gradient(90deg,#06cc3e,#5be887);width:0}.bar em{font:600 38px Outfit;font-style:normal;color:#effaf2}
#wipe{position:absolute;inset:0;background:#06cc3e;transform:translateX(-100%);z-index:50}
#disc{position:absolute;left:60px;right:60px;bottom:50px;text-align:center;font-size:25px;color:#86b193;opacity:0;z-index:40}
.phone{position:absolute;left:70px;top:390px;width:540px;height:900px;background:#111;border-radius:70px;box-shadow:0 0 0 3px #2a3a30,0 30px 80px #000a;overflow:hidden}
.phone .in{position:absolute;left:14px;top:14px;width:390px;height:752px;background:#fff;color:#262626;transform:scale(1.3);transform-origin:0 0;border-radius:26px;overflow:hidden}
.ptile{width:129.3px;height:129.3px;display:block;opacity:0}
</style></head><body>
<svg id="bg" width="1080" height="1920" style="position:absolute;inset:0"></svg>
<div style="position:absolute;inset:0;background:radial-gradient(ellipse 90% 60% at 50% 45%,transparent 0,#07120bcc 100%)"></div>
<div id="step"><div>Dez</div><div>Jan</div><div>Fev</div><div>Mar</div><div>Abr a Jun</div></div>

<div class="sc" id="s0">
 <svg viewBox="0 0 100 100" style="position:absolute;left:340px;top:330px;width:400px;height:400px;overflow:visible"><path id="br0" pathLength="1" d="${BR}" fill="none" stroke="#06cc3e" stroke-width="7" stroke-linecap="square" stroke-dasharray="1 1"/><g id="A0"><path d="M32 70L50 30L68 70" fill="none" stroke="#b9f0cb" stroke-width="7.5"/><path d="M40 58H60" fill="none" stroke="#b9f0cb" stroke-width="5"/></g></svg>
 <div id="t0a" class="abs" style="top:800px;font:500 112px/1.05 Outfit;padding:0 50px">Imagine a ADVM<br><span style="color:#06cc3e">nos próximos 6 meses</span></div>
 <div id="t0b" class="abs" style="top:1240px"><span style="display:inline-block;border:3px solid #06cc3e;color:#5be887;font:600 46px Outfit;padding:18px 48px;border-radius:99px">Plano Crescimento</span><div style="font-size:36px;color:#a8cdb6;margin-top:30px">Mês a mês, passo a passo</div></div>
</div>

<div class="sc" id="s1">
 <div id="h1" class="abs" style="top:190px"><div class="big" style="color:#06cc3e">Dezembro</div><div class="sub">Preparação</div></div>
 <div id="bd" class="abs" style="top:470px"><span style="display:inline-flex;gap:14px;align-items:center;background:#2a2410;border:2px solid #d6b25e;color:#e8c97a;font:600 34px Inter;padding:16px 34px;border-radius:99px">⏸ Sem gravações em dezembro: fim de ano</span></div>
 <div id="dl" class="card" style="top:620px;height:820px;padding:10px 44px">
  ${row(1, 'Contrato e entrada', 'Começamos oficialmente')}
  ${row(2, 'Identidade visual', 'Pronta em cerca de 3 semanas, com o brinde impresso')}
  ${row(3, 'Registro da marca', 'Busca e pedido de registro no INPI')}
  ${row(4, 'Perfis e calendário', 'Tudo pronto para entrar no ar em janeiro')}
 </div>
</div>

<div class="sc" id="s2">
 <div id="h2" class="abs" style="top:190px"><div class="big" style="color:#06cc3e">Janeiro</div><div class="sub">Começam as gravações</div></div>
 <div id="cC" class="card" style="top:480px;height:330px"><div style="display:flex;gap:34px;align-items:center">
  <div style="position:relative;width:220px;height:170px;background:#0b1c11;border-radius:18px;flex:none"><svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:10px;width:200px;height:150px"><path d="${BR}" fill="none" stroke="#06cc3e" stroke-width="5"/></svg><div id="rec" style="position:absolute;left:22px;top:20px;font:700 22px Inter;color:#ff5a5a">● REC</div></div>
  <div><h3>2 gravações presenciais</h3><div class="s">Por mês, nas suas obras, com autorização do cliente</div><div style="display:flex;gap:16px;margin-top:20px"><span id="g1" class="pill" style="margin:0;opacity:.35">1ª gravação</span><span id="g2" class="pill" style="margin:0;opacity:.35">2ª gravação</span></div></div></div></div>
 <div id="cA" class="card" style="top:840px;height:300px"><h3>Perfis no ar</h3><div class="s">Instagram, LinkedIn e Google</div><div><span class="pill pp"><i>✓</i>Instagram</span><span class="pill pp"><i>✓</i>LinkedIn</span><span class="pill pp"><i>✓</i>Google</span></div></div>
 <div id="cB" class="card" style="top:1170px;height:440px"><h3>Calendário de conteúdo</h3><div class="s">20 posts e 6 vídeos planejados para o mês</div><div id="cal" style="display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin-top:22px"></div></div>
</div>

<div class="sc" id="s3">
 <div id="h3" class="abs" style="top:190px"><div class="big" style="color:#06cc3e">Fevereiro</div><div class="sub">O perfil ganha vida</div></div>
 <div class="phone"><div class="in">
  <div style="height:44px;padding:14px 28px 0;display:flex;justify-content:space-between;font:600 15px Inter"><span>9:41</span><span>5G ▮▮▮</span></div>
  <div style="padding:0 16px;font-weight:700;font-size:17px;height:40px;display:flex;align-items:center">advmtecnologia ✓</div>
  <div style="display:flex;align-items:center;gap:18px;padding:8px 16px"><div style="width:80px;height:80px;border-radius:50%;overflow:hidden;border:1px solid #dbdbdb"><img src="${avatar}" style="width:100%;height:100%"></div><div style="flex:1;text-align:center;font-size:12px"><b id="np" style="font-size:20px">0</b><br>publicações</div></div>
  <div style="padding:4px 16px 8px;font-size:13px;line-height:1.4"><b>ADVM tecnologia</b><br>Segurança eletrônica · +300 obras<br><span style="color:#00376b">advmtech.com.br</span></div>
  <div id="grid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:2px;border-top:1px solid #dbdbdb;padding-top:2px">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<img class="ptile" src="${tile(n)}">`).join('')}</div>
 </div></div>
 <div id="k2" class="card" style="left:640px;top:400px;width:370px;height:380px;padding:26px 24px"><div class="s">Todo mês</div><div style="display:flex;align-items:baseline;gap:16px;margin-top:10px"><b id="c20" style="font:600 92px/1 Outfit;color:#5be887">0</b><span class="s" style="font-size:34px">posts</span></div><div style="display:flex;align-items:baseline;gap:16px;margin-top:6px"><b id="c6" style="font:600 92px/1 Outfit;color:#5be887">0</b><span class="s" style="font-size:34px">vídeos curtos</span></div><div class="s" style="margin-top:14px;line-height:1.3;font-size:26px">Reels gravados em obra</div></div>
 <div id="ad" class="card" style="left:640px;top:830px;width:370px;height:400px;padding:26px"><div class="s">Anúncios</div><h3 style="margin-top:8px">Campanha ativa</h3><div style="display:flex;align-items:center;gap:12px;margin-top:20px"><span id="dot" style="width:22px;height:22px;border-radius:50%;background:#06cc3e;display:block"></span><span class="s">Instagram e Google</span></div><div class="s" style="margin-top:20px;line-height:1.3">Gestão por nossa conta. A verba é paga direto às plataformas.</div></div>
 <div id="nb" class="card" style="left:70px;top:1470px;width:940px;height:160px;border-color:#06cc3e;display:flex;align-items:center;gap:26px"><span style="width:64px;height:64px;border-radius:50%;background:#06cc3e;color:#07120b;display:grid;place-items:center;font:700 38px Inter;flex:none">✓</span><div><h3 style="font-size:46px">Sem equipe de marketing</h3><div class="s">A gente grava, publica e cuida de tudo.</div></div></div>
</div>

<div class="sc" id="s4">
 <div id="h4" class="abs" style="top:190px"><div class="big" style="color:#06cc3e">Março</div><div class="sub">O primeiro relatório chega</div></div>
 <div id="rep" class="card" style="left:60px;top:470px;width:960px;height:1130px;padding:34px 34px"><div style="display:flex;justify-content:space-between;align-items:center"><h3>Relatório do mês</h3><span id="stamp" style="border:3px solid #d6b25e;color:#d6b25e;font:700 24px Inter;padding:8px 16px;border-radius:12px;letter-spacing:.06em">EXEMPLO ILUSTRATIVO</span></div>
  <div style="position:relative;height:300px"><div class="kpi" style="left:0"><small>Visitas no site</small><b id="v1">0</b></div><div class="kpi" style="left:296px"><small>Cliques no WhatsApp</small><b id="v2">0</b></div><div class="kpi" style="left:592px"><small>Pedidos de orçamento</small><b id="v3">0</b></div></div>
  <h3 style="font-size:40px;margin-top:70px">De onde vieram os pedidos</h3>
  <div id="bars">${[['Instagram', 5], ['Google', 4], ['Anúncios', 3], ['Indicação', 2]].map(([n, v]) => `<div class="bar"><span>${n}</span><div data-w="${v * 150}"></div><em>${v}</em></div>`).join('')}</div>
  <div class="s" style="margin-top:26px;font-size:24px">Exemplo para visualização. Resultados reais variam e não são prometidos.</div></div>
 <div id="toast" style="position:absolute;left:90px;right:90px;top:-220px;background:#fff;color:#111;border-radius:30px;padding:24px 30px;display:flex;gap:22px;align-items:center;box-shadow:0 20px 60px #000a;z-index:20"><span style="width:70px;height:70px;border-radius:50%;background:#25d366;display:grid;place-items:center;font-size:38px;flex:none">✆</span><div><b style="font:600 32px Inter">Novo pedido de orçamento</b><div style="font-size:26px;color:#555;margin-top:2px">Condomínio, 120 apartamentos (exemplo)</div></div></div>
</div>

<div class="sc" id="s5">
 <div id="h5" class="abs" style="top:190px"><div class="big" style="color:#06cc3e;font-size:104px">Abril a junho</div><div class="sub">O ritmo se mantém</div></div>
 <div id="chs" style="position:absolute;left:80px;right:80px;top:470px;display:flex;justify-content:space-between">${['Abril', 'Maio', 'Junho'].map(m => `<div class="ch" style="width:280px;text-align:center;opacity:0;background:#0f2a18;border:2px solid #06cc3e;border-radius:99px;padding:20px 0;font:600 44px Outfit;color:#5be887">${m}</div>`).join('')}</div>
 <div id="ck" class="card" style="top:640px;height:640px;padding:14px 44px">
  ${['Duas gravações presenciais por mês', '20 posts por mês', '6 vídeos curtos por mês', 'Anúncios ajustados', 'Relatório todo mês'].map(t => `<div class="ci" style="display:flex;gap:24px;align-items:center;padding:20px 0;border-bottom:1px solid #1a3a28;font:500 42px Outfit;opacity:0"><span style="width:56px;height:56px;border-radius:50%;background:#06cc3e;color:#07120b;display:grid;place-items:center;font:700 34px Inter;flex:none">✓</span>${t}</div>`).join('')}
 </div>
 <div id="pg" class="card" style="top:1320px;height:230px;border-color:#06cc3e"><div style="display:flex;justify-content:space-between;align-items:baseline"><h3 style="font-size:46px">Contrato mínimo</h3><b id="pgt" style="font:600 56px Outfit;color:#5be887">0 de 6 meses</b></div><div style="height:22px;border-radius:12px;background:#12301d;margin-top:22px;overflow:hidden"><div id="pgb" style="height:100%;width:0;background:linear-gradient(90deg,#06cc3e,#5be887)"></div></div></div>
</div>

<div class="sc" id="s6">
 <div id="rd" style="position:absolute;left:0;right:0;top:0;bottom:0">
  <div class="abs" style="top:240px;font:500 84px/1.05 Outfit;padding:0 60px">Os 6 meses do <span style="color:#06cc3e">contrato mínimo</span></div>
  <div id="road" style="position:absolute;left:50px;right:50px;top:620px;display:flex;justify-content:space-between">${road.map((m, i) => `<div class="rn" style="width:132px;text-align:center;opacity:0"><div style="width:112px;height:112px;border-radius:50%;margin:0 auto 12px;display:grid;place-items:center;font:600 36px Outfit;${i === 0 ? 'background:#2a2410;border:3px solid #d6b25e;color:#e8c97a' : 'background:#06cc3e;color:#07120b'}">${i === 0 ? '·' : i}</div><div style="font:500 30px Outfit;color:${i === 0 ? '#e8c97a' : '#d2f3dc'}">${m}</div></div>`).join('')}</div>
  <div class="abs" style="top:880px;font-size:36px;color:#a8cdb6;padding:0 70px;line-height:1.4">Dezembro é preparação, sem gravações.<br>As gravações e o conteúdo mensal começam em janeiro.</div>
 </div>
 <div id="fin" style="position:absolute;inset:0;background:#06cc3e;display:none;color:#07120b;text-align:center">
  <div style="position:absolute;left:0;right:0;top:330px">${img('logo-horizontal-fundo-verde.svg', 'width:780px')}</div>
  <div style="position:absolute;left:70px;right:70px;top:700px;font:500 100px/1.04 Outfit">A marca da ADVM do tamanho das suas obras.</div>
  <div id="pl" style="position:absolute;left:0;right:0;top:1100px"><div style="font:600 64px Outfit">Plano Crescimento</div><div style="font-size:32px;margin-top:10px;color:#0c2415;padding:0 60px;line-height:1.3">20 posts · 6 vídeos · 2 gravações por mês<br>Contrato mínimo de 6 meses</div></div>
  <div id="cta" style="position:absolute;left:0;right:0;top:1360px"><span style="display:inline-block;background:#07120b;color:#06cc3e;font:600 62px Outfit;padding:28px 70px;border-radius:99px">Vamos começar?</span><div style="font:600 38px Inter;margin-top:34px">advmtech.com.br</div></div>
 </div>
</div>
<div id="disc">Exemplo ilustrativo para visualização. Resultados reais variam e não são prometidos.</div>
<div id="wipe"></div>
</body></html>`;

const renderFn = `(() => {
 const D=${JSON.stringify({ SC, K, Z, INTRO })};const K=D.K,Z=D.Z,INTRO=D.INTRO;
 const E={out:p=>1-Math.pow(1-p,3),io:p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2,back:p=>{const c=1.70158,d=c+1;return 1+d*Math.pow(p-1,3)+c*Math.pow(p-1,2)}};
 const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));const sg=(t,a,b)=>cl((t-a)/(b-a));const $=id=>document.getElementById(id);
 const bg=$('bg');let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 let h='';for(let i=0;i<13;i++){const x=40+i*83;h+='<line x1="'+x+'" y1="0" x2="'+x+'" y2="1920" stroke="#0e2a19" stroke-width="2"/>';}
 for(let i=0;i<22;i++){const y=rnd()*1920,x=40+Math.floor(rnd()*12)*83,w=83*(1+Math.floor(rnd()*3));h+='<path d="M'+x+' '+y+'H'+(x+w)+'" stroke="#123522" stroke-width="2" fill="none"/>';}
 bg.innerHTML=h;const dots=[];for(let i=0;i<14;i++){const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('r',5);c.setAttribute('fill','#06cc3e');bg.appendChild(c);dots.push({c,x:40+Math.floor(rnd()*13)*83,o:rnd()*1920,s:90+rnd()*140});}
 const cal=$('cal');for(let i=0;i<20;i++){const d=document.createElement('div');d.className='cell';cal.appendChild(d);}
 const cells=[...cal.children],pps=[...document.querySelectorAll('.pp')],tiles=[...document.querySelectorAll('.ptile')],barsEl=[...document.querySelectorAll('.bar div')];
 const rws=[...document.querySelectorAll('.rw')],chs=[...document.querySelectorAll('.ch')],cis=[...document.querySelectorAll('.ci')],rns=[...document.querySelectorAll('.rn')];
 const act=(id,v)=>{const e=$(id);e.style.opacity=v;e.style.transform='translateY('+(40*(1-v))+'px)';};
 const pop=(e,v)=>{e.style.opacity=cl(v);e.style.transform='scale('+(.85+.15*cl(v))+')';};
 window.render=function(t){
  dots.forEach(d=>{const y=((t*d.s+d.o)%2100)-90;d.c.setAttribute('cx',d.x);d.c.setAttribute('cy',y);d.c.setAttribute('opacity',.35+.4*Math.sin(t*3+d.o));});
  let cur=0;for(let i=0;i<D.SC.length;i++)if(t>=D.SC[i][0])cur=i;
  document.querySelectorAll('.sc').forEach((e,i)=>e.style.display=i===cur?'block':'none');
  let wx=-100;for(let i=1;i<D.SC.length;i++){const b=D.SC[i][0];if(t>=b-.3&&t<b)wx=-100+100*E.io((t-(b-.3))/.3);else if(t>=b&&t<b+.3)wx=100*E.io((t-b)/.3);}
  $('wipe').style.transform='translateX('+wx+'%)';
  const st=$('step');st.style.opacity=cur>=1&&cur<=5?1:0;[...st.children].forEach((c,i)=>c.classList.toggle('on',i===cur-1));
  const dsc=(cur===4&&t>K.mar.rep)||(cur===6&&t>K.fim.final);$('disc').style.opacity=dsc?1:(cur>=1&&cur<=5)?.5:0;$('disc').style.color=cur===6?'#0c2415':'#86b193';
  const s0=D.SC[cur][0];
  if(cur===0){
   const pb=sg(t,.3,1.4);$('br0').style.strokeDashoffset=1-E.out(pb);const pa=sg(t,1.2,1.95);$('A0').setAttribute('transform','translate(0 '+(-70*(1-E.back(pa)))+')');$('A0').style.opacity=cl(pa*4);
   act('t0a',E.out(sg(t,INTRO.a,INTRO.a+.7)));act('t0b',E.out(sg(t,INTRO.b,INTRO.b+.6)));
  }
  if(cur===1){
   act('h1',E.out(sg(t,s0+.15,s0+.7)));act('bd',E.out(sg(t,K.dez.badge,K.dez.badge+.5)));
   act('dl',E.out(sg(t,K.dez.s[0]-.3,K.dez.s[0]+.1)));
   rws.forEach((r,i)=>{const q=E.out(sg(t,K.dez.s[i],K.dez.s[i]+.5));r.style.opacity=q;r.style.transform='translateX('+(-60*(1-q))+'px)';});
  }
  if(cur===2){
   act('h2',E.out(sg(t,s0+.15,s0+.7)));
   act('cC',E.out(sg(t,K.jan.c,K.jan.c+.5)));const gr=t>K.jan.g1&&t<K.jan.g1+.9||t>K.jan.g2&&t<K.jan.g2+.9;$('rec').style.opacity=gr&&Math.floor(t*3)%2===0?1:gr?.3:0;
   $('g1').style.opacity=t>=K.jan.g1?1:.35;$('g2').style.opacity=t>=K.jan.g2?1:.35;
   act('cA',E.out(sg(t,K.jan.perfis-.3,K.jan.perfis+.2)));pps.forEach((p,i)=>pop(p,E.back(sg(t,K.jan.perfis+i*.5*Z,K.jan.perfis+.5*Z+i*.5*Z))));
   act('cB',E.out(sg(t,K.jan.cal-.4,K.jan.cal+.1)));cells.forEach((c,i)=>{const on=t>=K.jan.cal+i*.13*Z;c.style.background=on?'#06cc3e':'#12301d';c.style.borderColor=on?'#5be887':'#1a3a28';});
  }
  if(cur===3){
   act('h3',E.out(sg(t,s0+.15,s0+.7)));const pho=document.querySelector('.phone');pho.style.opacity=E.out(sg(t,s0+.3,s0+.9));
   tiles.forEach((p,i)=>{const q=E.back(sg(t,K.fev.tile+i*.45*Z,K.fev.tile+.4+i*.45*Z));p.style.opacity=cl(q*2);p.style.transform='scale('+(.7+.3*cl(q))+')';});
   $('np').textContent=Math.min(9,Math.max(0,Math.floor((t-K.fev.tile)/(.45*Z))+1)).toString();
   act('k2',E.out(sg(t,K.fev.cnt-.2,K.fev.cnt+.3)));$('c20').textContent=Math.round(20*E.out(sg(t,K.fev.cnt,K.fev.cnt+1.9*Z)));$('c6').textContent=Math.round(6*E.out(sg(t,K.fev.cnt+1.3*Z,K.fev.cnt+2.8*Z)));
   act('ad',E.out(sg(t,K.fev.ad,K.fev.ad+.5)));$('dot').style.opacity=.5+.5*Math.sin(t*8);$('dot').style.transform='scale('+(1+.25*Math.sin(t*8))+')';
   act('nb',E.out(sg(t,K.fev.nb,K.fev.nb+.5)));
  }
  if(cur===4){
   act('h4',E.out(sg(t,s0+.15,s0+.7)));act('rep',E.out(sg(t,K.mar.rep-.2,K.mar.rep+.4)));
   const k=(id,a,b,max)=>{$(id).textContent=Math.round(max*E.out(sg(t,a,b))).toLocaleString('pt-BR');};
   k('v1',K.mar.k1,K.mar.k1+1.8*Z,1240);k('v2',K.mar.k2,K.mar.k2+1.3*Z,86);k('v3',K.mar.k3,K.mar.k3+1.1*Z,14);
   barsEl.forEach((b,i)=>{b.style.width=(+b.dataset.w*E.out(sg(t,K.mar.bars+i*.5*Z,K.mar.bars+.7*Z+i*.5*Z)))+'px';});
   const hs=1+.06*Math.sin(cl((t-K.mar.stamp)/1.2)*Math.PI);$('stamp').style.transform='scale('+hs+')';$('stamp').style.background=t>K.mar.stamp&&t<K.mar.stamp+1.3?'#d6b25e33':'transparent';
   const ty=E.out(sg(t,K.mar.toast,K.mar.toast+.5));const tout=E.out(sg(t,K.mar.toast+1.3,K.mar.toast+1.8));$('toast').style.top=(-220+330*ty-330*tout)+'px';
  }
  if(cur===5){
   act('h5',E.out(sg(t,s0+.15,s0+.7)));
   chs.forEach((c,i)=>pop(c,E.back(sg(t,K.abj.ch+i*.4*Z,K.abj.ch+.4*Z+i*.4*Z))));
   act('ck',E.out(sg(t,K.abj.it[0]-.4,K.abj.it[0]+.1)));
   cis.forEach((c,i)=>{const q=E.out(sg(t,K.abj.it[i],K.abj.it[i]+.4));c.style.opacity=q;c.style.transform='translateX('+(-50*(1-q))+'px)';});
   act('pg',E.out(sg(t,K.abj.bar[0],K.abj.bar[0]+.5)));const bp=E.io(sg(t,K.abj.bar[0]+.3,K.abj.bar[1]));$('pgb').style.width=(bp*100)+'%';$('pgt').textContent=(t>=K.abj.done?'6':Math.min(6,Math.floor(bp*6.99)))+' de 6 meses';
  }
  if(cur===6){
   rns.forEach((r,i)=>{const q=E.back(sg(t,K.fim.road+i*.35*Z,K.fim.road+.4+i*.35*Z));r.style.opacity=cl(q);r.style.transform='scale('+(.7+.3*cl(q))+')';});
   $('rd').style.display=Z<1?'none':'block';
   const fi=sg(t,K.fim.final,K.fim.final+.7);$('fin').style.display=fi>0?'block':'none';$('fin').style.opacity=fi;
   act('pl',E.out(sg(t,K.fim.plan,K.fim.plan+.6)));const c=E.back(sg(t,K.fim.cta,K.fim.cta+.6));$('cta').style.opacity=cl(c);$('cta').style.transform='scale('+(.8+.2*cl(c)+.03*Math.sin(t*5))+')';
  }
 };
})()`;

(async () => {
  const tmp = path.join(os.tmpdir(), 'advm-projecao.html'); fs.writeFileSync(tmp, html);
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('pageerror', e => console.log('ERRO', e.message));
  await pg.goto(U(tmp)); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(800);
  await pg.evaluate(renderFn);
  if (process.argv.includes('--preview')) {
    const ts = (process.argv.find(a => a.startsWith('--t=')) || (CURTA ? '--t=1,6,11,13,17,21,25,28,31,35,38,41,44,47,49' : '--t=5,12,17,22,28,30,34,40,44,53,58,62,66,71,76,80,86')).slice(4).split(',').map(Number);
    for (const t of ts) { await pg.evaluate(t => window.render(t), t); await pg.screenshot({ path: IG + `_pj-${t}.png` }); }
    await b.close(); console.log('previews'); return;
  }
  const silent = IG + TAG + '-mudo.mp4';
  const soMix = process.argv.includes('--mix') && fs.existsSync(silent);
  if (!soMix) {
    const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'veryfast', silent], { stdio: ['pipe', 'ignore', 'ignore'] });
    const total = Math.round(FPS * DUR);
    for (let f = 0; f < total; f++) {
      await pg.evaluate(t => window.render(t), f / FPS);
      const buf = await pg.screenshot({ type: 'jpeg', quality: 95 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await b.close();
  spawnSync('python3', [__dirname + '/sfx_projecao.py', IG + (CURTA ? 'projecao-curta-sfx.json' : 'projecao-sfx.json'), IG + TAG + '-bed.wav'], { stdio: 'inherit' });
  const ins = ['-i', silent, '-i', IG + TAG + '-bed.wav', '-i', IG + TAG + '-bed-sfx.wav'];
  NAR.forEach(([t, n]) => ins.push('-i', NARR + n + '.wav'));
  let fc = '';
  NAR.forEach(([t, n], i) => { fc += `[${i + 3}:a]aresample=44100,aformat=channel_layouts=stereo,adelay=${Math.round(t * 1000)}|${Math.round(t * 1000)}[v${i}];`; });
  fc += NAR.map((_, i) => `[v${i}]`).join('') + `amix=inputs=${NAR.length}:normalize=0,apad=whole_dur=${DUR},volume=1.6,asplit=2[voz][vsc];`;
  fc += `[1:a]volume=0.8[mus];[mus][vsc]sidechaincompress=threshold=0.015:ratio=10:attack=15:release=500[md];[2:a]volume=0.9[fx];[md][fx][voz]amix=inputs=3:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=9[out]`;
  const r = spawnSync('ffmpeg', ['-y', ...ins, '-filter_complex', fc, '-map', '0:v', '-map', '[out]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', String(DUR), '-movflags', '+faststart', IG + (CURTA ? 'projecao-crescimento-curta.mp4' : 'projecao-crescimento.mp4')], { encoding: 'utf8' });
  if (r.status !== 0) { console.log(r.stderr.slice(-1500)); process.exit(1); }
  fs.rmSync(silent); fs.rmSync(IG + TAG + '-bed.wav'); fs.rmSync(IG + TAG + '-bed-sfx.wav');
  console.log('video ok');
})();
