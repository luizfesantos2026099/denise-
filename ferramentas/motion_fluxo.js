// Motion graphic do FLUXO do cliente: Instagram da ADVM -> link da bio -> site -> formulário -> WhatsApp.
// Usa capturas reais do site (identidade-advm/instagram/fluxo-capturas/, feitas por ferramentas/captura_site_mobile.js).
// Gera o vídeo mudo, os efeitos sonoros (ferramentas/sfx_fluxo.py) e junta tudo.
// Rode:  node ferramentas/motion_fluxo.js        (preview: --preview). Saída: identidade-advm/instagram/fluxo-instagram-site-whatsapp.mp4
// É SIMULAÇÃO para apresentação: usuário do Instagram, nome do cliente, dados do formulário e resposta do WhatsApp são exemplos.
const fs = require('fs'), os = require('os'), path = require('path');
const { spawn, spawnSync } = require('child_process');
const { chromium } = require('playwright');
const src = fs.readFileSync(__dirname + '/mk.js', 'utf8');
const head = src.slice(0, src.indexOf('const T=['));
const { img, base, R } = new Function('require', 'process', head + '; return {img,base,brk,R,L};')(require, process);
const IG = R + 'instagram/', CAP = IG + 'fluxo-capturas/';
const U = f => 'file://' + f;
const rects = JSON.parse(fs.readFileSync(CAP + 'rects.json'));
const FPS = 30, DUR = 38.5;

/* ---------- linha do tempo (segundos) ---------- */
const T = {
  igUp: [2.4, 3.4], tapTile: 3.9, postOpen: [3.95, 4.4], dbl: [5.3, 5.5], tapBack: 6.6, postClose: [6.65, 7.0], igDown: [7.2, 8.0],
  tapLink: 8.7, brIn: [8.9, 9.5], load: [9.5, 10.5],
  home: [[10.9, 0], [11.8, 520], [12.7, 520], [13.6, 1130], [14.5, 1130], [15.4, 1900], [16.0, 1900], [16.6, 0]], tapBtn: 17.1, ov: [17.2, 17.95],
  form: [[18.4, 0], [19.6, 1010]], SC: 1010,
  tapNome: 20.0, kbIn: [20.0, 20.4], typeNome: [20.4, 21.8], tapTel: 22.0, typeTel: [22.3, 23.4], tapTipo: 23.7, tipoOn: 23.95, tapMsg: 24.3, typeMsg: [24.6, 26.4], kbOut: [26.5, 26.9],
  tapSend: 27.4, load2: [27.45, 28.3], waIn: [29.2, 29.8], bubble: 30.3, ticks: 31.1, typing: [31.6, 32.9], reply: 33.0, end: 35.0,
};
const CAPT = [
  [0, '', 'Como o cliente chega até a ADVM', 'Do Instagram ao pedido de orçamento'],
  [1.6, '1', 'Encontra o perfil no Instagram', 'Marca, bio e posts já com a identidade da ADVM'],
  [8.0, '2', 'Toca no link da bio', 'Abre o site direto, dentro do Instagram'],
  [10.5, '3', 'Conhece a empresa', 'Site no celular: obras, serviços e integração'],
  [16.4, '4', 'Toca em "Pedir orçamento"', 'Vai direto para a página de contato'],
  [19.0, '5', 'Preenche os dados', 'Nome, telefone, o que precisa e uma mensagem'],
  [29.0, '6', 'A conversa já começa no WhatsApp', 'A mensagem chega pronta para a equipe responder'],
];
// ações do dedo (coordenadas na tela do celular, 390x844)
const SY = 88; // topo do site dentro do navegador do Instagram
const fx = r => r.x + r.w / 2, fy = r => SY + r.y + r.h / 2 - T.SC;
const ACT = [
  { t: T.igUp[0], k: 'swipe', x: 195, y0: 640, y1: 400, t1: T.igUp[1] },
  { t: T.tapTile, k: 'tap', x: 67, y: null /* medido */ },
  { t: T.dbl[0], k: 'tap', x: 195, y: 329 }, { t: T.dbl[1], k: 'tap', x: 195, y: 329 },
  { t: T.tapBack, k: 'tap', x: 24, y: 64 },
  { t: T.igDown[0], k: 'swipe', x: 195, y0: 300, y1: 600, t1: T.igDown[1] },
  { t: T.tapLink, k: 'tap', x: null, y: null /* medido */ },
  { t: 10.9, k: 'swipe', x: 195, y0: 640, y1: 520, t1: 11.8 }, { t: 12.7, k: 'swipe', x: 195, y0: 640, y1: 520, t1: 13.6 }, { t: 14.5, k: 'swipe', x: 195, y0: 660, y1: 460, t1: 15.4 },
  { t: 16.0, k: 'swipe', x: 195, y0: 360, y1: 660, t1: 16.6 },
  { t: T.tapBtn, k: 'tap', x: 195, y: SY + rects.btn.y + rects.btn.h / 2 },
  { t: 18.4, k: 'swipe', x: 195, y0: 660, y1: 420, t1: 19.6 },
  { t: T.tapNome, k: 'tap', x: fx(rects.nome), y: fy(rects.nome) }, { t: T.tapTel, k: 'tap', x: fx(rects.tel), y: fy(rects.tel) },
  { t: T.tapTipo, k: 'tap', x: fx(rects.tipo), y: fy(rects.tipo) }, { t: T.tapMsg, k: 'tap', x: fx(rects.msg), y: fy(rects.msg) },
  { t: T.tapSend, k: 'tap', x: fx(rects.send), y: fy(rects.send) },
];
const TXT = { nome: 'Ricardo Almeida', tel: '11988776655', msg: 'Preciso de câmeras para um condomínio com 120 apartamentos.' };

/* ---------- eventos sonoros (lidos por sfx_fluxo.py) ---------- */
const SFX = [];
const add = (t, k, v) => SFX.push({ t, k, v });
ACT.forEach(a => add(a.t, a.k === 'tap' ? 'tap' : 'swipe'));
add(T.postOpen[0], 'pop'); add(T.dbl[1] + 0.05, 'like'); add(T.postClose[0], 'swipe');
add(T.brIn[0], 'whoosh'); add(T.load[0], 'load');
add(T.ov[0], 'thunk'); add(T.ov[0], 'whoosh');
for (const [a, b, s, id] of [[T.typeNome[0], T.typeNome[1], TXT.nome, 'n'], [T.typeTel[0], T.typeTel[1], TXT.tel, 't'], [T.typeMsg[0], T.typeMsg[1], TXT.msg, 'm']])
  for (let i = 0; i < s.length; i++) add(a + (b - a) * i / s.length, s[i] === ' ' ? 'space' : 'key');
add(T.tipoOn, 'pop'); add(T.kbIn[0], 'kb'); add(T.kbOut[0], 'kb');
add(T.tapSend + 0.05, 'send'); add(T.load2[1], 'chime'); add(T.waIn[0], 'whoosh'); add(T.bubble, 'sent'); add(T.ticks, 'tick'); add(T.reply, 'ding'); add(T.end, 'end');
fs.writeFileSync(IG + 'fluxo-sfx.json', JSON.stringify({ dur: DUR, ev: SFX }));

/* ---------- HTML ---------- */
const sym = (c = '#b9f0cb', w = 100) => `<svg viewBox="0 0 100 100" style="width:${w}px;height:${w}px"><path d="M12 34V12H34M66 12H88V34M88 66V88H66M34 88H12V66" fill="none" stroke="#06cc3e" stroke-width="7" stroke-linecap="square"/><path d="M32 70L50 30L68 70" fill="none" stroke="${c}" stroke-width="7.5"/><path d="M40 58H60" fill="none" stroke="${c}" stroke-width="5"/></svg>`;
const sbar = (dark, bg = dark ? '#121212' : '#fff') => `<div class="sb" style="color:${dark ? '#fff' : '#111'};background:${bg}"><span>9:41</span><span>5G &nbsp;▮▮▮</span></div>`;
const kbRows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].map(r => `<div class="kr">${[...r].map(c => `<i class="kk" data-c="${c}">${c}</i>`).join('')}</div>`).join('');
const tile = n => U(IG + `post-${n}.png`);
const hl = ['Obras', 'Serviços', 'Projetos', 'Equipe', 'Contato'].map(t => `<div style="text-align:center;width:62px"><div style="width:56px;height:56px;border-radius:50%;border:2px solid #dbdbdb;margin:0 auto 4px;padding:3px"><div style="width:100%;height:100%;border-radius:50%;background:#0c2415;display:grid;place-items:center">${sym('#b9f0cb', 30)}</div></div><div style="font-size:11px">${t}</div></div>`).join('');
const fields = ['nome', 'tel', 'tipo', 'msg'];

const html = `<html><head>${base}<style>
body{width:1080px;height:1920px;overflow:hidden;background:#07120b;color:#effaf2;position:relative;font-family:Inter,sans-serif}
#cap{position:absolute;left:0;right:0;top:70px;text-align:center}
#cap .nb{width:84px;height:84px;border-radius:50%;background:#06cc3e;color:#07120b;display:inline-grid;place-items:center;font:600 46px Outfit;margin-bottom:18px}
#cap h2{font:500 62px/1.1 Outfit;margin:0 60px}#cap p{font-size:34px;color:#a8cdb6;margin:14px 60px 0}
#phone{position:absolute;left:192px;top:310px;width:695px;height:1467px;background:#111;border-radius:78px;box-shadow:0 0 0 3px #2a3a30,0 40px 100px #000c}
#scr{position:absolute;left:16px;top:16px;width:390px;height:844px;transform:scale(1.7);transform-origin:0 0;overflow:hidden;border-radius:30px;background:#000}
.lay{position:absolute;inset:0;overflow:hidden}
.sb{position:absolute;top:0;left:0;right:0;height:44px;padding:14px 28px 0;display:flex;justify-content:space-between;font:600 15px Inter;z-index:20}
#ig{background:#fff;color:#262626;z-index:1}#post{background:#fff;color:#262626;display:none;z-index:2}
#br{background:#121212;display:none;z-index:3}#wa{background:#0b141a;display:none;color:#e9edef;z-index:4}
#ov{background:#07120b;display:none;place-items:center;z-index:70}
#fing{position:absolute;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:#ffffffaa;border:2px solid #fff;box-shadow:0 4px 12px #0006;z-index:60;opacity:0}
.rip{position:absolute;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;border:3px solid #06cc3e;z-index:59;opacity:0}
#kb{position:absolute;left:0;right:0;bottom:0;height:250px;background:#1c1c1e;z-index:30;padding:10px 4px;transform:translateY(100%)}
.kr{display:flex;justify-content:center;gap:5px;margin-bottom:10px}.kk{display:grid;place-items:center;width:34px;height:44px;background:#4a4a4d;border-radius:6px;font:400 20px Inter;color:#fff;font-style:normal}.kk.on{background:#fff;color:#000}
.kb2{display:flex;gap:5px;justify-content:center}.kb2 i{display:grid;place-items:center;height:44px;border-radius:6px;background:#4a4a4d;color:#fff;font:400 15px Inter;font-style:normal}
.ptile{width:129.3px;height:129.3px;display:block}
.bub{position:absolute;right:10px;max-width:300px;background:#005c4b;border-radius:10px 0 10px 10px;padding:8px 10px 6px;font-size:14.5px;line-height:1.4;white-space:pre-line}
.bub i{display:block;text-align:right;font-style:normal;font-size:11px;color:#8fb5ab;margin-top:2px}
.bin{position:absolute;left:10px;max-width:290px;background:#202c33;border-radius:0 10px 10px 10px;padding:8px 10px 6px;font-size:14.5px;line-height:1.4}
#foot{position:absolute;left:0;right:0;bottom:60px;text-align:center;font-size:25px;color:#86b193}
#end{position:absolute;inset:0;background:#06cc3e;color:#07120b;display:none;text-align:center}
</style></head><body>
<div id="cap"></div>
<div id="phone"><div id="scr">

 <div id="ig" class="lay">${sbar(false)}
  <div style="position:absolute;top:44px;left:0;right:0;height:40px;padding:0 16px;display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:17px;background:#fff;z-index:3"><span>←&nbsp;&nbsp;advmtecnologia ✓</span><span>⋯</span></div>
  <div id="igS" style="position:absolute;top:84px;left:0;right:0;background:#fff">
   <div style="display:flex;align-items:center;gap:18px;padding:8px 16px"><div style="width:80px;height:80px;border-radius:50%;overflow:hidden;border:1px solid #dbdbdb;flex:none"><img src="${U(R + 'redes/avatar-1080.png')}" style="width:100%;height:100%"></div>
    <div style="display:flex;flex:1;justify-content:space-around;text-align:center;font-size:12px"><div><b style="font-size:16px">9</b><br>publicações</div><div><b style="font-size:16px">—</b><br>seguidores</div><div><b style="font-size:16px">—</b><br>seguindo</div></div></div>
   <div style="padding:4px 16px;font-size:13px;line-height:1.4"><b>ADVM tecnologia</b><br><span style="color:#737373">Segurança eletrônica</span><br>CFTV · Controle de acesso · Alarme e incêndio<br>+300 obras em São Paulo e região<br>Parceira Intelbras<br><span id="bio" style="color:#00376b;font-weight:600;padding:1px 4px;margin-left:-4px;border-radius:4px">advmtech.com.br</span></div>
   <div style="display:flex;gap:6px;padding:8px 16px"><div style="flex:1;background:#06cc3e;color:#07120b;border-radius:8px;text-align:center;padding:7px;font-weight:700;font-size:13px">Seguir</div><div style="flex:1;background:#efefef;border-radius:8px;text-align:center;padding:7px;font-weight:600;font-size:13px">Mensagem</div><div style="flex:1;background:#efefef;border-radius:8px;text-align:center;padding:7px;font-weight:600;font-size:13px">E-mail</div></div>
   <div style="display:flex;justify-content:space-between;padding:6px 16px 10px">${hl}</div>
   <div style="display:flex;border-top:1px solid #dbdbdb;font-size:17px"><div style="flex:1;text-align:center;padding:7px;border-bottom:2px solid #262626">▦</div><div style="flex:1;text-align:center;padding:7px;color:#8e8e8e">▶</div><div style="flex:1;text-align:center;padding:7px;color:#8e8e8e">☺</div></div>
   <div id="grid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:2px;margin-top:2px">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<img class="ptile" src="${tile(n)}">`).join('')}</div>
   <div style="height:70px"></div></div>
  <div style="position:absolute;left:0;right:0;bottom:0;height:56px;background:#fff;border-top:1px solid #dbdbdb;display:flex;justify-content:space-around;align-items:center;font-size:22px;z-index:3"><span>⌂</span><span>⌕</span><span>⊕</span><span>▷</span><span style="width:26px;height:26px;border-radius:50%;background:#0c2415;display:inline-block"></span></div>
 </div>

 <div id="post" class="lay">${sbar(false)}
  <div style="position:absolute;top:44px;left:0;right:0;height:40px;padding:0 16px;display:flex;align-items:center;gap:14px;font-weight:700;font-size:17px"><span>←</span><span>Publicações</span></div>
  <div style="position:absolute;top:84px;left:0;right:0;height:50px;padding:0 12px;display:flex;align-items:center;gap:10px;font-size:13px;font-weight:700"><span style="width:32px;height:32px;border-radius:50%;overflow:hidden;border:1px solid #dbdbdb"><img src="${U(R + 'redes/avatar-1080.png')}" style="width:100%;height:100%"></span>advmtecnologia</div>
  <div style="position:absolute;top:134px;left:0;width:390px;height:390px"><img src="${tile(1)}" style="width:390px;height:390px"><div id="heart" style="position:absolute;inset:0;display:grid;place-items:center;font-size:110px;color:#ff3040;opacity:0">♥</div></div>
  <div style="position:absolute;top:534px;left:0;right:0;padding:0 14px;font-size:24px;display:flex;gap:16px"><span id="hrt" style="color:#262626">♡</span><span>◯</span><span>➤</span></div>
  <div style="position:absolute;top:578px;left:0;right:0;padding:0 14px;font-size:13.5px;line-height:1.4"><b>advmtecnologia</b> +300 obras entregues em São Paulo e região. Projeto, instalação e integração.</div>
 </div>

 <div id="br" class="lay">${sbar(true)}
  <div style="position:absolute;top:44px;left:0;right:0;height:44px;background:#1a1a1a;display:flex;align-items:center;justify-content:space-between;padding:0 16px;font-size:15px;z-index:5;border-bottom:1px solid #2a2a2a"><span>✕</span><span style="font-weight:600">🔒 advmtech.com.br</span><span>⋯</span></div>
  <div id="prog" style="position:absolute;top:86px;left:0;height:3px;width:0;background:#06cc3e;z-index:6"></div>
  <div id="vp" style="position:absolute;top:${SY}px;left:0;width:390px;height:708px;overflow:hidden;background:#07120b">
   <div id="siteH" style="position:absolute;left:0;top:0;width:390px;opacity:0"><img src="${U(CAP + 'home-full.png')}" style="width:390px;display:block"></div>
   <div id="siteC" style="position:absolute;left:0;top:0;width:390px;height:${rects.h}px;opacity:0"><img src="${U(CAP + 'contato-blank.png')}" style="position:absolute;left:0;top:0;width:390px">
    ${fields.map(f => `<img class="fl" id="fl-${f}" src="${U(CAP + 'contato-filled.png')}" style="position:absolute;left:0;top:0;width:390px">`).join('')}
    <div id="fl-msg1" style="display:none"></div>
    <div id="sendOv" style="position:absolute;left:${rects.send.x}px;top:${rects.send.y}px;width:${rects.send.w}px;height:${rects.send.h}px;border-radius:28px;background:#06cc3e;display:none;place-items:center;color:#07120b;font:700 17px Inter"><span id="spin" style="width:24px;height:24px;border:3px solid #07120b55;border-top-color:#07120b;border-radius:50%;display:block"></span><span id="okk" style="display:none;font-size:26px">✓</span></div>
    <div id="done" style="position:absolute;left:${rects.msg.x}px;top:${rects.send.y + 80}px;width:281px;font-size:14px;color:#5be887;opacity:0">Pronto! Abrindo o WhatsApp com a sua mensagem.</div>
   </div>
   <img id="hdr" src="${U(CAP + 'hdr.png')}" style="position:absolute;left:0;top:0;width:390px;z-index:4;background:linear-gradient(#07120b,#07120bcc);display:block">
   <img id="fab" src="${U(CAP + 'fabcrop.png')}" style="position:absolute;left:${rects.fab.x - 10}px;top:${708 - (844 - rects.fab.y) - 10}px;width:${rects.fab.w + 20}px;z-index:4">
  </div>
  <div style="position:absolute;bottom:0;left:0;right:0;height:48px;background:#1a1a1a;display:flex;justify-content:space-around;align-items:center;font-size:20px;color:#aaa;border-top:1px solid #2a2a2a;z-index:5"><span>‹</span><span>›</span><span>⇪</span><span>⟳</span></div>
 </div>

 <div id="wa" class="lay">${sbar(true, '#1f2c34')}
  <div style="position:absolute;top:44px;left:0;right:0;height:56px;background:#1f2c34;display:flex;align-items:center;gap:10px;padding:0 12px"><span style="font-size:20px">←</span><span style="width:38px;height:38px;border-radius:50%;background:#0c2415;display:grid;place-items:center">${sym('#b9f0cb', 24)}</span><div style="line-height:1.2"><b style="font-size:16px">ADVM tecnologia</b><br><span id="onl" style="font-size:12px;color:#8696a0">online</span></div></div>
  <div style="position:absolute;top:100px;left:0;right:0;bottom:56px;background:#0b141a">
   <div style="text-align:center;margin-top:14px"><span style="background:#182229;color:#8696a0;font-size:12px;padding:4px 10px;border-radius:8px">Hoje</span></div>
   <div id="b1" class="bub" style="top:56px;opacity:0">Olá, ADVM tecnologia! Meu nome é Ricardo Almeida.
Telefone: (11) 98877-6655
Preciso de: Câmeras e monitoramento
Preciso de câmeras para um condomínio com 120 apartamentos.<i>9:42 <span id="tk">✓</span></i></div>
   <div id="ty" class="bin" style="top:196px;opacity:0;font-size:22px;letter-spacing:3px;padding:6px 14px">•••</div>
   <div id="b2" class="bin" style="top:196px;opacity:0">Olá, Ricardo! Aqui é da ADVM tecnologia. Vamos marcar uma visita para fazer o levantamento do condomínio?<i style="display:block;text-align:right;font-style:normal;font-size:11px;color:#8696a0">9:43</i></div>
  </div>
  <div style="position:absolute;left:0;right:0;bottom:0;height:56px;background:#0b141a;display:flex;align-items:center;gap:8px;padding:0 10px"><div style="flex:1;background:#202c33;border-radius:22px;padding:10px 14px;color:#8696a0;font-size:14px">Mensagem</div><div style="width:40px;height:40px;border-radius:50%;background:#00a884"></div></div>
 </div>

 <div id="ov" class="lay"><div id="ovA">${sym('#b9f0cb', 150)}</div></div>
 <div id="kb">${kbRows}<div class="kb2"><i style="width:44px">123</i><i style="width:190px">espaço</i><i style="width:70px;background:#06cc3e;color:#07120b">ir</i></div></div>
 <div id="fing"></div><div id="rips"></div>
</div></div>
<div id="foot">Simulação para apresentação: perfil, nome do cliente e respostas são exemplos.</div>
<div id="end"><div style="position:absolute;left:0;right:0;top:560px">${img('logo-horizontal-fundo-verde.svg', 'width:760px')}</div>
 <div style="position:absolute;left:90px;right:90px;top:900px;font:500 108px/1.05 Outfit">Do Instagram ao WhatsApp, em poucos toques.</div>
 <div style="position:absolute;left:0;right:0;top:1400px;font:600 50px Inter">advmtech.com.br</div>
 <div style="position:absolute;left:0;right:0;bottom:60px;font-size:26px;color:#0c2415">Simulação para apresentação.</div></div>
</body></html>`;

const renderFn = `(() => {
 const D=${JSON.stringify({ T, CAPT, ACT, TXT, SY, rects })};const T=D.T;
 const E={out:p=>1-Math.pow(1-p,3),io:p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2,back:p=>{const c=1.70158,d=c+1;return 1+d*Math.pow(p-1,3)+c*Math.pow(p-1,2)}};
 const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));const sg=(t,a,b)=>cl((t-a)/(b-a));const $=id=>document.getElementById(id);
 const kf=(t,k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++){if(t<=k[i][0]){const p=E.io(sg(t,k[i-1][0],k[i][0]));return k[i-1][1]+(k[i][1]-k[i-1][1])*p;}}return k[k.length-1][1];};
 const scr=$('scr'),sr=scr.getBoundingClientRect();const SCALE=sr.width/390;
 const rel=el=>{const r=el.getBoundingClientRect();return {x:(r.left+r.width/2-sr.left)/SCALE,y:(r.top+r.height/2-sr.top)/SCALE};};
 // posições medidas
 $('igS').style.transform='translateY(0)';
 const bio=rel($('bio')),tile0=rel(document.querySelector('.ptile'));
 const grid0=tile0.y; // sem rolagem
 D.ACT.forEach(a=>{if(a.k==='tap'&&a.y===null&&a.x===67){a.y=grid0-230;}else if(a.k==='tap'&&a.x===null){a.x=bio.x;a.y=bio.y;}});
 // fundo e rips
 const rips=$('rips');D.ACT.filter(a=>a.k==='tap').forEach(a=>{const r=document.createElement('div');r.className='rip';r.style.left=a.x+'px';r.style.top=a.y+'px';rips.appendChild(r);a.el=r;});
 const filled={nome:$('fl-nome'),tel:$('fl-tel'),tipo:$('fl-tipo'),msg:$('fl-msg')};
 const clip=(el,r,p,l0,l1)=>{const H=D.rects.h;const top=l0!=null?r.y+l0:r.y-3;const bot=l1!=null?r.y+l1:r.y+r.h+3;const rr=390-(r.x-3+(r.w+6)*p);el.style.clipPath='inset('+top+'px '+Math.max(0,rr)+'px '+(H-bot)+'px '+(r.x-3)+'px)';};
 const bands=[[0,52],[52,79],[79,200]];
 // textarea em 3 faixas: clones
 const msgBands=bands.map((b,i)=>{const c=filled.msg.cloneNode();c.id='mb'+i;filled.msg.parentNode.insertBefore(c,filled.msg);return c;});filled.msg.style.display='none';
 const kk={};document.querySelectorAll('.kk').forEach(e=>kk[e.dataset.c]=e);
 const keys=Object.keys(kk);
 const caps=D.CAPT;let lastCap=-1;
 window.render=function(t){
  // legenda
  let ci=0;for(let i=0;i<caps.length;i++)if(t>=caps[i][0])ci=i;
  if(ci!==lastCap){const c=caps[ci];$('cap').innerHTML=(c[1]?'<div class="nb">'+c[1]+'</div>':'<div style="height:100px"></div>')+'<h2>'+c[2]+'</h2><p>'+c[3]+'</p>';lastCap=ci;}
  const cp=E.out(sg(t,caps[ci][0],caps[ci][0]+.4));$('cap').style.opacity=t<D.T.end-.3?cp:cl(1-sg(t,D.T.end-.3,D.T.end));
  $('cap').style.transform='translateY('+(20*(1-cp))+'px)';
  // celular entra
  const pi=E.out(sg(t,.2,1.5));$('phone').style.transform='translateY('+(1500*(1-pi))+'px)';
  $('foot').style.opacity=t>1.6&&t<D.T.end-.3?1:0;
  // instagram
  const sc=t<T.igDown[0]?E.io(sg(t,T.igUp[0],T.igUp[1]))*230:230*(1-E.io(sg(t,T.igDown[0],T.igDown[1])));
  $('igS').style.transform='translateY('+(-sc)+'px)';
  const po=sg(t,T.postOpen[0],T.postOpen[1]),pc=sg(t,T.postClose[0],T.postClose[1]);const pv=po*(1-pc);
  $('post').style.display=pv>0?'block':'none';$('post').style.opacity=pv;$('post').style.transform='scale('+(.94+.06*E.out(pv))+')';
  const hp=sg(t,T.dbl[1],T.dbl[1]+.7);$('heart').style.opacity=hp>0&&hp<1?1-Math.max(0,hp-.6)/.4:0;$('heart').style.transform='scale('+(hp>0?E.back(cl(hp*1.6))*1.1:0)+')';
  $('hrt').textContent=t>T.dbl[1]?'♥':'♡';$('hrt').style.color=t>T.dbl[1]?'#ff3040':'#262626';
  $('bio').style.background=Math.abs(t-T.tapLink)<.25||(t>T.tapLink&&t<T.brIn[1])?'#00376b22':'transparent';
  // navegador
  const bp=E.out(sg(t,T.brIn[0],T.brIn[1]));$('br').style.display=bp>0?'block':'none';$('br').style.transform='translateY('+(844*(1-bp))+'px)';
  $('prog').style.width=(t<T.load[0]?0:t<T.load[1]?E.out(sg(t,T.load[0],T.load[1]))*100:100)+'%';$('prog').style.opacity=t>T.load[1]+.15?0:1;
  const showHome=t>=T.load[0]+.4&&t<T.ov[0]+.35,showForm=t>=T.ov[0]+.35&&t<T.waIn[0]+.4;
  $('siteH').style.opacity=showHome?1:0;$('siteC').style.opacity=showForm?1:0;
  const hs=kf(t,D.T.home);$('siteH').style.transform='translateY('+(-hs)+'px)';
  const fs_=kf(t,D.T.form);$('siteC').style.transform='translateY('+(-fs_)+'px)';
  $('hdr').style.opacity=1;
  // overlay A
  const ov=sg(t,T.ov[0],T.ov[1]);const ob=ov<=0||ov>=1?0:(ov<.3?E.out(ov/.3):ov>.7?1-E.out((ov-.7)/.3):1);
  $('ov').style.display=ob>0?'grid':'none';$('ov').style.opacity=ob;$('ovA').style.transform='translateY('+(-120*(1-E.back(cl(ov*2.2))))+'px)';
  // teclado
  const kin=E.out(sg(t,T.kbIn[0],T.kbIn[1])),kout=E.out(sg(t,T.kbOut[0],T.kbOut[1]));const ks=kin*(1-kout);$('kb').style.transform='translateY('+(100*(1-ks))+'%)';
  Object.values(kk).forEach(e=>e.classList.remove('on'));
  const typing=(a,b,s)=>t>=a&&t<=b?Math.floor((t-a)/(b-a)*s.length):-1;
  let ti=typing(T.typeNome[0],T.typeNome[1],D.TXT.nome);if(ti<0)ti=typing(T.typeTel[0],T.typeTel[1],D.TXT.tel);if(ti<0)ti=typing(T.typeMsg[0],T.typeMsg[1],D.TXT.msg);
  if(ti>=0){const s=t<T.typeTel[0]?D.TXT.nome:t<T.typeMsg[0]?D.TXT.tel:D.TXT.msg;let ch=(s[ti]||'').toLowerCase();if(!kk[ch])ch=keys[(ti*7)%keys.length];if(kk[ch])kk[ch].classList.add('on');}
  // preenchimento dos campos (revela da esquerda para a direita)
  const R_=D.rects;
  clip(filled.nome,R_.nome,E.io(sg(t,T.typeNome[0],T.typeNome[1])));
  clip(filled.tel,R_.tel,E.io(sg(t,T.typeTel[0],T.typeTel[1])));
  clip(filled.tipo,R_.tipo,t>=T.tipoOn?1:0);
  const mp=sg(t,T.typeMsg[0],T.typeMsg[1]);
  msgBands.forEach((c,i)=>{const p=cl(mp*3-i);clip(c,R_.msg,p,bands[i][0]-(i===0?3:0),bands[i][1]+(i===2?3:0));});
  // botão enviar
  const sv=t>=T.tapSend+.05&&t<T.waIn[0]+.4;$('sendOv').style.display=sv?'grid':'none';
  const sp=t<T.load2[1];$('spin').style.display=sp?'block':'none';$('okk').style.display=sp?'none':'block';$('spin').style.transform='rotate('+(t*720)+'deg)';
  $('done').style.opacity=sg(t,T.load2[1]+.15,T.load2[1]+.5);
  // whatsapp
  const wp=E.out(sg(t,T.waIn[0],T.waIn[1]));$('wa').style.display=wp>0?'block':'none';$('wa').style.transform='translateX('+(390*(1-wp))+'px)';
  const bb=E.back(sg(t,T.bubble,T.bubble+.4));$('b1').style.opacity=cl(bb);$('b1').style.transform='scale('+(.85+.15*bb)+')';$('b1').style.transformOrigin='100% 0';
  $('tk').textContent=t>=T.ticks?'✓✓':'✓';$('tk').style.color=t>=T.ticks+.5?'#53bdeb':'#8fb5ab';
  const tyOn=t>=T.typing[0]&&t<T.reply;$('ty').style.opacity=tyOn?1:0;$('onl').textContent=tyOn?'digitando…':'online';
  const rb=E.back(sg(t,T.reply,T.reply+.4));$('b2').style.opacity=cl(rb);$('b2').style.transform='scale('+(.85+.15*rb)+')';$('b2').style.transformOrigin='0 0';
  // dedo e ondas
  let fo=0,fxp=0,fyp=0,press=0;
  D.ACT.forEach(a=>{
   if(a.k==='tap'){
    const d=t-a.t;
    if(d>-.5&&d<.4){const q=E.out(sg(d,-.5,0));fxp=a.x+40*(1-q);fyp=a.y+90*(1-q);fo=Math.max(fo,d<0?q:1-sg(d,.15,.4));if(d>-.06&&d<.12)press=1;}
    const rp=sg(d,0,.5);a.el.style.opacity=rp>0&&rp<1?1-rp:0;a.el.style.transform='scale('+(.6+1.8*rp)+')';
   } else {
    const d=t-a.t,dur=a.t1-a.t;
    if(d>-.3&&d<dur+.25){const m=E.io(sg(d,0,dur));fxp=a.x;fyp=a.y0+(a.y1-a.y0)*m;fo=Math.max(fo,d<0?sg(d,-.3,0):d>dur?1-sg(d,dur,dur+.25):1);press=1;}
   }
  });
  const f=$('fing');f.style.opacity=t>D.T.end?0:fo;f.style.left=fxp+'px';f.style.top=fyp+'px';f.style.transform='scale('+(press?.85:1)+')';
  // final
  const en=sg(t,D.T.end,D.T.end+.6);$('end').style.display=en>0?'block':'none';$('end').style.opacity=en;
 };
})()`;

(async () => {
  const tmp = path.join(os.tmpdir(), 'advm-fluxo.html'); fs.writeFileSync(tmp, html);
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('pageerror', e => console.log('ERRO', e.message));
  await pg.goto(U(tmp)); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(800);
  await pg.evaluate(renderFn);
  if (process.argv.includes('--preview')) {
    const ts = (process.argv.find(a => a.startsWith('--t=')) || '--t=1,3.6,4.3,5.9,9.8,12,13.8,17.5,20.9,24,26,27.8,28.6,30.8,32,34,36').slice(4).split(',').map(Number);
    for (const t of ts) { await pg.evaluate(t => window.render(t), t); await pg.screenshot({ path: IG + `_fl-${t}.png` }); }
    await b.close(); console.log('previews'); return;
  }
  const silent = IG + '_fluxo-mudo.mp4';
  const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', silent], { stdio: ['pipe', 'ignore', 'ignore'] });
  const total = Math.round(FPS * DUR);
  for (let f = 0; f < total; f++) {
    await pg.evaluate(t => window.render(t), f / FPS);
    const buf = await pg.screenshot({ type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  await b.close();
  const py = spawnSync('python3', [__dirname + '/sfx_fluxo.py', IG + 'fluxo-sfx.json', IG + '_fluxo-sfx.wav'], { stdio: 'inherit' });
  if (py.status !== 0) { console.log('falha no áudio'); process.exit(1); }
  spawnSync('ffmpeg', ['-y', '-i', silent, '-i', IG + '_fluxo-sfx.wav', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', IG + 'fluxo-instagram-site-whatsapp.mp4'], { stdio: 'ignore' });
  fs.rmSync(silent); fs.rmSync(IG + '_fluxo-sfx.wav');
  console.log('video ok');
})();
