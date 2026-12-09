// Gera a imagem do ORÇAMENTO para enviar por WhatsApp (plano recomendado: Crescimento).
// Rode:  node ferramentas/orcamento_whatsapp.js   Saída: orcamento/whatsapp/orcamento-advm-whatsapp.png
// Valores no bloco V abaixo (mesmos da proposta). Se mudar preço, mude aqui e rode de novo.
const fs = require('fs');
const { chromium } = require('playwright');
const src = fs.readFileSync(__dirname + '/mk.js', 'utf8');
const head = src.slice(0, src.indexOf('const T=['));
const { img, base, brk } = new Function('require', 'process', head + '; return {img,base,brk,R,L};')(require, process);
const OUT = __dirname + '/../orcamento/whatsapp/';
fs.mkdirSync(OUT, { recursive: true });

const brl = n => 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2 });
const V = { ident: 8500, desc: 0.15, presenca: 4500, inpi: 1800, mensal: 8500, meses: 6, ida: 400, diaria: 900, site: 1400, data: '09/12/2026', validade: 15 };
const identDesc = Math.round(V.ident * (1 - V.desc));
const inicio = identDesc + V.presenca + V.inpi;
const total6 = inicio + V.meses * V.mensal;

const row = (t, d, v, strike) => `<div class="row"><div><b>${t}</b><span>${d}</span></div><div class="v">${strike ? `<em>${strike}</em>` : ''}${v}</div></div>`;
const html = `<html><head>${base}<style>
body{width:1080px;background:#07120b;color:#effaf2;font-family:Inter,sans-serif;position:relative}
.top{padding:70px 70px 40px;background:radial-gradient(ellipse 80% 120% at 100% 0,#0f4a25,transparent 70%),#07120b;position:relative;overflow:hidden}
.top .b{position:absolute;right:60px;top:40px;width:150px;height:150px;opacity:.5}
h1{font:500 74px/1.05 Outfit;margin:36px 0 12px}.sub{font-size:32px;color:#a8cdb6}
.sec{margin:0 50px 30px;background:#0e2015;border:1px solid #1a3a28;border-radius:30px;padding:36px 40px}
.sec.hl{border-color:#06cc3e;box-shadow:0 0 0 2px #06cc3e inset}
.tag{font:600 26px Inter;color:#06cc3e;letter-spacing:.12em;text-transform:uppercase;margin-bottom:16px}
.row{display:flex;justify-content:space-between;gap:30px;padding:20px 0;border-bottom:1px solid #1a3a28}.row:last-of-type{border:0}
.row b{display:block;font:500 40px/1.15 Outfit}.row span{display:block;font-size:27px;line-height:1.35;color:#a8cdb6;margin-top:6px}
.v{font:600 42px Outfit;white-space:nowrap;text-align:right}.v em{display:block;font:400 26px Inter;color:#6e9580;font-style:normal}.v s{text-decoration:line-through}
.tot{display:flex;justify-content:space-between;align-items:baseline;padding-top:24px;border-top:2px solid #06cc3e;margin-top:6px}
.tot span{font:500 38px Outfit}.tot b{font:600 66px Outfit;color:#5be887}
ul{margin:0;padding:0;list-style:none}li{font-size:31px;line-height:1.3;padding:9px 0 9px 46px;position:relative}li:before{content:"";position:absolute;left:0;top:19px;width:24px;height:24px;border-radius:50%;background:#06cc3e}
li:after{content:"";position:absolute;left:8px;top:23px;width:6px;height:11px;border:solid #07120b;border-width:0 3px 3px 0;transform:rotate(45deg)}
.big{font:600 96px/1 Outfit;color:#5be887;margin:8px 0 4px}.big small{font:400 34px Inter;color:#a8cdb6}
.note{font-size:26px;color:#a8cdb6;line-height:1.4;margin-top:14px}
.cond{display:grid;grid-template-columns:1fr 1fr;gap:18px 30px;font-size:26px;line-height:1.35;color:#d2f3dc}
.cond b{color:#effaf2;display:block;font-size:24px;letter-spacing:.06em;color:#06cc3e;text-transform:uppercase;margin-bottom:4px}
.foot{padding:30px 70px 60px;font-size:28px;color:#a8cdb6;display:flex;justify-content:space-between;align-items:flex-end}
.foot .cta{font:500 38px Outfit;color:#effaf2}
</style></head><body>
<div class="top"><div class="b">${brk('#06cc3e', 6)}</div>${img('logo-horizontal-fundo-escuro.svg', 'height:96px;display:block')}
 <h1>Proposta de investimento</h1><div class="sub">Identidade visual, Instagram e presença digital · ${V.data} · válida por ${V.validade} dias</div></div>

<div class="sec"><div class="tag">1. Para começar · pagamento único</div>
 ${row('Identidade visual Profissional', 'Logo, manual de marca, cartão, papel timbrado, assinatura de e-mail, capas das redes, arte de uniforme e adesivo, <b style="display:inline;font:600 27px Inter;color:#effaf2">modelo de orçamento e proposta com a sua marca</b>, arquivos editáveis e licença das fontes (livres para uso comercial)', brl(identDesc), '<s>' + brl(V.ident) + '</s> · ' + Math.round(V.desc * 100) + '% de desconto')}
 ${row('Presença digital', 'Perfis no Instagram, LinkedIn, Google e WhatsApp Business, Google Analytics e Search Console, plano de 90 dias', brl(V.presenca))}
 ${row('Registro da marca no INPI', 'Busca de viabilidade, preparo e protocolo do pedido de registro. As taxas oficiais do INPI ficam à parte e são pagas direto ao INPI.', brl(V.inpi))}
 ${row('Brinde', 'Cartões de visita e papel timbrado já impressos e entregues', 'incluso')}
 <div class="tot"><span>Total para começar</span><b>${brl(inicio)}</b></div>
 <div class="note">Entrada de 50% (${brl(inicio / 2)}) e 50% na entrega. O site (${brl(V.site)}) já está entregue e aprovado.</div></div>

<div class="sec hl"><div class="tag">2. Todo mês · Plano Crescimento (recomendado)</div>
 <div class="big">${brl(V.mensal)}<small> por mês</small></div>
 <ul><li>20 posts por mês no Instagram e LinkedIn</li><li>Vídeos, funil de contatos e gestão de anúncios</li><li><b>1 diária de gravação presencial</b> por mês em São Paulo, feita por nós</li><li>Perfil do Google e site sempre atualizados</li><li>Relatório mensal de visitas e pedidos de orçamento</li></ul>
 <div class="note">Contrato mínimo de ${V.meses} meses, pago todo dia 5. À parte: deslocamento de ${brl(V.ida)} por ida de gravação, diária extra de gravação (${brl(V.diaria)}) e verba de anúncios.</div></div>

<div class="sec"><div class="tag">Resumo em ${V.meses} meses</div>
 <div class="row"><div><b>${brl(inicio)} + ${V.meses} × ${brl(V.mensal)}</b><span>Início mais ${V.meses} mensalidades (sem o site e sem o deslocamento)</span></div><div class="v">${brl(total6)}</div></div></div>

<div class="sec"><div class="cond">
 <div><b>Pagamento</b>Pix ou transferência</div><div><b>Prazo da identidade</b>Cerca de 3 semanas após o envio do material</div>
 <div><b>Aprovações</b>Textos e posts em até 2 dias úteis</div><div><b>Resultados</b>Medimos e mostramos todo mês. Não prometemos número de pedidos.</div>
 <div><b>Registro da marca</b>Quem decide a concessão é o INPI; não garantimos o resultado.</div><div><b>Direitos</b>Os direitos de uso da marca passam para a ADVM após o pagamento final.</div></div></div>

<div class="foot"><div>Luiz Fernando<br>Preparado para a ADVM tecnologia</div><div class="cta">Para aprovar, é só responder.</div></div>
</body></html>`;

(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1080, height: 1200 } });
  await pg.setContent(html); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(300);
  await pg.screenshot({ path: OUT + 'orcamento-advm-whatsapp.png', fullPage: true });
  await b.close(); console.log('ok', brl(identDesc), brl(inicio), brl(total6));
})();
