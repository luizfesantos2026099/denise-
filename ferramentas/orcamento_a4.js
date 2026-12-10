// Gera o ORÇAMENTO bonito com os 3 caminhos lado a lado (Essencial, Completo e Crescimento recomendado), em PNG e PDF.
// Rode:  node ferramentas/orcamento_a4.js   Saída: orcamento/whatsapp/orcamento-advm-3-caminhos.png e .pdf
// Valores no bloco V. O plano Crescimento (recomendado) inclui 2 gravações presenciais por mês, com o deslocamento incluso.
const fs = require('fs');
const { chromium } = require('playwright');
const src = fs.readFileSync(__dirname + '/mk.js', 'utf8');
const head = src.slice(0, src.indexOf('const T=['));
const { img, base, brk } = new Function('require', 'process', head + '; return {img,base,brk,R,L};')(require, process);
const OUT = __dirname + '/../orcamento/whatsapp/';
fs.mkdirSync(OUT, { recursive: true });

const brl = n => 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const V = {
  essencial: 2800, presencaMes: 1800,
  ident: 8500, desc: 0.15, presenca: 4500, inpi: 1800, completoMes: 4500,
  // Crescimento com 2 gravações/mês: 8.500 base + 1.800 (2ª diária) + 2 x 400 (deslocamento) = 11.100
  cresBase: 8500, cresDiaria2: 1800, ida: 400, idas: 2,
  meses: 6, site: 1400, num: '001/2026', data: '10/12/2026', ate: '24/12/2026',
};
V.cresMes = V.cresBase + V.cresDiaria2 + V.ida * V.idas;
const identDesc = Math.round(V.ident * (1 - V.desc));
const inicioPro = identDesc + V.presenca + V.inpi;
const tot = (ini, mes) => ini + V.meses * mes;

const chk = '<svg viewBox="0 0 20 20" class="ck"><circle cx="10" cy="10" r="10" fill="#06cc3e"/><path d="M5.5 10.5l3 3 6-7" fill="none" stroke="#07120b" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const li = (t, strong) => `<li>${chk}<span>${strong ? `<b>${t}</b>` : t}</span></li>`;
const no = t => `<li class="no"><i>–</i><span>${t}</span></li>`;

const html = `<html><head>${base}<style>
body{width:1080px;background:#effaf2;color:#0c2415;font-family:Inter,sans-serif;font-size:22px;line-height:1.35}
.hd{background:#07120b;color:#effaf2;padding:56px 56px 80px;position:relative;overflow:hidden}
.hd .b{position:absolute;right:50px;top:36px;width:210px;height:210px;opacity:.55}.hd .b2{position:absolute;right:92px;top:78px;width:126px;height:126px;opacity:.35}
.hd h1{font:500 76px/1.02 Outfit;margin:30px 0 10px}.hd p{color:#a8cdb6;font-size:28px;margin:0}
.meta{display:flex;margin:-44px 56px 0;position:relative;background:#fff;border-radius:22px;box-shadow:0 12px 32px #0c241520;overflow:hidden}
.meta div{flex:1;padding:20px 24px;border-right:1px solid #dcefe2}.meta div:last-child{border:0;flex:1.6}.meta small{display:block;font:700 15px Inter;letter-spacing:.12em;color:#058a2b;text-transform:uppercase;margin-bottom:4px}.meta b{font:500 25px Outfit}
.intro{margin:34px 56px 0;font-size:25px;color:#27472f}.strat{margin:22px 56px 0;background:#07120b;color:#d2f3dc;border-radius:22px;padding:24px 30px;font-size:25px;line-height:1.4;box-shadow:0 0 0 2px #06cc3e}.strat b{color:#5be887}
.grid{display:grid;grid-template-columns:1fr 1fr 1.12fr;gap:18px;margin:30px 40px 0;align-items:stretch}
.c{background:#fff;border-radius:26px;padding:30px 24px;box-shadow:0 8px 24px #0c241512;display:flex;flex-direction:column;position:relative}
.c h3{font:500 38px/1 Outfit;margin:0 0 6px}.c .sb{color:#3f644a;font-size:20px;margin-bottom:18px}
.c .lb{font:700 14px Inter;letter-spacing:.12em;color:#058a2b;text-transform:uppercase;margin-top:6px}
.c .pr{font:600 44px/1.05 Outfit;margin:2px 0 4px}.c .pr small{font:400 20px Inter;color:#3f644a}
.c .pr.m{color:#058a2b;margin-bottom:4px}.mn{font:500 18px Inter;color:#3f644a;margin-bottom:12px}.c.rec .mn{color:#a8cdb6}
ul{list-style:none;padding:0;margin:16px 0 0;border-top:1px solid #e3f3e8;padding-top:14px}li{display:flex;gap:10px;font-size:19.5px;line-height:1.3;padding:5px 0}li span{flex:1}.ck{width:22px;height:22px;flex:none;margin-top:1px}
li.no{color:#7a9a85}li.no i{width:22px;text-align:center;font-style:normal;flex:none}
.six{margin-top:auto;padding-top:16px}.six div{background:#e8f7ed;border-radius:14px;padding:12px 14px;font-size:18px;color:#3f644a}.six b{display:block;font:600 28px Outfit;color:#0c2415}
.c.rec{background:#07120b;color:#effaf2;box-shadow:0 0 0 4px #06cc3e,0 22px 50px #06cc3e40;padding-top:44px}
.c.rec .sb,.c.rec .pr small{color:#a8cdb6}.c.rec .lb{color:#5be887}.c.rec .pr.m{color:#5be887}.c.rec ul{border-color:#1a3a28}.c.rec .six div{background:#0f2a18;color:#a8cdb6}.c.rec .six b{color:#effaf2}
.tag{position:absolute;left:50%;top:-20px;transform:translateX(-50%);background:#06cc3e;color:#07120b;font:700 19px Inter;letter-spacing:.1em;padding:8px 22px;border-radius:99px;text-transform:uppercase;white-space:nowrap}
.hi{background:#0f2a18;border:1px solid #06cc3e;border-radius:14px;padding:12px 14px;margin-top:14px;font-size:20px;line-height:1.3;color:#d2f3dc}.hi b{color:#5be887}
.cmp{margin:34px 40px 0;background:#fff;border-radius:26px;padding:28px 24px 14px;box-shadow:0 8px 24px #0c241512}
.cmp h2{font:500 36px Outfit;margin:0 0 4px 8px}.cmp .s{color:#3f644a;font-size:21px;margin:0 0 18px 8px}
.cmp table{width:100%;border-collapse:collapse;font-size:20px}.cmp th{font:600 22px Outfit;padding:10px 6px;text-align:center}.cmp th:first-child{text-align:left}
.cmp th.r{background:#07120b;color:#5be887;border-radius:16px 16px 0 0}.cmp td.r{background:#07120b;color:#effaf2}.cmp tr:last-child td.r{border-radius:0 0 16px 16px}
.cmp td{padding:11px 6px;border-top:1px solid #e3f3e8;text-align:center;color:#27472f}.cmp td:first-child{text-align:left;color:#0c2415;font-weight:500;width:34%}.cmp td.r{border-top-color:#1a3a28}
.cmp .y{color:#06cc3e;font:700 26px Inter}.cmp .n{color:#a8c4b2}.cmp .v{font:600 22px Outfit}.cmp tr.pr td{font:600 22px Outfit;background:#e8f7ed}.cmp tr.pr td.r{background:#0f2a18;color:#5be887}
.fun{margin:26px 40px 0;background:#07120b;color:#effaf2;border-radius:26px;padding:34px 36px;box-shadow:0 0 0 3px #06cc3e}
.fun h2{font:500 40px/1.1 Outfit;margin:0 0 8px}.fun h2 span{color:#5be887}.fun .s{color:#a8cdb6;font-size:22px;margin:0 0 22px}
.stack{display:grid;grid-template-columns:1fr auto;gap:10px 20px;font-size:23px;align-items:center}.stack .a{color:#d2f3dc}.stack .b{font:600 25px Outfit;text-align:right}
.stack .line{grid-column:1/3;border-top:1px dashed #1a3a28;margin:4px 0}
.stack .big{font:500 27px Outfit;color:#effaf2}.stack .bigv{font:600 46px Outfit;color:#5be887;text-align:right}
.map{margin-top:26px}.map h3{font:500 28px Outfit;margin:0 0 12px;color:#effaf2}.map .steps{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.map .steps div{background:#0f2a18;border-radius:16px;padding:14px;font-size:18px;line-height:1.3;color:#d2f3dc}.map .steps i{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:#06cc3e;color:#07120b;font:700 17px Inter;font-style:normal;margin-bottom:8px}
.fun .why{display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;margin-top:26px}.fun .why div{background:#0f2a18;border-radius:16px;padding:16px 16px;font-size:19px;line-height:1.3;color:#d2f3dc}.fun .why b{display:block;font:500 23px Outfit;color:#5be887;margin-bottom:4px}
.fun .gain{margin-top:20px;font-size:23px;color:#effaf2;border-left:5px solid #06cc3e;padding-left:16px;line-height:1.35}
.note{margin:26px 56px 0;background:#fff;border-radius:22px;padding:22px 28px;font-size:21px;color:#27472f;box-shadow:0 8px 24px #0c241512}
.two{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin:26px 40px 0}.bx{background:#fff;border-radius:22px;padding:26px 28px;box-shadow:0 8px 24px #0c241512}.bx h3{font:500 32px Outfit;margin:0 0 10px;color:#0c2415}.bx ul.pl{list-style:none;padding:0;margin:0}.bx li.pl,.bx ul.pl li{display:block;position:relative;padding:8px 0 8px 22px;font-size:20px;line-height:1.3;color:#27472f;border-bottom:1px solid #e3f3e8}.bx ul.pl li:last-child{border:0}.bx ul.pl li:before{content:'';position:absolute;left:0;top:17px;width:10px;height:10px;border-radius:50%;background:#06cc3e}.bx ul.pl li:after{display:none}
.cond{display:grid;grid-template-columns:1fr 1fr 1fr;gap:18px 26px;margin:26px 56px 0;background:#fff;border-radius:22px;padding:26px 28px;box-shadow:0 8px 24px #0c241512}
.cond small{display:block;font:700 15px Inter;letter-spacing:.12em;color:#058a2b;text-transform:uppercase;margin-bottom:4px}.cond div{font-size:20px;color:#27472f;line-height:1.3}
.ft{margin:34px 56px 0;padding:22px 0 50px;border-top:3px solid #06cc3e;display:flex;justify-content:space-between;align-items:center;font-size:21px;color:#3f644a}.ft b{font:500 28px Outfit;color:#0c2415}
</style></head><body>
<div class="hd"><div class="b">${brk('#06cc3e', 5)}</div><div class="b2">${brk('#b9f0cb', 5)}</div>
 ${img('logo-horizontal-fundo-escuro.svg', 'height:92px;display:block')}
 <h1>Orçamento</h1><p>Identidade visual, presença digital e Instagram</p></div>
<div class="meta"><div><small>Orçamento nº</small><b>${V.num}</b></div><div><small>Data</small><b>${V.data}</b></div><div><small>Válido até</small><b>${V.ate}</b></div><div><small>Para</small><b>ADVM tecnologia</b></div></div>
<div class="intro">Apresentamos três caminhos para a ADVM tecnologia. O plano Completo entrega a marca completa; o plano Crescimento, que recomendamos, inclui gravações presenciais todos os meses.</div>
<div class="strat"><b>Conteúdo estratégico, do roteiro à publicação.</b> Cada vídeo, post e carrossel é planejado com objetivo, público e mensagem definidos. <b>Nada é publicado por acaso.</b></div>

<div class="grid">
 <div class="c"><h3>Essencial</h3><div class="sb">Para começar com uma marca profissional</div>
  <div class="lb">Para começar</div><div class="pr">${brl(V.essencial)}</div>
  <div class="lb">Todo mês</div><div class="pr m">${brl(V.presencaMes)}<small> /mês</small></div><div class="mn">Contrato mínimo de ${V.meses} meses</div>
  <ul>${li('Identidade Essencial: logo, cores, fontes, mini guia e avatar')}${li('1 rede social: 12 posts e carrosséis por mês (3 por semana), com planejamento estratégico')}${li('Perfil do Google')}${li('Relatório simples de uma página por mês')}${no('Sem papelaria e sem brinde impresso')}${no('Registro da marca no INPI: opcional (+' + brl(V.inpi) + ')')}</ul></div>

 <div class="c"><h3>Completo</h3><div class="sb">Marca completa e redes ativas</div>
  <div class="lb">Para começar</div><div class="pr">${brl(inicioPro)}</div>
  <div class="lb">Todo mês</div><div class="pr m">${brl(V.completoMes)}<small> /mês</small></div><div class="mn">Contrato mínimo de ${V.meses} meses</div>
  <ul>${li('Identidade Profissional: manual de marca, papelaria, assinatura de e-mail, capas, arte de uniforme e adesivo, modelo de orçamento')}${li('Presença digital: perfis, Google Analytics, plano de 90 dias')}${li('Registro da marca no INPI (busca e protocolo)')}${li('Brinde: cartões e papel timbrado impressos')}${li('Instagram e LinkedIn: 16 posts e carrosséis por mês, cada peça publicada nas duas redes')}${li('2 vídeos por mês, com edição profissional completa: roteiro, corte, legendas, capa e trilha')}${li('Planejamento estratégico do conteúdo e relatório mensal')}${no('Sem gravação presencial: as fotos e os vídeos curtos são fornecidos pela ADVM (celular)')}</ul></div>

 <div class="c rec"><div class="tag">Recomendado</div><h3>Crescimento</h3><div class="sb">Tudo do Completo, com nossa equipe em obra</div>
  <div class="lb">Para começar</div><div class="pr">${brl(inicioPro)}</div>
  <div class="lb">Todo mês</div><div class="pr m">${brl(V.cresMes)}<small> /mês</small></div><div class="mn">Contrato mínimo de ${V.meses} meses</div>
  <div class="hi"><b>${V.idas} gravações presenciais por mês</b> em São Paulo, feitas por nós. Deslocamento incluso.</div>
  <ul>${li('Tudo do plano Completo')}${li('20 posts e carrosséis por mês, todos estratégicos')}${li('6 vídeos curtos (Reels) por mês, com edição profissional completa: roteiro, captação, corte, legendas, capa e trilha')}${li('Estratégia de funil: mapeamos de onde vem cada pedido (Instagram, Google, anúncios, indicação)')}${li('Planilha de acompanhamento: do pedido até a obra fechada')}${li('Stories semanais')}${li('Gestão de anúncios. A verba paga ao Instagram e ao Google fica por conta da ADVM')}${li('Relatório mensal de visitas e pedidos')}</ul></div>
</div>

<div class="cmp"><h2>Compare os três caminhos</h2><div class="s">O que cada um entrega, lado a lado.</div>
<table><tr><th></th><th>Essencial</th><th>Completo</th><th class="r">Crescimento</th></tr>
<tr><td>Identidade visual</td><td>Essencial</td><td>Profissional</td><td class="r">Profissional</td></tr>
<tr><td>Manual de marca e papelaria</td><td><span class="n">–</span></td><td><span class="y">✓</span></td><td class="r"><span class="y">✓</span></td></tr>
<tr><td>Registro da marca no INPI</td><td>opcional</td><td><span class="y">✓</span></td><td class="r"><span class="y">✓</span></td></tr>
<tr><td>Brinde impresso</td><td><span class="n">–</span></td><td><span class="y">✓</span></td><td class="r"><span class="y">✓</span></td></tr>
<tr><td>Presença digital e Analytics</td><td><span class="n">–</span></td><td><span class="y">✓</span></td><td class="r"><span class="y">✓</span></td></tr>
<tr><td>Redes sociais</td><td>1 rede</td><td>Instagram e LinkedIn</td><td class="r">Instagram e LinkedIn</td></tr>
<tr><td>Posts e carrosséis por mês</td><td>12</td><td>16</td><td class="r">20</td></tr>
<tr><td>Vídeos por mês</td><td><span class="n">–</span></td><td>2</td><td class="r">6</td></tr>
<tr><td>Edição profissional de vídeos</td><td><span class="n">–</span></td><td><span class="y">✓</span></td><td class="r"><span class="y">✓</span></td></tr>
<tr><td>Planejamento estratégico do conteúdo</td><td><span class="y">✓</span></td><td><span class="y">✓</span></td><td class="r"><span class="y">✓</span></td></tr>
<tr><td>Gravações presenciais em SP</td><td><span class="n">–</span></td><td><span class="n">–</span></td><td class="r">2 por mês</td></tr>
<tr><td>Gestão de anúncios</td><td><span class="n">–</span></td><td><span class="n">–</span></td><td class="r"><span class="y">✓</span></td></tr>
<tr><td>Stories semanais</td><td><span class="n">–</span></td><td><span class="n">–</span></td><td class="r"><span class="y">✓</span></td></tr>
<tr><td>Funil: origem dos clientes mapeada</td><td><span class="n">–</span></td><td><span class="n">–</span></td><td class="r"><span class="y">✓</span></td></tr>
<tr><td>Planilha: do pedido à obra fechada</td><td><span class="n">–</span></td><td><span class="n">–</span></td><td class="r"><span class="y">✓</span></td></tr>
<tr><td>Relatório mensal</td><td>simples</td><td><span class="y">✓</span></td><td class="r"><span class="y">✓</span></td></tr>
<tr><td>Contrato mínimo</td><td>6 meses</td><td>6 meses</td><td class="r">6 meses</td></tr>
<tr class="pr"><td>Para começar</td><td>${brl(V.essencial)}</td><td>${brl(inicioPro)}</td><td class="r">${brl(inicioPro)}</td></tr>
<tr class="pr"><td>Todo mês</td><td>${brl(V.presencaMes)}</td><td>${brl(V.completoMes)}</td><td class="r">${brl(V.cresMes)}</td></tr>
</table></div>

<div class="fun"><h2>Por que o <span>Crescimento</span> vale mais que a soma das partes</h2>
<div class="s">Com os nossos próprios valores avulsos:</div>
<div class="stack">
 <div class="a">Plano Completo</div><div class="b">${brl(V.completoMes)}</div>
 <div class="a">${V.idas} gravações presenciais avulsas (${V.idas} × ${brl(V.cresDiaria2 + V.ida)}, com deslocamento)</div><div class="b">${brl(V.idas * (V.cresDiaria2 + V.ida))}</div>
 <div class="line"></div>
 <div class="a">Completo + 2 gravações, contratados separados</div><div class="b">${brl(V.completoMes + V.idas * (V.cresDiaria2 + V.ida))}</div>
 <div class="a"><b style="color:#5be887">Mais, no Crescimento:</b> gestão de anúncios, funil com a origem dos clientes mapeada, planilha até a obra fechada, stories semanais, 4 posts e 4 vídeos a mais por mês, todos com edição profissional</div><div class="b" style="color:#5be887">incluso</div>
 <div class="line"></div>
 <div class="big">Crescimento, tudo junto</div><div class="bigv">${brl(V.cresMes)}</div></div>
<div class="gain">Por <b>${brl(V.cresMes - V.completoMes - V.idas * (V.cresDiaria2 + V.ida))} a mais por mês</b> do que Completo + 2 gravações avulsas, a ADVM ganha anúncios, funil, 4 posts e 4 vídeos a mais.</div>
<div class="map"><h3>Como mapeamos de onde vêm os clientes</h3><div class="steps">
<div><i>1</i>Link com origem na bio do Instagram e nos anúncios</div><div><i>2</i>O site mede visitas e cliques no WhatsApp (Google Analytics)</div><div><i>3</i>O formulário pergunta "como conheceu a ADVM?"</div><div><i>4</i>Relatório mensal mostra o que trouxe pedidos</div></div></div>
<div class="why"><div><b>Captação em obra</b>Fotos e vídeos gravados e editados por nossa equipe, nas obras da ADVM e com autorização do cliente.</div><div><b>Sem equipe interna</b>Nós planejamos, gravamos, editamos e publicamos: 20 posts e carrosséis e 6 vídeos por mês, sem depender de uma equipe de marketing própria.</div><div><b>Resultados mensurados</b>Relatório mensal de visitas e pedidos de orçamento, para acompanhar o que está funcionando.</div></div></div>

<div class="note">Valores para começar sem o site (${brl(V.site)}, já entregue e aprovado). Entrada de 50% no início (${brl(inicioPro / 2)} nos caminhos Completo e Crescimento) e o restante na entrega. Taxas oficiais do INPI à parte, pagas direto ao INPI. A verba de anúncios (o valor pago ao Instagram e ao Google) é à parte, paga direto pela ADVM. Gravação extra: ${brl(V.cresDiaria2)} + ${brl(V.ida)} de deslocamento.</div>

<div class="two"><div class="bx"><h3>O que a ADVM fornece</h3><ul class="pl">
 <li>Logos, fotos e textos para a identidade e o site</li>
 <li>Acesso às contas: Instagram, LinkedIn, Google e anúncios (no nome da ADVM)</li>
 <li>Um responsável pela aprovação do conteúdo, em até 2 dias úteis</li>
 <li>Agenda das obras para gravar, com autorização do cliente, e equipamento de proteção para entrar</li>
 <li>Atendimento aos contatos recebidos pelo Instagram, site e WhatsApp</li>
 <li>Informação de quais orçamentos foram fechados, para a planilha do funil</li></ul></div>
 <div class="bx"><h3>Não está incluído</h3><ul class="pl">
 <li>Verba de anúncios (paga direto ao Instagram e ao Google)</li>
 <li>Taxas oficiais do INPI</li>
 <li>Gravação extra: ${brl(V.cresDiaria2)} + ${brl(V.ida)} de deslocamento</li>
 <li>Gravações fora da Grande São Paulo. A gravação não usada no mês não acumula</li>
 <li>Respostas a comentários e mensagens recebidas</li>
 <li>Mudanças grandes no site e produção física (uniforme, adesivo, fachada)</li></ul></div></div>

<div class="cond">
 <div><small>Pagamento</small>Pix ou transferência. Mensal todo dia 5, contrato mínimo de ${V.meses} meses</div>
 <div><small>Prazo da identidade</small>Cerca de 3 semanas após o envio do material</div>
 <div><small>Aprovações</small>Textos e posts em até 2 dias úteis</div>
 <div><small>Resultados</small>Medimos e mostramos todo mês. Não prometemos número de pedidos.</div>
 <div><small>Registro da marca</small>Quem decide a concessão é o INPI; não garantimos o resultado.</div>
 <div><small>Direitos</small>Os direitos de uso da marca passam para a ADVM após o pagamento final.</div>
 <div><small>Revisões</small>Até 2 rodadas de ajuste por post ou vídeo.</div></div>

<div class="ft"><div><b>Luiz Fernando</b><br>Para aprovar, é só responder esta mensagem.</div><div style="text-align:right">Válido até<br>${V.ate}</div></div>
</body></html>`;

(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1080, height: 1400 } });
  await pg.setContent(html); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(300);
  await pg.screenshot({ path: OUT + 'orcamento-advm-3-caminhos.png', fullPage: true });
  const h = await pg.evaluate(() => document.documentElement.scrollHeight);
  await pg.pdf({ path: OUT + 'orcamento-advm-3-caminhos.pdf', width: '1080px', height: h + 'px', printBackground: true, pageRanges: '1' });
  await b.close(); console.log('ok', h, 'cres/mês', brl(V.cresMes), 'início', brl(inicioPro), '6m', brl(tot(inicioPro, V.cresMes)));
})();
