# Instruções para o Claude neste repositório

**Regra permanente:** este arquivo é a memória do projeto. Leia-o no começo de toda sessão. Ao terminar uma tarefa que mude decisões, preços, pendências, links ou a estrutura das pastas, **atualize este arquivo antes de encerrar** e faça commit e push. Nunca deixe o arquivo desatualizado.

**Como trabalhar com o usuário:** ele fala português do Brasil, não é programador e vende esses serviços a uma cliente (Denise). Seja direto, explique em linguagem simples, diga com honestidade o que não foi testado ou o que é estimativa, e nunca invente dados de empresa (números, clientes, telefone) sem marcar como exemplo. Depois de mudar o site, teste no navegador (Playwright), faça commit, push e republique o artefato correspondente.

# ADVM tecnologia: memória do projeto

Este arquivo permite retomar o projeto sem depender do histórico de conversa.

## O que é o projeto
O Luiz (o usuário) presta serviços de programação de sites e sistemas, identidade visual, marketing e lançamento.
Site e identidade visual para a **ADVM tecnologia**, integradora de segurança eletrônica (parceira Intelbras) da cliente Denise. O site foi vendido por R$ 1.400 e serve de porta de entrada para vender identidade visual e conteúdo mensal.

## Links (claude.ai, privados do dono)
- Site (protótipo): https://claude.ai/artifact/F93Aqns9RY1AhPUPmGx6h7
- Manual de marca e mockups: https://claude.ai/artifact/HrkJfp4Pq78eUbK8YWs8Xi
- Apresentação da proposta: https://claude.ai/artifact/Dyv3ZznLDwLPkKzgFfLyqQ
- Roteiro da reunião: https://claude.ai/artifact/4bdrPCF19LU6SnmsYnAihe
- Checklist do que falta: https://claude.ai/artifact/GsKd6PEFRz5NUBGwbh2eDg
- **Contrato SÓ DO SITE** (R$ 1.400; o Luiz pediu que, por enquanto, o contrato seja só do site; ajustes: a cliente tem 30 dias após a publicação para pedir ajustes, sem limite de rodadas (NÃO são 2 rodadas); campos [ ] a preencher; precisa de revisão de advogado): https://claude.ai/artifact/NtJcvzAW9UhZq2f8emwvno
- Contrato completo (site + identidade + conteúdo mensal, para usar quando vender o resto): https://claude.ai/artifact/BrE4iuhdwk5EAVfw33LtYv

## Mapa das pastas
| Pasta | O que é |
|---|---|
| `index.html`, `style.css`, `script.js`, `assets/`, `fonts/` | O site (protótipo) |
| `identidade-advm/` | Identidade completa: logos SVG/PNG, cores, redes, papelaria, manual (`index.html`) e `mockups/` |
| `advm-site-hospedagem.zip` | Site pronto para enviar à HostGator (inclui `.htaccess` com HTTPS). Refazer o zip depois de qualquer mudança no site |
| `advm-identidade-visual.zip` | Pacote da identidade em verde para baixar (refeito em 5/12) |
| `orcamento/` | Apresentação da proposta (9 slides, em verde). Valores no bloco `CFG` no topo |
| `checklist/` | Checklist do que falta (artefato com caixas de marcar) |
| `roteiro/` | Roteiro da reunião de entrega (site, e-mails e proposta), com checklist, preços, objeções e mensagem pós-reunião (reescrito em 7/12 para a reunião das 9h do dia 8/12) |
| `ferramentas/` | Scripts que geram logos, PNGs, materiais, manual e mockups |
| `apresentacao/`, `identidade/`, `identidade-v2/`, `identidade-v3/`, `sellix/` | **Histórico**: propostas antigas, ainda com o nome "technology". Não são para entregar |

## Decisões tomadas
- **Nome:** "ADVM tecnologia" (a logo escreve "tecnologia" em letras minúsculas finas sob "ADVM").
- **Símbolo:** "Foco" (A dentro de um enquadramento de câmera). Escolha provisória: há outros 3 símbolos nas propostas v3.
- **Cor atual do site: verde Intelbras** (tema `verde`, padrão, `#06cc3e`; a Denise pediu a mesma cor da Intelbras e o Luiz informou este código). Texto sobre o verde é escuro (`--on`) por contraste. O botão "Testar cores" FOI REMOVIDO do site (o CSS dos outros temas ficou, sem uso).
- **Cores (identidade anterior):** violeta `#7c35fd`, noite `#0b0812`, ameixa `#190926`, lavanda `#c9bff2`, névoa `#f3effd`. O site tem um botão "Testar cores" (violeta, oliva e dourado, azul-marinho) para a cliente escolher na reunião. Esse botão é só do protótipo.
- **Fontes:** Outfit (títulos) e Inter (textos). Ficam em `fonts/`.
- **Circuitos (reforçados):** traços mais fortes e densos no hero (`data-density` no canvas); se a cliente achar fraco ou forte, ajuste alfa em `bake` e `data-density` no `index.html`. Só desenham quando a seção está visível.
- **Site em PÁGINAS (v2, 27/11):** não é mais uma página só rolando. São 6 páginas dentro do mesmo `index.html` (`v-inicio`, `v-projetos`, `v-servicos`, `v-obras`, `v-etapas`, `v-contato`), trocadas pelos botões, com endereço `#projetos` etc. (funciona no botão voltar e em link direto). A cada troca roda a **abertura: o quadrado da câmera fecha e o A cai e encaixa**, com o nome da página (CSS `.intro`, JS no fim do `script.js`). No carregamento também roda a abertura (com plano B só em CSS que some sozinha). Tudo ficou em tema escuro, com um único fundo fixo de circuitos (`<canvas id="bg">`) que **desce junto com a rolagem** (anda mais devagar que o texto, a energia corre para baixo e acelera ao rolar) e um fio na borda esquerda que acende conforme a rolagem. Pedido do Luiz (27/11): menos informação no fundo; **ao rolar, faixas de luz descem em linha reta (`lanes`); quando para, elas somem e a energia fica circulando pelos circuitos** (pulsos fortes que pulam de um circuito para o vizinho e reaparecem na parte visível; o fundo balança de leve parado). O Luiz reclamou duas vezes que o fundo ficava "estático depois de alguns segundos" e quer que ele trabalhe SEMPRE: por isso `alive()` no `BG` garante um mínimo de energia visível na tela (12 no computador, 7 no celular), faz pontos piscarem como LEDs, e o laço tem proteção contra erro (nunca para). Testado 70 s seguidos em 4 tamanhos de tela, sem queda. Densidade e brilho se ajustam em `BG` no `script.js` (`cols * rows / 64`, alfas do `bake`) e no `.vig` do `style.css`. Sem animação (`prefers-reduced-motion`) a abertura e o movimento ficam desligados. Testado com Playwright (desktop, celular simulado e sem animação), sem erros.
- **v3 (27/11):** o Luiz quer o site só como porta de entrada, bonito ("UAU"), sem pedir informação demais à Denise. Agora são 7 páginas: Início, **Sobre nós** (texto só com fatos conhecidos + emblema animado do A na câmera; a HISTÓRIA ainda falta, há um comentário no HTML onde entra), Projetos, Serviços, Para quem, Como funciona, Contato. Os **números** (obras atendidas, tipos, serviços integrados, responsável) saíram do Início e ficam no topo de **Projetos** (contagem animada ao abrir a página). Em Projetos há a faixa rolando **"Empresas que confiam na ADVM"** (hoje só os NOMES: UNESP, ADN, MRV, Grupo Field, Telefônica Brasil, Brinks, Conductor, Siri; para usar logo, trocar o `<span class="cl">` por `<img>` como explica o comentário no HTML; confirmar autorização). Cartões inclinam com o mouse. O "+50 (exemplo)" continua sendo exemplo até a Denise dar o número real.
- **v4 (28/11), melhorias de design pedidas pelo Luiz ("faz o que dá sem a Denise"):** ilustrações animadas dos equipamentos (câmera, leitor facial, sensor, detector de fumaça, rack, engrenagem) nos cartões de **Serviços** (`.card__art`, gerado em Python no commit; os desenhos ficam inline no HTML); **diagrama "Tudo conversa entre si"** no Início (hub com o A ligado a 4 equipamentos; o alarme de incêndio acende e libera o leitor, em ciclo de 7 s); chip **"Parceira Intelbras"** + linha de obras no topo do Início (há comentário onde entra o selo oficial); faixa de empresas no Início logo abaixo do topo (a faixa de serviços saiu); **imagem de pré-visualização do link** (`assets/og-image.png`, 1200x630, com meta og/twitter apontando para https://advmtech.com.br/assets/og-image.png); abertura **mais curta depois da primeira troca** (classe `.fast`); sombra e véu atrás dos textos para os circuitos não atrapalharem a leitura; link **"Como chegar"** (Google Maps) no endereço. Ainda não feito de design: fotos reais (da Denise/obras) e depoimentos.
- **Tom do site:** sério. Sem partículas. Tem circuitos de rede com energia no fundo, círculo que segue o mouse, botões principais que pulsam.
- **Preços v2 (7/12, ajustados ao porte da empresa; estimativas, a confirmar com o custo real do Luiz):** identidade Essencial R$ 2.800, **Profissional R$ 8.500** (inclui modelo de orçamento e proposta com a marca), Corporativa R$ 14.000 (opcional: proposta comercial, apresentação institucional, arte de fachada e viatura, treinamento); **presença digital (uma vez) R$ 4.500** (perfis LinkedIn, Instagram, Google, WhatsApp Business, Google Analytics e Search Console, plano de 90 dias); mensal, mín. 6 meses: Presença R$ 1.800, **Completo R$ 4.500** (recomendado), Crescimento R$ 8.500 (com 1 diária de gravação presencial por mês feita pelo Luiz, Grande SP); relatório mensal de visitas e pedidos (Analytics) R$ 900 opcional; diária extra R$ 900. Oferta: site R$ 1.400 (já) + identidade com 15% de desconto R$ 7.225 + presença R$ 4.500 = **R$ 13.125 para começar** + R$ 4.500/mês (6 meses sem o site = R$ 38.725). Não incluso: verba de anúncios, deslocamento fora da Grande SP, EPI de obra, produção física. A Denise não tem identidade nem redes: tudo do zero. Nunca mostrar posição de câmeras/plantas de clientes; só postar obra com autorização. Equipamento de gravação só depois de fechar o contrato. O Luiz quer vender o Google Analytics como serviço.
- **BRINDE (7/12, pedido do Luiz):** cartão de visita (um por pessoa) e papel timbrado JÁ IMPRESSOS E ENTREGUES, de presente ao fechar a identidade (na proposta e no roteiro: "Brinde, incluso"; a impressão é paga pelo Luiz, entra no custo dele; quantidade ainda a definir). Arte pronta para imprimir, com sangria de 3 mm e 300 dpi, em `identidade-advm/papelaria/impressao/` (gerada por `ferramentas/brinde.js` + `ferramentas/brinde_pdf.py`; edite a lista PESSOAS no script). Hoje: Denise Barbati e Valéria Andrade (cargos em branco: confirmar nomes completos e cargos). Novas tiragens e demais produção física (uniforme, adesivo, fachada) NÃO estão inclusas. Em 7/12 o mockup do brinde (`identidade-advm/mockups/png/brinde.png`) entrou na página de mockups do manual (entrada "Brinde", fora da lista de capturas de `ferramentas/mockups.js` para não ser sobrescrito) e o manual foi republicado; o Luiz vai cotar a impressão por conta própria (falta: nomes completos, cargos e quantidade).
- **Margem:** a R$ 3.200 o plano Completo dá folga para uns 35 a 40 horas por mês (a R$ 2.200 só até 22 a 25 horas). Revisar o preço com o custo real por hora, imposto e ferramentas.

## Hospedagem
Decisão: comprar na **HostGator** e publicar em advmtech.com.br (domínio já é da Denise, no Registro.br). Enviar o conteúdo de `advm-site-hospedagem.zip` para a pasta `public_html` pelo Gerenciador de Arquivos do cPanel, e apontar o DNS no Registro.br para os servidores de nomes da HostGator. Em 28/11 o Luiz já: trocou o domínio principal do Plano P para advmtech.com.br (cPanel confirma), apontou o Registro.br para ns236/ns237.hostgator.com.br (transição de ~2 h), e abriu o cPanel (servidor br236). Também em 28/11: o site (zip) JÁ FOI enviado e extraído em `public_html` (o zip foi apagado, `default.html` renomeado para `default.html.antigo`, `.htaccess` de 876 bytes SEM redirecionamento HTTPS), e as 4 caixas de e-mail JÁ FORAM criadas no painel Titan do portal HostGator (E-mails > E-mail gratuito da hospedagem, 1 GB cada; o cPanel desta conta não tem "Contas de e-mail" clássico). Falta: esperar o DNS (Registro.br em transição ~2 h desde 02:00 de 28/11), testar o site em advmtech.com.br e o envio/recebimento de e-mail, rodar o AutoSSL (cPanel > SSL/TLS Status > Run AutoSSL) e só então apagar o # das 3 linhas de redirecionamento do `.htaccess`; entregar as senhas das caixas à Denise (por canal seguro) e achar o endereço do webmail Titan para ela. Plano escolhido: Plano P (R$ 153,58 no 1º ano, renovação estimada ~R$ 438,79/ano), com e-mails ilimitados de 1 GB (a Denise precisa de 4: valeria.andrade@, denise.barbati@, suporte@ e comercial@advmtech.com.br, pedido dela em 26/11; o plano permite ilimitados). Sugerido trocar o e-mail do site para comercial@ se ela concordar. Não precisa do domínio grátis nem do e-mail profissional pago. Os e-mails dela NÃO estão hospedados em lugar nenhum (confirmado pelo Luiz), então não há risco de perder mensagens ao apontar o DNS; basta criar as 3 caixas no cPanel. O Luiz compra em 26/11 e PAGA a hospedagem; vai pedir os dados da Denise para criar a conta no nome dela. No site ainda fica um placeholder até a Denise responder: "(exemplo)" no número de obras.

Em 5/12: o site abriu em advmtech.com.br (versão de 1/12 já enviada). O ERRO 403 era causado pelo `.htaccess` da `public_html` (1,14 KB, com conteúdo além do nosso de 876 bytes): foi renomeado para `.htaccess.teste` e o site abriu. NÃO recriar o `.htaccess`; o zip agora vem SEM `.htaccess`. Para forçar https, usar o recurso do cPanel/portal (Domínios > forçar HTTPS), não arquivo. SSL está Active. Redirecionamento http→https feito por um script no `<head>` do `index.html` (não por .htaccess). CONFIRMADO pelo Luiz em 5/12: http abre e vai para https com cadeado. SITE NO AR e funcionando em https://advmtech.com.br.

## Dados oficiais da empresa (Ficha Cadastral enviada em 27/11)
Razão social **Denise Cristina de Oliveira Barbati Ltda**, CNPJ **47.141.967/0001-57** (já no rodapé do site), Praça Barão de Japurá, 195, Vila Guarani, CEP 04313-170. A ficha tem também inscrição estadual, bancos, fornecedores (Panasonic, Andra, Telcabos, Intelbras, Newmaq) e principais clientes (Telefônica Brasil, Brinks, Conductor Tecnologia, Siri): **NÃO entram no site** (dados internos); os clientes só com autorização dela. A atividade econômica (CNAE) da ficha é comércio varejista de telefonia: o Luiz disse que isso é assunto da Denise, não precisa avisar de novo. O logo da ficha diz **"Starsonic - soluções de voz e dados"**: perguntar se é o nome antigo da empresa (ajuda na história e nos anos de mercado). O contrato do site já foi preenchido com razão social, CNPJ, endereço e representante Denise Cristina de Oliveira Barbati (assumido); faltam o CPF dela, os dados do Luiz, forma de pagamento, quem paga a hospedagem, data e testemunhas.

## Respostas da Denise (WhatsApp, 1/12)
**Mais de 300 obras** (já no site: +300, sem "(exemplo)"). **Pode usar** UNESP, USF, Grupo SEB, ADN, MRV, Brookfield e Dock (já na faixa de empresas, só nomes; faltam os LOGOS). O software que integra os sistemas é o **Defense IA** (já no site e no diagrama). No site, mostrar **comercial@ e suporte@** (feito). Ela mandou a CNH em PDF para o CPF: o CPF foi usado só no contrato; NÃO gravar CPF nem documentos no repositório. Telefônica, Brinks, Conductor e Siri (da ficha) NÃO foram autorizados por ela nessa mensagem: não mostrar.
Acesso à HostGator: o código de verificação não chega no Proton do Luiz (advmtec@protonmail.com); ver qual e-mail está cadastrado na conta e, se preciso, pedir ao suporte da HostGator para trocar.

Em 2/12: o código de verificação do portal HostGator não chega (o Proton recebe e envia normal). O Luiz abriu pedido de recuperação de acesso por e-mail para analise@hostgator.com.br (caminho dado pelo WhatsApp da HostGator, opção 3); chamado nº 10974, resposta em até 24 h úteis. Até liberar: não dá para enviar o zip novo do site (versão no ar é a de 28/11). Não pedir código repetidas vezes.

Orçamento real da Denise (modelo GestãoClick, 6/4/2026, cliente UNESP, R$ 64 mil: 82 pontos de rede CAT6 + instalação de 60 câmeras; NÃO gravar dados do cliente no repositório): mostra o porte das obras e que ela usa um modelo sem identidade visual. Diferenças a confirmar com ela: nome "ADVM Tech" (site: "ADVM tecnologia"), telefone fixo (11) 5060-3000 (site: WhatsApp 94506-7587), endereço "Travessa Barão de Japurá, 195/197" (ficha: "Praça"). Ideia: criar modelo de orçamento com a identidade verde como entrega da identidade visual.

## Pendências (dados que só o cliente tem)
- **"Enfatizar projetos" (feito em parte):** o site ganhou a seção "Tudo começa pelo projeto" (`#projetos`, 6 cards: levantamento de riscos, planta técnica, cabeamento, equipamentos, normas de incêndio/AVCB, integração; texto veio de uma lista que o Luiz colou, ainda NÃO confirmada pela Denise), o texto do topo diz "Projetamos, instalamos e integramos" e o item Projeto de Como funciona foi reforçado. Falta: nome do software de integração (hoje só "software") e confirmar se a ADVM faz o projeto técnico (plantas, memorial).
- **Identidade refeita em VERDE (5/12):** logos (SVG e PNG), cartão, papel timbrado (PDFs em 300 dpi), assinatura de e-mail, avatar, capa do LinkedIn, posts, mockups e manual de marca, tudo em verde `#06cc3e` (nomes: Verde, Floresta `#0c2415`, Menta `#b9f0cb`, Névoa `#effaf2`, Noite `#07120b`). Sobre o verde sempre usar texto ESCURO (branco tem contraste fraco): por isso `fundo-verde` tem letras escuras. Papelaria já com dados reais (telefone, comercial@, site, CNPJ). Scripts em `ferramentas/` rodam com Python (venv com fonttools) e Node/Playwright; `mockups.js` usa Outfit 500 no lugar do 400 que não existe em `fonts/`. Manual republicado no mesmo link. Falta: nome da pessoa no cartão ("Nome Sobrenome"), logo com o selo da Intelbras, confirmar o símbolo, busca no INPI.
- **Contato (já no site):** WhatsApp/telefone (11) 94506-7587, e-mail suporte@advmtech.com.br (a Denise tem também denise.barbati@advmtech.com.br; trocar se preferir), São Paulo e região, SP. Domínio dela: advmtech.com.br (Registro.br). Endereço (Praça Barão de Japurá, 195, Vila Guarani, São Paulo, SP, CEP 04313-170; CERTO é "Japurá", não "Jaguara" como o Claude escreveu por engano em mensagens antigas) já está na página Contato, com o CEP da Ficha Cadastral (o Luiz mandou usar a ficha; a mensagem antiga dela dizia 04313-160). NUNCA gravar senhas no repositório; a senha do Registro.br foi colada no chat e deve ser trocada.
- Selo oficial da Intelbras (baixar no portal Sou Parceiro) e a classificação da ADVM no programa.
- Logos das empresas autorizadas (UNESP, USF, Grupo SEB, ADN, MRV, Brookfield, Dock), fotos, ano de fundação, selo da Intelbras.
- Escolha final de cor e símbolo. Busca no INPI antes de registrar ou imprimir em quantidade.
- Dados de exemplo nos cartões, papel timbrado e assinatura de e-mail.

## Regras da Intelbras para parceiros (resumo do manual 2025)
ATENÇÃO: ADN e MRV são DUAS empresas diferentes (o Luiz corrigiu em 27/11). O manual diz que os selos ficam no **Portal Sou Parceiro Intelbras, área Materiais de Marketing**; não dá para usar o selo tirado do PDF do manual (o selo depende da classificação da ADVM, que ainda não sabemos, e o arquivo oficial deve ser usado sem alteração). A Denise precisa baixar o selo certo no portal e mandar.
Usar só o selo oficial (nunca o logotipo isolado), sem "Intelbras" no nome de perfis, Google ou e-mail, sem comparar com outras marcas, sem promoções ou garantias em nome da Intelbras, e avisar que os dados de formulário ficam com a ADVM.

## Como regenerar as logos e materiais (pasta `ferramentas/`)
Precisa de Python com `fonttools` (`pip install fonttools`), Node com Playwright e as fontes de `fonts/`.
1. `python3 ferramentas/logos.py` gera os SVG em `identidade-advm/logos/` (texto convertido em curvas). Para trocar o nome ou as cores, edite `SCHEMES` e as palavras dentro do arquivo.
2. `python3 ferramentas/mk_logos_tema.py` e depois `python3 ferramentas/logos_tema.py` geram as 3 logos do site (`assets/logo-horizontal-tema-*.svg`).
3. `node ferramentas/png.js <pasta-de-teste>` gera os PNGs transparentes das logos.
4. `node ferramentas/mk.js` gera avatar, capa do LinkedIn, posts, cartão e papel timbrado (PNG). Os PDFs foram feitos a partir dos PNG em 300 dpi com a biblioteca Pillow.
5. `python3 ferramentas/manual.py` reconstrói `identidade-advm/index.html`; `node ferramentas/mockups.js` refaz os PNG dos mockups.
Os caminhos nos scripts podem precisar de ajuste dependendo de onde o repositório estiver.

## Cuidados que já deram problema
- Não sobrescrever o `style.css` sem manter o bloco `@font-face` do topo (sem ele o site cai para uma fonte comum).
- O site foi testado em navegador simulado no computador, não em celular real.
- As vozes da apresentação animada (`apresentacao/`) dizem "ADVM Technology" e não foram regeneradas.

## Identificadores dos artefatos (para republicar nos mesmos links)
Use estes códigos (slug) ao publicar de novo, para atualizar o link em vez de criar outro. Se o código não funcionar, liste os artefatos da conta.
| Artefato | Slug |
|---|---|
| Site | `727f3a7f-a6ff-4b0d-abdb-ab02689443d2` |
| Manual de marca (com mockups, logos, redes e papelaria) | `888459c8-f97f-4ebf-8b76-d0a3de0accb1` |
| Apresentação do orçamento | `69200137-0741-47a4-9dba-a026e790e52f` |
| Roteiro da reunião | `1d216a26-ff6b-4211-a270-440890567311` |
| Checklist do que falta | `807fbeaa-cd97-4212-acda-d8c76768e7fb` |
| Identidade v3 (violeta, 4 símbolos) | `60d61f8d-fbe3-4c33-891e-18fe7b895ee7` |
| Identidade v2 (oliva, verde e dourado) | `d1864f4c-3744-4759-8035-18f693b6b2a2` |

## Como retomar numa conversa nova
Abra uma sessão no repositório `luizfesantos2026099/denise-`. Este arquivo (`CLAUDE.md`) é lido automaticamente. Basta dizer qual é a próxima tarefa.
