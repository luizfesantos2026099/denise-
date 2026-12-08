// Gera o vídeo de motion graphic (Reels, 1080x1920, 30 fps, 19 s) da ADVM.
// Rode:  node ferramentas/motion_instagram.js   (precisa de ffmpeg). Saída: identidade-advm/instagram/motion-reels-advm.mp4
// Cada quadro é desenhado por render(t), então o resultado é sempre igual. Textos são exemplos de apresentação.
const fs = require('fs');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const src = fs.readFileSync(__dirname + '/mk.js', 'utf8');
const head = src.slice(0, src.indexOf('const T=['));
const { img, base, R } = new Function('require', 'process', head + '; return {img,base,brk,R,L};')(require, process);
const OUT = R + 'instagram/';
fs.mkdirSync(OUT, { recursive: true });
const FPS = 30, DUR = 19;
const SC = [[0, 3.6], [3.6, 7], [7, 11], [11, 15.4], [15.4, 19]];

const BR = 'M12 34V12H34M66 12H88V34M88 66V88H66M34 88H12V66';
const icon = (kind) => ({
  cam: '<rect x="-34" y="-20" width="56" height="40" rx="8"/><path d="M22 -8L38 -16V16L22 8Z"/><circle cx="-6" cy="0" r="10"/>',
  face: '<rect x="-26" y="-34" width="52" height="68" rx="10"/><circle cx="0" cy="-8" r="10"/><path d="M-14 18Q0 8 14 18"/>',
  alarm: '<path d="M-24 14V-4a24 24 0 0 1 48 0V14Z"/><path d="M-30 20H30"/><path d="M0 -40V-32M-34 -26L-28 -20M34 -26L28 -20"/>',
  sens: '<circle cx="0" cy="0" r="8"/><path d="M-20 -14A24 24 0 0 0 -20 14M20 -14A24 24 0 0 1 20 14M-32 -24A40 40 0 0 0 -32 24M32 -24A40 40 0 0 1 32 24"/>',
}[kind]);
const node = (id, x, y, kind, label) => `<g id="${id}" transform="translate(${x} ${y})"><rect x="-110" y="-110" width="220" height="220" rx="34" fill="#0c2415" stroke="#1a3a28" stroke-width="4" class="nb"/><g transform="scale(1.35)" fill="none" stroke="#b9f0cb" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" class="ni">${icon(kind)}</g><text y="150" text-anchor="middle" font-family="Inter" font-size="38" font-weight="600" fill="#a8cdb6">${label}</text></g>`;

const html = `<html><head>${base}<style>
body{width:1080px;height:1920px;overflow:hidden;background:#07120b;color:#effaf2;position:relative}
.sc{position:absolute;inset:0;display:none}
.abs{position:absolute;left:0;right:0;text-align:center}
</style></head><body>
<svg id="bg" width="1080" height="1920" style="position:absolute;inset:0"></svg>
<div style="position:absolute;inset:0;background:radial-gradient(ellipse 90% 60% at 50% 45%,transparent 0,#07120bcc 100%)"></div>

<div class="sc" id="s1">
 <svg viewBox="0 0 100 100" style="position:absolute;left:280px;top:480px;width:520px;height:520px;overflow:visible">
  <path id="br" pathLength="1" d="${BR}" fill="none" stroke="#06cc3e" stroke-width="7" stroke-linecap="square" stroke-dasharray="1 1"/>
  <g id="A"><path d="M32 70L50 30L68 70" fill="none" stroke="#b9f0cb" stroke-width="7.5"/><path d="M40 58H60" fill="none" stroke="#b9f0cb" stroke-width="5"/></g></svg>
 <div id="nm" class="abs o" style="top:1060px;font-size:200px;line-height:1;font-weight:500">ADVM</div>
 <div id="tg" class="abs o" style="top:1290px;font-size:84px;font-weight:300;color:#b9f0cb;letter-spacing:.36em;padding-left:.36em">tecnologia</div>
 <div id="sl" class="abs" style="top:1500px;font-size:46px;color:#a8cdb6">Segurança eletrônica integrada</div>
</div>

<div class="sc" id="s2">
 <svg id="vf" viewBox="0 0 100 100" style="position:absolute;left:40px;top:400px;width:1000px;height:1000px"><path d="${BR}" fill="none" stroke="#06cc3e" stroke-width="2.4" stroke-linecap="square" opacity=".8"/></svg>
 <div id="num" class="abs o" style="top:600px;font-size:340px;line-height:1;font-weight:600;color:#06cc3e">+0</div>
 <div id="t2a" class="abs o" style="top:1340px;font-size:104px;font-weight:500">obras entregues</div>
 <div id="t2b" class="abs" style="top:1490px;font-size:48px;color:#a8cdb6">em São Paulo e região</div>
 <div id="t2c" class="abs" style="top:1660px;font-size:40px;color:#b9f0cb;letter-spacing:.08em">PROJETO · INSTALAÇÃO · INTEGRAÇÃO</div>
</div>

<div class="sc" id="s3">
 <div id="h3" class="o" style="position:absolute;left:110px;top:300px;font-size:128px;line-height:1.02;font-weight:500">Tudo começa<br><span style="color:#06cc3e">pelo projeto.</span></div>
 <div style="position:absolute;left:146px;top:700px;width:6px;height:780px;background:#1a3a28"></div>
 <div id="ln3" style="position:absolute;left:146px;top:700px;width:6px;height:780px;background:#06cc3e;transform-origin:top"></div>
 <div id="li3"></div>
</div>

<div class="sc" id="s4">
 <div id="h4" class="abs o" style="top:240px;font-size:120px;line-height:1.02;font-weight:500">Tudo conversa<br><span style="color:#06cc3e">entre si.</span></div>
 <svg viewBox="0 0 1080 1080" style="position:absolute;left:0;top:560px;width:1080px;height:1080px;overflow:visible">
  <g id="lines" fill="none" stroke="#1a3a28" stroke-width="6"></g><g id="lines2" fill="none" stroke="#06cc3e" stroke-width="6" stroke-linecap="round"></g>
  <circle id="pulse" r="26" fill="#fff" opacity="0" stroke="#07120b" stroke-width="6"/>
  ${node('nCam', 230, 250, 'cam', 'Câmeras')}${node('nFace', 850, 250, 'face', 'Acesso')}${node('nAl', 230, 800, 'alarm', 'Alarme')}${node('nSe', 850, 800, 'sens', 'Sensores')}
  <g id="hub" transform="translate(540 525)"><rect x="-120" y="-120" width="240" height="240" rx="40" fill="#07120b" stroke="#06cc3e" stroke-width="6"/><g transform="translate(-60 -60) scale(1.2)"><path d="${BR}" fill="none" stroke="#06cc3e" stroke-width="7" stroke-linecap="square"/><path d="M32 70L50 30L68 70" fill="none" stroke="#b9f0cb" stroke-width="7.5"/><path d="M40 58H60" fill="none" stroke="#b9f0cb" stroke-width="5"/></g></g>
  <text id="cap4" x="540" y="1060" text-anchor="middle" font-family="Inter" font-size="42" fill="#b9f0cb" opacity="0">O alarme acende e o acesso se libera sozinho.</text>
 </svg>
</div>

<div class="sc" id="s5" style="background:#06cc3e">
 <div id="logo5" style="position:absolute;left:0;right:0;top:420px;text-align:center">${img('logo-horizontal-fundo-verde.svg', 'width:760px')}</div>
 <div id="h5" class="abs o" style="top:760px;font-size:132px;line-height:1.02;font-weight:500;color:#07120b;padding:0 90px">Seu projeto de segurança começa aqui.</div>
 <div id="c5" class="abs" style="top:1330px"><span style="display:inline-block;background:#07120b;color:#06cc3e;font-size:60px;font-weight:600;padding:26px 56px;border-radius:99px">(11) 94506-7587</span><div style="font-size:50px;margin-top:40px;color:#0c2415;font-weight:500">advmtech.com.br</div></div>
</div>
<div id="wipe" style="position:absolute;inset:0;background:#06cc3e;transform:translateX(-100%)"></div>
</body></html>`;

const renderFn = `(() => {
 const E={out:p=>1-Math.pow(1-p,3),back:p=>{const c=1.70158,d=c+1;return 1+d*Math.pow(p-1,3)+c*Math.pow(p-1,2)},io:p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2};
 const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));const sg=(t,a,d)=>cl((t-a)/d);
 const $=id=>document.getElementById(id);const SC=${JSON.stringify(SC)};
 // fundo de circuitos
 const bg=$('bg');let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const lines=[];let h='';for(let i=0;i<13;i++){const x=40+i*83;h+='<line x1="'+x+'" y1="0" x2="'+x+'" y2="1920" stroke="#0e2a19" stroke-width="2"/>';}
 for(let i=0;i<22;i++){const y=rnd()*1920,x=40+Math.floor(rnd()*12)*83,w=83*(1+Math.floor(rnd()*3));h+='<path d="M'+x+' '+y+'H'+(x+w)+'" stroke="#123522" stroke-width="2" fill="none"/><circle cx="'+x+'" cy="'+y+'" r="5" fill="#123522"/>';}
 bg.innerHTML=h;const dots=[];for(let i=0;i<16;i++){const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('r',5);c.setAttribute('fill','#06cc3e');bg.appendChild(c);dots.push({c,x:40+Math.floor(rnd()*13)*83,o:rnd()*1920,s:90+rnd()*140});}
 // lista s3
 const items=['Levantamento de riscos','Planta técnica','Infraestrutura e cabeamento','Integração dos sistemas'];
 $('li3').innerHTML=items.map((t,i)=>'<div class="it" style="position:absolute;left:110px;top:'+(680+i*200)+'px;display:flex;align-items:center;gap:44px;font-size:62px;white-space:nowrap"><span style="width:84px;height:84px;border-radius:50%;background:#06cc3e;color:#07120b;display:grid;place-items:center;font-weight:700;font-size:44px;flex:none">'+(i+1)+'</span><span>'+t+'</span></div>').join('');
 // linhas s4
 const N={nCam:[230,250],nFace:[850,250],nAl:[230,800],nSe:[850,800]},H=[540,525];
 $('lines').innerHTML=Object.values(N).map(p=>'<path d="M'+H+'L'+p+'" />').join('');
 $('lines2').innerHTML=Object.values(N).map(p=>'<path pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" d="M'+H+'L'+p+'" />').join('');
 const L2=[...$('lines2').children];
 const lerp=(a,b,p)=>a+(b-a)*p;
 window.render=function(t){
  dots.forEach(d=>{const y=((t*d.s+d.o)%2100)-90;d.c.setAttribute('cx',d.x);d.c.setAttribute('cy',y);d.c.setAttribute('opacity',.35+.4*Math.sin(t*3+d.o));});
  let cur=0;for(let i=0;i<SC.length;i++){if(t>=SC[i][0])cur=i;}
  document.querySelectorAll('.sc').forEach((e,i)=>e.style.display=i===cur?'block':'none');
  const lt=t-SC[cur][0];
  // transição (faixa verde que passa)
  let wx=-100;for(let i=1;i<SC.length;i++){const b=SC[i][0];if(t>=b-.3&&t<b)wx=-100+100*E.io((t-(b-.3))/.3);else if(t>=b&&t<b+.3)wx=100*E.io((t-b)/.3);}
  $('wipe').style.transform='translateX('+wx+'%)';
  if(cur===0){
   const pb=sg(lt,.2,1);$('br').style.strokeDashoffset=1-E.out(pb);$('br').style.opacity=pb>0?1:0;
   const pa=sg(lt,.9,.75);$('A').setAttribute('transform','translate(0 '+(-70*(1-E.back(pa)))+')');$('A').style.opacity=cl(pa*4);
   const sn=sg(lt,1.6,.4);$('br').style.strokeWidth=7+5*Math.sin(sn*Math.PI);
   const pn=E.out(sg(lt,1.7,.7));$('nm').style.opacity=pn;$('nm').style.transform='translateY('+(40*(1-pn))+'px)';
   const pt=E.out(sg(lt,2.1,.7));$('tg').style.opacity=pt;$('tg').style.transform='translateY('+(40*(1-pt))+'px)';
   const ps=E.out(sg(lt,2.6,.6));$('sl').style.opacity=ps;
  }
  if(cur===1){
   const v=E.out(sg(lt,.1,.8));$('vf').style.transform='scale('+(.7+.3*v)+')';$('vf').style.opacity=v;
   const c=Math.round(300*E.out(sg(lt,.3,1.9)));$('num').textContent='+'+c;
   const a=E.out(sg(lt,1.6,.6));$('t2a').style.opacity=a;$('t2a').style.transform='translateY('+(40*(1-a))+'px)';
   const b=E.out(sg(lt,1.9,.6));$('t2b').style.opacity=b;
   $('t2c').style.opacity=E.out(sg(lt,2.4,.6));
  }
  if(cur===2){
   const p=E.out(sg(lt,.1,.7));$('h3').style.opacity=p;$('h3').style.transform='translateY('+(50*(1-p))+'px)';
   $('ln3').style.transform='scaleY('+E.io(sg(lt,.9,2.4))+')';
   [...document.querySelectorAll('.it')].forEach((e,i)=>{const q=E.out(sg(lt,.9+i*.6,.55));e.style.opacity=q;e.style.transform='translateX('+(-70*(1-q))+'px)';});
  }
  if(cur===3){
   const p=E.out(sg(lt,.1,.7));$('h4').style.opacity=p;$('h4').style.transform='translateY('+(50*(1-p))+'px)';
   const hp=E.back(sg(lt,.4,.6));$('hub').setAttribute('transform','translate(540 525) scale('+hp+')');
   Object.keys(N).forEach((k,i)=>{const q=E.back(sg(lt,.7+i*.2,.5));const g=$(k);g.setAttribute('transform','translate('+N[k]+') scale('+q+')');});
   L2.forEach((l,i)=>l.style.strokeDashoffset=1-E.out(sg(lt,1.0+i*.15,.6)));
   // ciclo: alarme dispara (âmbar) -> pulso até o hub -> pulso até o acesso (liberado)
   const ph=lt-2.0;const alOn=ph>0&&ph<2.2;
   const set=(id,stroke,fill)=>{const n=$(id);n.querySelector('.nb').setAttribute('stroke',stroke);n.querySelector('.nb').setAttribute('fill',fill);n.querySelector('.ni').setAttribute('stroke',stroke==='#1a3a28'?'#b9f0cb':stroke);};
   set('nAl',alOn?'#ffb347':'#1a3a28','#0c2415');
   set('nFace',ph>1.2?'#06cc3e':'#1a3a28','#0c2415');
   const pl=$('pulse');
   if(ph>0&&ph<.6){const q=E.io(ph/.6);pl.setAttribute('cx',lerp(230,540,q));pl.setAttribute('cy',lerp(800,525,q));pl.setAttribute('opacity',1);pl.setAttribute('fill','#ffb347');}
   else if(ph>=.6&&ph<1.2){const q=E.io((ph-.6)/.6);pl.setAttribute('cx',lerp(540,850,q));pl.setAttribute('cy',lerp(525,250,q));pl.setAttribute('opacity',1);pl.setAttribute('fill','#06cc3e');}
   else pl.setAttribute('opacity',0);
   $('cap4').setAttribute('opacity',E.out(sg(lt,2.9,.6)));
  }
  if(cur===4){
   const lg=E.out(sg(lt,.35,.6));$('logo5').style.opacity=lg;$('logo5').style.transform='translateY('+(40*(1-lg))+'px)';
   const hh=E.out(sg(lt,.8,.7));$('h5').style.opacity=hh;$('h5').style.transform='translateY('+(50*(1-hh))+'px)';
   const cc=E.back(sg(lt,1.6,.6));$('c5').style.opacity=cl(cc);$('c5').style.transform='scale('+(.85+.15*cc)+')';
  }
 };
})()`;

(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await pg.setContent(html); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(300);
  await pg.evaluate(renderFn);
  const preview = process.argv.includes('--preview');
  if (preview) {
    for (const t of [2.8, 6.2, 9, 13.3, 14.4, 17.5]) { await pg.evaluate(t => window.render(t), t); await pg.screenshot({ path: OUT + `_prev-${t}.png` }); }
    await b.close(); console.log('previews'); return;
  }
  const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-movflags', '+faststart', OUT + 'motion-reels-advm.mp4'], { stdio: ['pipe', 'ignore', 'ignore'] });
  const total = FPS * DUR;
  for (let f = 0; f < total; f++) {
    await pg.evaluate(t => window.render(t), f / FPS);
    const buf = await pg.screenshot({ type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  await b.close(); console.log('video ok');
})();
