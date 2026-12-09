// Motion graphic "Projeção do plano Crescimento" (os 3 primeiros meses), com narração, efeitos sonoros e trilha.
// Rode:  node ferramentas/motion_projecao.js  [--preview]   (precisa de ffmpeg e de ferramentas/sfx_projecao.py)
// Entradas: narração em ferramentas/projecao-narracao/n0..n4.wav (gerada pela Speko; ver CLAUDE.md).
// Saída: identidade-advm/instagram/projecao-crescimento.mp4. TUDO É ILUSTRAÇÃO: os números do relatório são EXEMPLO.
const fs = require('fs'), os = require('os'), path = require('path');
const { spawn, spawnSync } = require('child_process');
const { chromium } = require('playwright');
const src = fs.readFileSync(__dirname + '/mk.js', 'utf8');
const head = src.slice(0, src.indexOf('const T=['));
const { img, base, R } = new Function('require', 'process', head + '; return {img,base,brk,R,L};')(require, process);
const IG = R + 'instagram/', NARR = __dirname + '/projecao-narracao/';
const U = f => 'file://' + f;
const FPS = 30, DUR = 56;
const SC = [[0, 5.2], [5.2, 14.8], [14.8, 28.5], [28.5, 43.0], [43.0, 56]];
const NAR = [[0.6, 'n0'], [5.4, 'n1'], [14.96, 'n2'], [28.8, 'n3'], [43.3, 'n4']];

/* ---------- eventos sonoros ---------- */
const FX = [];
const fx = (t, k) => FX.push({ t, k });
[5.2, 14.8, 28.5, 43.0].forEach(b => fx(b - 0.25, 'rush'));
fx(1.95, 'thunk'); fx(3.4, 'pop');
[6.4, 7.0, 7.6].forEach(t => { fx(t, 'click'); fx(t + 0.1, 'pop'); });
for (let i = 0; i < 20; i++) fx(8.0 + i * 0.11, 'tick');
fx(10.4, 'pop'); fx(10.9, 'beep'); fx(12.2, 'beep'); fx(13.6, 'shutter'); fx(14.2, 'chime');
for (let i = 0; i < 9; i++) fx(15.5 + i * 0.5, 'pop');
for (let i = 0; i < 12; i++) fx(17.9 + i * 0.15, 'tick');
fx(20.6, 'rush'); fx(21.0, 'ping'); fx(23.3, 'pop'); fx(24.0, 'chime');
fx(29.1, 'pop');
for (let i = 0; i < 14; i++) fx(31.4 + i * 0.13, 'tick');
for (let i = 0; i < 10; i++) fx(33.9 + i * 0.13, 'tick');
fx(36.0, 'pop'); for (let i = 0; i < 8; i++) fx(36.2 + i * 0.13, 'tick');
[37.2, 37.7, 38.2, 38.7].forEach(t => fx(t, 'rush'));
fx(39.3, 'chime'); fx(41.0, 'ding');
for (let i = 0; i < 6; i++) fx(43.6 + i * 0.3, 'click');
fx(45.4, 'rush'); fx(49.2, 'chime'); fx(51.2, 'pop'); fx(51.3, 'swell');
fs.writeFileSync(IG + 'projecao-sfx.json', JSON.stringify({ dur: DUR, ev: FX }));

const sym = (c = '#b9f0cb', w = 100) => `<svg viewBox="0 0 100 100" style="width:${w}px;height:${w}px"><path d="M12 34V12H34M66 12H88V34M88 66V88H66M34 88H12V66" fill="none" stroke="#06cc3e" stroke-width="7" stroke-linecap="square"/><path d="M32 70L50 30L68 70" fill="none" stroke="${c}" stroke-width="7.5"/><path d="M40 58H60" fill="none" stroke="${c}" stroke-width="5"/></svg>`;
const tile = n => U(IG + `post-${n}.png`);
const avatar = U(R + 'redes/avatar-1080.png');
const BR = 'M12 34V12H34M66 12H88V34M88 66V88H66M34 88H12V66';

const html = `<html><head>${base}<style>
body{width:1080px;height:1920px;overflow:hidden;background:#07120b;color:#effaf2;position:relative;font-family:Inter,sans-serif}
.sc{position:absolute;inset:0;display:none}.abs{position:absolute;left:0;right:0;text-align:center}
.card{position:absolute;left:80px;width:920px;background:#0e2015;border:2px solid #1a3a28;border-radius:36px;padding:34px 40px}
.card h3{font:500 52px/1.1 Outfit;margin:0 0 6px}.card .s{font-size:30px;color:#a8cdb6}
.pill{display:inline-flex;align-items:center;gap:12px;background:#0f2a18;border:2px solid #1a3a28;border-radius:99px;padding:12px 24px;font:600 32px Inter;margin:18px 14px 0 0}
.pill i{width:36px;height:36px;border-radius:50%;background:#06cc3e;color:#07120b;display:inline-grid;place-items:center;font:700 22px Inter;font-style:normal}
.cell{width:128px;height:44px;border-radius:10px;background:#12301d;border:2px solid #1a3a28}
#step{position:absolute;left:0;right:0;top:90px;display:flex;justify-content:center;gap:18px;opacity:0}
#step div{font:600 30px Outfit;padding:12px 34px;border-radius:99px;border:2px solid #1a3a28;color:#6e9580}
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
<div id="step"><div>Mês 1</div><div>Mês 2</div><div>Mês 3</div></div>

<div class="sc" id="s0">
 <svg viewBox="0 0 100 100" style="position:absolute;left:340px;top:330px;width:400px;height:400px;overflow:visible"><path id="br0" pathLength="1" d="${BR}" fill="none" stroke="#06cc3e" stroke-width="7" stroke-linecap="square" stroke-dasharray="1 1"/><g id="A0"><path d="M32 70L50 30L68 70" fill="none" stroke="#b9f0cb" stroke-width="7.5"/><path d="M40 58H60" fill="none" stroke="#b9f0cb" stroke-width="5"/></g></svg>
 <div id="t0a" class="abs" style="top:800px;font:500 120px/1.05 Outfit;padding:0 60px">Imagine a ADVM<br><span style="color:#06cc3e">daqui a 3 meses</span></div>
 <div id="t0b" class="abs" style="top:1220px"><span style="display:inline-block;border:3px solid #06cc3e;color:#5be887;font:600 46px Outfit;padding:18px 48px;border-radius:99px">Plano Crescimento</span></div>
</div>

<div class="sc" id="s1">
 <div id="h1" class="abs" style="top:190px"><div class="big" style="color:#06cc3e">Mês 1</div><div class="sub">Tudo entra no ar</div></div>
 <div id="cA" class="card" style="top:500px;height:300px"><h3>Perfis no ar</h3><div class="s">Instagram, LinkedIn e Google</div><div><span class="pill pp"><i>✓</i>Instagram</span><span class="pill pp"><i>✓</i>LinkedIn</span><span class="pill pp"><i>✓</i>Google</span></div></div>
 <div id="cB" class="card" style="top:830px;height:440px"><h3>Calendário de conteúdo</h3><div class="s">20 posts planejados para o mês</div><div id="cal" style="display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin-top:22px"></div></div>
 <div id="cC" class="card" style="top:1300px;height:350px"><div style="display:flex;gap:34px;align-items:center">
  <div style="position:relative;width:220px;height:170px;background:#0b1c11;border-radius:18px;flex:none"><svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:10px;width:200px;height:150px"><path d="${BR}" fill="none" stroke="#06cc3e" stroke-width="5"/></svg><div id="rec" style="position:absolute;left:22px;top:20px;font:700 22px Inter;color:#ff5a5a">● REC</div></div>
  <div><h3>1ª gravação presencial</h3><div class="s">Em obra, com autorização do cliente</div><div style="height:16px;border-radius:9px;background:#12301d;margin-top:22px;overflow:hidden;width:520px"><div id="rp" style="height:100%;width:0;background:#06cc3e"></div></div><div id="rt" class="s" style="margin-top:10px;color:#5be887">Gravando…</div></div></div></div>
</div>

<div class="sc" id="s2">
 <div id="h2" class="abs" style="top:190px"><div class="big" style="color:#06cc3e">Mês 2</div><div class="sub">O perfil ganha vida</div></div>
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

<div class="sc" id="s3">
 <div id="h3" class="abs" style="top:190px"><div class="big" style="color:#06cc3e">Mês 3</div><div class="sub">O relatório chega</div></div>
 <div id="rep" class="card" style="left:60px;top:470px;width:960px;height:1130px;padding:34px 34px"><div style="display:flex;justify-content:space-between;align-items:center"><h3>Relatório do mês</h3><span id="stamp" style="border:3px solid #d6b25e;color:#d6b25e;font:700 24px Inter;padding:8px 16px;border-radius:12px;letter-spacing:.06em">EXEMPLO ILUSTRATIVO</span></div>
  <div style="position:relative;height:300px"><div id="kp1" class="kpi" style="left:0"><small>Visitas no site</small><b id="v1">0</b></div><div id="kp2" class="kpi" style="left:296px"><small>Cliques no WhatsApp</small><b id="v2">0</b></div><div id="kp3" class="kpi" style="left:592px"><small>Pedidos de orçamento</small><b id="v3">0</b></div></div>
  <h3 style="font-size:40px;margin-top:70px">De onde vieram os pedidos</h3>
  <div id="bars">${[['Instagram', 5], ['Google', 4], ['Anúncios', 3], ['Indicação', 2]].map(([n, v]) => `<div class="bar"><span>${n}</span><div data-w="${v * 150}"></div><em>${v}</em></div>`).join('')}</div>
  <div class="s" style="margin-top:26px;font-size:24px">Exemplo para visualização. Resultados reais variam e não são prometidos.</div></div>
 <div id="toast" style="position:absolute;left:90px;right:90px;top:-220px;background:#fff;color:#111;border-radius:30px;padding:24px 30px;display:flex;gap:22px;align-items:center;box-shadow:0 20px 60px #000a;z-index:20"><span style="width:70px;height:70px;border-radius:50%;background:#25d366;display:grid;place-items:center;font-size:38px;flex:none">✆</span><div><b style="font:600 32px Inter">Novo pedido de orçamento</b><div style="font-size:26px;color:#555;margin-top:2px">Condomínio, 120 apartamentos (exemplo)</div></div></div>
</div>

<div class="sc" id="s4">
 <div id="mc" style="position:absolute;left:60px;right:60px;top:300px;display:flex;justify-content:space-between">${[1, 2, 3, 4, 5, 6].map(n => `<div class="mc" style="width:140px;text-align:center;opacity:0"><div style="width:130px;height:130px;border-radius:50%;background:#06cc3e;color:#07120b;display:grid;place-items:center;font:600 56px Outfit;margin:0 auto 10px">${n}</div><div style="font:500 28px Outfit;color:#a8cdb6">mês</div></div>`).join('')}</div>
 <div id="ls" class="card" style="top:640px;height:520px"><h3>E assim, todo mês</h3><div style="margin-top:18px;font-size:36px;line-height:1.7;color:#d2f3dc">✓ 20 posts e 6 vídeos curtos<br>✓ 2 gravações presenciais<br>✓ Anúncios rodando<br>✓ Relatório com a origem dos pedidos</div></div>
 <div id="fin" style="position:absolute;inset:0;background:#06cc3e;display:none;color:#07120b;text-align:center">
  <div style="position:absolute;left:0;right:0;top:330px">${img('logo-horizontal-fundo-verde.svg', 'width:780px')}</div>
  <div style="position:absolute;left:70px;right:70px;top:700px;font:500 100px/1.04 Outfit">A marca da ADVM do tamanho das suas obras.</div>
  <div id="pl" style="position:absolute;left:0;right:0;top:1100px"><div style="font:600 64px Outfit">Plano Crescimento</div><div style="font-size:34px;margin-top:10px;color:#0c2415">20 posts · 6 vídeos · 2 gravações por mês</div></div>
  <div id="cta" style="position:absolute;left:0;right:0;top:1330px"><span style="display:inline-block;background:#07120b;color:#06cc3e;font:600 62px Outfit;padding:28px 70px;border-radius:99px">Vamos começar?</span><div style="font:600 38px Inter;margin-top:34px">advmtech.com.br</div></div>
 </div>
</div>
<div id="disc">Exemplo ilustrativo para visualização. Resultados reais variam e não são prometidos.</div>
<div id="wipe"></div>
</body></html>`;

const renderFn = `(() => {
 const D=${JSON.stringify({ SC })};
 const E={out:p=>1-Math.pow(1-p,3),io:p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2,back:p=>{const c=1.70158,d=c+1;return 1+d*Math.pow(p-1,3)+c*Math.pow(p-1,2)}};
 const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));const sg=(t,a,b)=>cl((t-a)/(b-a));const $=id=>document.getElementById(id);
 const bg=$('bg');let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 let h='';for(let i=0;i<13;i++){const x=40+i*83;h+='<line x1="'+x+'" y1="0" x2="'+x+'" y2="1920" stroke="#0e2a19" stroke-width="2"/>';}
 for(let i=0;i<22;i++){const y=rnd()*1920,x=40+Math.floor(rnd()*12)*83,w=83*(1+Math.floor(rnd()*3));h+='<path d="M'+x+' '+y+'H'+(x+w)+'" stroke="#123522" stroke-width="2" fill="none"/>';}
 bg.innerHTML=h;const dots=[];for(let i=0;i<14;i++){const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('r',5);c.setAttribute('fill','#06cc3e');bg.appendChild(c);dots.push({c,x:40+Math.floor(rnd()*13)*83,o:rnd()*1920,s:90+rnd()*140});}
 const cal=$('cal');for(let i=0;i<20;i++){const d=document.createElement('div');d.className='cell';cal.appendChild(d);}
 const cells=[...cal.children],pps=[...document.querySelectorAll('.pp')],tiles=[...document.querySelectorAll('.ptile')],mcs=[...document.querySelectorAll('.mc')],barsEl=[...document.querySelectorAll('.bar div')];
 const act=(id,v)=>{const e=$(id);e.style.opacity=v;e.style.transform='translateY('+(40*(1-v))+'px)';};
 window.render=function(t){
  dots.forEach(d=>{const y=((t*d.s+d.o)%2100)-90;d.c.setAttribute('cx',d.x);d.c.setAttribute('cy',y);d.c.setAttribute('opacity',.35+.4*Math.sin(t*3+d.o));});
  let cur=0;for(let i=0;i<D.SC.length;i++)if(t>=D.SC[i][0])cur=i;
  document.querySelectorAll('.sc').forEach((e,i)=>e.style.display=i===cur?'block':'none');
  let wx=-100;for(let i=1;i<D.SC.length;i++){const b=D.SC[i][0];if(t>=b-.3&&t<b)wx=-100+100*E.io((t-(b-.3))/.3);else if(t>=b&&t<b+.3)wx=100*E.io((t-b)/.3);}
  $('wipe').style.transform='translateX('+wx+'%)';
  // passos do topo
  const st=$('step');const sOn=cur>=1&&cur<=3;st.style.opacity=sOn?1:0;[...st.children].forEach((c,i)=>c.classList.toggle('on',i===cur-1));
  $('disc').style.opacity=(cur===3&&t>29.5)||(cur===4&&t>49)?1:(cur===1||cur===2)?.55:0;
  if(cur===0){
   const pb=sg(t,.3,1.4);$('br0').style.strokeDashoffset=1-E.out(pb);const pa=sg(t,1.2,1.95);$('A0').setAttribute('transform','translate(0 '+(-70*(1-E.back(pa)))+')');$('A0').style.opacity=cl(pa*4);
   act('t0a',E.out(sg(t,.9,1.6)));act('t0b',E.out(sg(t,3.3,3.9)));
  }
  if(cur===1){
   const lt=t-5.2;act('h1',E.out(sg(lt,.15,.7)));
   act('cA',E.out(sg(t,6.0,6.5)));pps.forEach((p,i)=>{const q=E.back(sg(t,6.4+i*.6,6.9+i*.6));p.style.opacity=cl(q);p.style.transform='scale('+(.8+.2*q)+')';});
   act('cB',E.out(sg(t,7.7,8.2)));cells.forEach((c,i)=>{const on=t>=8.0+i*.11;c.style.background=on?'#06cc3e':'#12301d';c.style.borderColor=on?'#5be887':'#1a3a28';});
   act('cC',E.out(sg(t,10.0,10.5)));const rp=E.io(sg(t,10.9,13.5));$('rp').style.width=(rp*100)+'%';$('rec').style.opacity=t>10.9&&t<13.6&&Math.floor(t*3)%2===0?1:t>10.9&&t<13.6?.3:0;
   $('rt').textContent=t<13.6?'Gravando…':'✓ Reels prontos para publicar';
  }
  if(cur===2){
   act('h2',E.out(sg(t,15.0,15.5)));const pho=document.querySelector('.phone');pho.style.opacity=E.out(sg(t,15.0,15.6));
   tiles.forEach((p,i)=>{const q=E.back(sg(t,15.5+i*.5,15.9+i*.5));p.style.opacity=cl(q*2);p.style.transform='scale('+(.7+.3*cl(q))+')';});
   $('np').textContent=Math.min(9,Math.max(0,Math.floor((t-15.5)/.5)+1)).toString();
   act('k2',E.out(sg(t,17.8,18.3)));$('c20').textContent=Math.round(20*E.out(sg(t,18.0,19.9)));$('c6').textContent=Math.round(6*E.out(sg(t,19.3,20.8)));
   act('ad',E.out(sg(t,20.8,21.3)));$('dot').style.opacity=.5+.5*Math.sin(t*8);$('dot').style.transform='scale('+(1+.25*Math.sin(t*8))+')';
   act('nb',E.out(sg(t,23.4,23.9)));
  }
  if(cur===3){
   act('h3',E.out(sg(t,28.9,29.4)));act('rep',E.out(sg(t,29.0,29.6)));
   const k=(id,a,b,max)=>{const p=E.out(sg(t,a,b));$(id).textContent=Math.round(max*p).toLocaleString('pt-BR');};
   k('v1',31.4,33.2,1240);k('v2',33.9,35.2,86);k('v3',36.1,37.2,14);
   barsEl.forEach((b,i)=>{b.style.width=(+b.dataset.w*E.out(sg(t,37.2+i*.5,37.9+i*.5)))+'px';});
   const hs=1+.06*Math.sin(cl((t-39.3)/1.2)*Math.PI);$('stamp').style.transform='scale('+hs+')';$('stamp').style.background=t>39.3&&t<40.6?'#d6b25e33':'transparent';
   const ty=E.out(sg(t,41.0,41.5));const tout=E.out(sg(t,42.3,42.8));$('toast').style.top=(-220+330*ty-330*tout)+'px';
  }
  if(cur===4){
   mcs.forEach((m,i)=>{const q=E.back(sg(t,43.6+i*.3,44.0+i*.3));m.style.opacity=cl(q);m.style.transform='scale('+(.7+.3*cl(q))+')';});
   const ls=E.out(sg(t,44.6,45.1));$('ls').style.opacity=t<46.4?ls:cl(1-sg(t,46.4,47.0));$('ls').style.transform='translateY('+(40*(1-ls))+'px)';
   $('mc').style.opacity=t<46.4?1:cl(1-sg(t,46.4,47.0));
   const fi=sg(t,47.0,47.8);$('fin').style.display=fi>0?'block':'none';$('fin').style.opacity=fi;
   act('pl',E.out(sg(t,49.2,49.8)));const c=E.back(sg(t,51.2,51.8));$('cta').style.opacity=cl(c);$('cta').style.transform='scale('+(.8+.2*cl(c)+.03*Math.sin(t*5))+')';
   $('disc').style.color='#0c2415';
  } else $('disc').style.color='#86b193';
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
    const ts = (process.argv.find(a => a.startsWith('--t=')) || '--t=3,7.5,10,13.8,17,20,22,26,31,34,38,40,41.6,44,48,52').slice(4).split(',').map(Number);
    for (const t of ts) { await pg.evaluate(t => window.render(t), t); await pg.screenshot({ path: IG + `_pj-${t}.png` }); }
    await b.close(); console.log('previews'); return;
  }
  const silent = IG + '_proj-mudo.mp4';
  const soMix = process.argv.includes('--mix') && fs.existsSync(silent);
  const ff = soMix ? null : spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', silent], { stdio: ['pipe', 'ignore', 'ignore'] });
  const total = soMix ? 0 : Math.round(FPS * DUR);
  for (let f = 0; f < total; f++) {
    await pg.evaluate(t => window.render(t), f / FPS);
    const buf = await pg.screenshot({ type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  }
  if (ff) { ff.stdin.end(); await new Promise(r => ff.on('close', r)); }
  await b.close();
  spawnSync('python3', [__dirname + '/sfx_projecao.py', IG + 'projecao-sfx.json', IG + '_proj-bed.wav'], { stdio: 'inherit' });
  // mistura: narração + efeitos + trilha (a trilha abaixa sozinha quando a voz fala)
  const ins = ['-i', silent, '-i', IG + '_proj-bed.wav', '-i', IG + '_proj-bed-sfx.wav'];
  NAR.forEach(([t, n]) => ins.push('-i', NARR + n + '.wav'));
  let fc = '';
  NAR.forEach(([t, n], i) => { fc += `[${i + 3}:a]aresample=44100,aformat=channel_layouts=stereo,adelay=${Math.round(t * 1000)}|${Math.round(t * 1000)}[v${i}];`; });
  fc += NAR.map((_, i) => `[v${i}]`).join('') + `amix=inputs=${NAR.length}:normalize=0,apad=whole_dur=${DUR},volume=1.6,asplit=2[voz][vsc];`;
  fc += `[1:a]volume=0.8[mus];[mus][vsc]sidechaincompress=threshold=0.015:ratio=10:attack=15:release=500[md];[2:a]volume=0.9[fx];[md][fx][voz]amix=inputs=3:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=9[out]`;
  const r = spawnSync('ffmpeg', ['-y', ...ins, '-filter_complex', fc, '-map', '0:v', '-map', '[out]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', String(DUR), '-movflags', '+faststart', IG + 'projecao-crescimento.mp4'], { encoding: 'utf8' });
  if (r.status !== 0) { console.log(r.stderr.slice(-1500)); process.exit(1); }
  fs.rmSync(silent); fs.rmSync(IG + '_proj-bed.wav'); fs.rmSync(IG + '_proj-bed-sfx.wav');
  console.log('video ok');
})();
