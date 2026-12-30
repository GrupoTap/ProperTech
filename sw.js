/* ProperTech (PCF) — Service Worker
 * Estratégia:
 *   - Navegação/HTML  -> network-first (sempre busca a versão nova; cai no cache só offline)
 *   - Estáticos same-origin (GET) -> stale-while-revalidate (rápido + atualiza em 2º plano)
 *   - Cross-origin (ex.: GAS /exec em script.google.com) -> NUNCA intercepta: passa direto pra rede
 *   - Requisições não-GET (POST do pipeline/GAS) -> passam direto, nunca são cacheadas
 *
 * DISCIPLINA DE VERSÃO: bump em CACHE a cada deploy do app (v43 -> v44 ...).
 * O activate abaixo apaga qualquer cache antigo com prefixo 'propertech-'.
 */
const CACHE_BASE = 'propertech-';
const CACHE = CACHE_BASE + 'v188';  // 05/12/2026 — par do PCF_V168 (☁️ a fila dos formulários pelo caminho novo também no PCF e no SW — ProperCare-backlog#388). Sem bump, o celular serve o V167 do cache.
// antes: 'v169'  // 03/12/2026 — par do PCF_V167 (📥 o Concluir grava na caixa do banco: Recebido na hora — ProperCare-backlog#386). Sem bump, o celular serve o V166 do cache.
// antes: 'v168'  // 02/12/2026 — par do PCF_V166 (☁️ a foto sobe direto para a nuvem na captura — ProperCare-backlog#385). Sem bump, o celular serve o V165 do cache.
// antes: 'v167'  // 02/12/2026 — par do PCF_V165 (📏 registro de cada envio: medir e comprovar o 2º plano — ProperCare-backlog#384). Sem bump, o celular serve o V164 do cache.
// antes: 'v166'  // 02/12/2026 — par do PCF_V164 (🔎 ler bem: sugestão de peça, caixas de hora e data, cartão de Minhas OS — ProperCare-backlog#383)
// antes: 'v165'  // 22/11/2026 — par do PCF_V163 (🔧 o envio diz o que já foi e o que falta — ProperCare-backlog#300)
// antes: 'v164'  // 22/11/2026 — par do PCF_V162 (✋ nada troca de lugar debaixo do dedo — ProperCare-backlog#317)
// antes: 'v162'  // 21/11/2026 — par do PCF_V160 (📸 fotos, assinaturas e o fechamento no padrão — ProperCare-backlog#309). Sem bump, o celular serve o V159 do cache.
// antes: 'v161'  // 20/11/2026 — par do PCF_V159 (🧩 peças e itens adicionais: uma aberta por vez, a pronta recolhe — ProperCare-backlog#309). Sem bump, o celular serve o V158 do cache.
// antes: 'v160'  // 20/11/2026 — par do PCF_V158 (🧭 hub, etapas em linha de 56 px e "Antes de começar" no padrão — ProperCare-backlog#309). Sem bump, o celular serve o V157 do cache.
// antes: 'v159'  // 20/11/2026 — par do PCF_V157 (✨ o visual novo vira o padrão; voltar ao de sempre pede o motivo — ProperCare-backlog#309). Sem bump, o celular serve o V156 do cache.
// antes: 'v157'  // 19/11/2026 — par do PCF_V155 (🔎 a busca do ＋ diz quantos achou e tem "Mostrar mais" — ProperCare-backlog#273)
// antes: 'v156'  // 18/11/2026 — par do PCF_V154 (🔎 série que já existe: "É esta máquina?" — ProperCare-backlog#183). Sem bump, o celular serve o V153 do cache.
// antes: 'v155'  // 16/11/2026 — par do PCF_V153 (🏭 linha do tempo da máquina na OS da oficina — ProperCare-backlog#194). Sem bump, o celular serve o V152 do cache.
// antes: 'v154'  // 14/11/2026 — par do PCF_V152 (🔒 trava por tarefa: a tarefa que precisa do kit espera, o resto da OS segue — ProperCare-backlog#189). Sem bump, o celular serve o V151 do cache.
// antes: 'v152'  // 10/11/2026 — par do PCF_V150 (Retirei o kit: cartão do kit da OS, câmera com leitor de QR, ProperCare-backlog#139). Sem bump, o celular serve o V149 do cache.
// antes: 'v151'  // 03/11/2026 — par do PCF_V149 (seção 4 em cartões, um N/A só, trocar o cenário não apaga; item adicional com título e estado em pílula, ProperCare-backlog#61). Sem bump, o celular serve o V148 do cache.
// antes: 'v150'  // 03/11/2026 — par do PCF_V148 (item adicional com referência/horímetro/intervalo + Ok/NOK/Trocada/N.A. pintam no tema claro, ProperCare-backlog#60). Sem bump, o celular serve o V147 do cache.
// antes: 'v148'  // 27/10/2026 — par do PCF_V146 (salvamento seguro: nuvem sozinha, volta direto, recuperar do servidor). Sem bump, o celular serve o V145 do cache.
// antes: 'v147'  // 27/10/2026 — par do PCF_V145 (peças e serviços da OS + acrescentar na mesma OS). Sem bump, o celular serve o V144 do cache.
// antes: 'v146'  // 22/10/2026 — par do PCF_V144 (cadastro do cliente pela inspeção de campo). Sem bump, o celular serve o V143 do cache.
// antes: 'v145'  // 22/10/2026 — par do PCF_V143 (motor de leitura do GAS v177). Sem bump, o celular serve o V142 do cache.
// antes: 'v144'  // 21/10/2026 — par do PCF_V142 (hora agendada da OS). Sem bump, o celular serve o V141 do cache.
// antes: 'v143'  // 21/10/2026 — par do PCF_V141 (Assumir tarefa não joga a tela para o topo). Sem bump, o celular serve o V140 do cache.
// antes: 'v142'  // 15/10/2026 — par do PCF_V140 (uma OS por visita: máquina não atendida). Sem bump, o celular serve o V139 do cache.
// antes: 'v141'  // 15/10/2026 — par do PCF_V139 (trocar de OS limpa a tela). Sem bump, o celular serve o V138 do cache.
// antes: 'v140'  // 15/10/2026 — par do PCF_V138 (campo rápido e off-line). Sem bump, o celular serve o V137 do cache.
// antes: 'v139'  // 13/10/2026 — par do PCF_V137 (cliente da OS na Razão Social). Sem bump, o celular serve o V136 do cache.
// antes: 'v138'  // 09/10/2026 — par do PCF_V136 (uma assinatura por OS). Sem bump, o celular serve o V135 (ou o V134) do cache.
// antes: 'v137'  // 09/10/2026 — par do PCF_V135 (miniaturas com apagar + versão no topo, Visual novo). Sem bump, o celular serve o V134 do cache.
// antes: 'v136'  // 09/10/2026 — par do PCF_V134 (câmera dentro do PCF: o Android não fecha mais o app ao fotografar). Sem bump, o celular serve o V131 do cache.
// antes: 'v133'  // 08/10/2026 — par do PCF_V131 (peças da OS: as peças da proposta aceita chegam marcadas). Sem bump, o celular serve o V130 do cache.
// antes: 'v132'  // 08/10/2026 — par do PCF_V130 (hub de cartões da coleta, atrás do Visual novo). Sem bump, o celular serve o V129 do cache.
// antes: 'v131'  // 08/10/2026 — par do PCF_V129 (visual novo por aparelho: Minhas OS, cartões, tema claro). Sem bump, o celular serve o V128 do cache.
// antes: 'v130'  // 07/10/2026 — par do PCF_V128 (base do Hub de Cartões: exportar/importar, trava do horímetro, histórico pelo Postgres). Sem bump, o celular serve o V127 do cache.
// antes: 'v129'  // 07/10/2026 — par do PCF_V127 (estabilidade do campo: foto/coleta/abertura do cache). Sem bump, o celular serve o V126 do cache.
// antes: 'v128'  // 07/10/2026 — par do PCF_V126 (botão 🏠 Menu → ProperHub no pipeline).
// antes: 'v124'  // 05/10/2026 — par do PCF_V122 (coleta segura, 1ª entrega).
// antes: 'v123'  // 02/10/2026 — par do PCF_V121 (campo 11 pontos).
// antes: 'v121'  // 30/09/2026 — par do PCF_V119 (crachá renovável). Sem bump, o celular serve o V118 do cache.
// antes: 'v119' — par do PCF_V117 (＋ Adicionar item)
// antes: 'v118'  // 29/09/2026 — par do PCF_V116 (campo simples). Sem bump, o celular serve o V115 do cache.
// antes: 'v117' (28/09 — par do PCF_V115, TURBO)
// antes: 'v116'  // 27/09/2026 — par do PCF_V114 (PWAIT v4: a guarda só protege o que o usuário vê).
// antes: 'v115'  // 26/09/2026 — par do PCF_V113 (PCF estável: splash, fila persist-first, Background Sync, mapa com satélite). Sem bump, o celular serve o V112 do cache.
// (nota anterior: v114 — 21/09/2026 — par do PCF_V112)  // 21/09/2026 — par do PCF_V112 (documento volta a começar no DOCTYPE). Sem bump, o celular do técnico serve o V111 quebrado do cache.  // 21/09/2026 — par do PCF_V111 (guarda de botão v2). Sem bump, o celular do técnico serve o V110 do cache. // v111 (11/09/2026) — PCF_V109, o PDF da preventiva que nao chegava (compress:true + PDF na fila do IndexedDB).
// (nota anterior:  // v110 (11/09/2026) — PCF_V108, a rodada Campo e Documentos (Externas/Oficina, Ir ate o cliente, presenca, carga do dia).
// (nota anterior:  // v108 (09/09/2026) — PCF_V106, a rodada do horímetro (C1/C5–C10).
// (nota herdada do v101, 28/08/2026 — PCF_V100: as portas que nasciam sem OS. ⚠ AQUELE BUMP É O QUE
//  ENTREGOU o `manifest.webmanifest` NOVO: ele está no APP_SHELL abaixo, e sem chave nova o start_url
//  velho (`?source=pwa`, sem modo) fica no cache do aparelho.)
// 🔴 ATENÇÃO À NUMERAÇÃO — ELA NÃO BATE COM A DO PCF, E ISSO É PROPOSITAL.
//    Desde o conserto do desencontro de 16/08 o sw anda UM À FRENTE do arquivo:
//        PCF_V90  ↔  propertech-v91   (deploy de 19/08)
//        PCF_V91  ↔  propertech-v92   (deploy de 21/08)
//        PCF_V92  ↔  propertech-v93   (deploy de 22/08)
//        PCF_V93  ↔  propertech-v94   (deploy de 24/08)
//        PCF_V94  ↔  propertech-v95   (deploy de 25/08)
//        PCF_V95  ↔  propertech-v96   (deploy de 25/08)
//        PCF_V96  ↔  propertech-v97   (deploy de 26/08)
//        PCF_V97  ↔  propertech-v98   (deploy de 27/08)
//        PCF_V98  ↔  propertech-v99   (deploy de 27/08)
//        PCF_V99  ↔  propertech-v100  (deploy de 27/08)
//        PCF_V100 ↔  propertech-v101  (deploy de 28/08)
//        PCF_V102 ↔  propertech-v103  (deploy de 01/09)
//        PCF_V103 ↔  propertech-v104  (este — salvamento, restauração de coleta, registro e OS)
//        PCF_V103 ↔  propertech-v105  (05/09 — 🔴 O MESMO app, um deploy NOVO: o C2 trocou a chave
//                                      da API DENTRO do index.html. O carimbo do app continua
//                                      PCF_V103 de propósito — rotação de chave não é versão nova
//                                      (foi assim nos 19 arquivos de 29/08). Por isso o sw fica
//                                      DOIS à frente do PCF, e não um: a regra é 'chave NOVA a cada
//                                      DEPLOY', nunca 'um à frente do arquivo'. Reusar 'v104' aqui
//                                      seria o pior modo de falha descrito logo abaixo — o activate
//                                      não apagaria nada e o técnico seguiria abrindo, do cache, o
//                                      index com a CHAVE VELHA, que morre no C4.)
//        PCF_V104 ↔  propertech-v106  (06/09 — os quatro consertos do laudo: pgpDoSearch,
//                                      pgpEnsureClientsCache, _pipeConferirPdfs, openModalOS)
//        PCF_V106 ↔  propertech-v108  (este — o horímetro: leitura real nasce vazia,
//                                        peça trocada ancora na visita, datas em dd/mm/aaaa)
//        PCF_V105 ↔  propertech-v107  (a vista "Meu dia": as MINHAS OS agrupadas
//                                      por Hoje/Amanhã/7 dias/Depois/Sem data. Zero GAS.)
//        PCF_V108 ↔  propertech-v110  (11/09 — a rodada Campo e Documentos)
//        PCF_V110 ↔  propertech-v112  (17/09 — os motores CFX + PWAIT, front puro)
//        PCF_V109 ↔  propertech-v111  (11/09 — o PDF da preventiva: compress:true + PDF na fila do IndexedDB)
//        PCF_V169 ↔  propertech-v171  (08/12 — 📅 "hoje" no fuso de Brasília: a Data da visita não vira o dia seguinte depois das 21h — ProperCare-backlog#484)
//        PCF_V170 ↔  propertech-v172  (08/12 — 💾 a coleta salva não reabre sozinha: só volta quando o app caiu — ProperCare-backlog#469)
//        PCF_V171 ↔  propertech-v173  (09/12 — 🔢 "o contador foi zerado?" também no envio de várias máquinas — ProperCare-backlog#486)
//        PCF_V172 ↔  propertech-v174  (09/12 — 🔧 peça Trocada: o plano da peça nova à vista e confirmado; sai o "Precisa trocar?" — ProperCare-backlog#458)
//        PCF_V173 ↔  propertech-v175  (09/12 — 📏 pergunta do tipo Número no checklist da tarefa: medida com unidade e faixa; fora da faixa pede observação e foto — ProperCare-backlog#397)
//        PCF_V174 ↔  propertech-v176  (10/12 — 🔎 a referência do item adicional vira busca: máquina, catálogo e Omie; sem internet, a lista do celular — ProperCare-backlog#62)
//        PCF_V180 ↔  propertech-v177  (22/12 — 📷 foto da peça velha e da nova na linha da peça; leva junto o PCF V175 a V179, que saíram sem número novo aqui — ProperCare-backlog#340)
//        PCF_V187 ↔  propertech-v184  (28/12 — ⚡ a coleta, as fotos e a conferência do formulário vêm do banco — ProperCare-backlog#1065)
//        PCF_V181 ↔  propertech-v178  (23/12 — 🔢 o número da OS à vista no cartão de Minhas OS e de Todas — ProperCare-backlog#619)
//        PCF_V182 ↔  propertech-v179  (24/12 — 🔒 o jsPDF de reserva do cdnjs só roda se for a versão conferida — ProperCare-backlog#362)
//        PCF_V183 ↔  propertech-v180  (26/12 — 🗂 o visual antigo sai: só o de cartões — ProperCare-backlog#309)
//        PCF_V184 ↔  propertech-v181  (28/12 — 🤫 "aguardando o servidor" só para quem está esperando — ProperCare-backlog#1062)
//        PCF_V185 ↔  propertech-v182  (29/12 — 📄 o PDF da coleta sobe direto ao depósito coleta-pdf, sem esperar o Apps Script — ProperCare-backlog#387)
//        PCF_V191 ↔  propertech-v188  (30/12 — ⚡ a OS de inspeção da coleta avulsa direto no banco — ProperCare-backlog#1067)
//        PCF_V188 ↔  propertech-v185  (30/12 — ⚡ concluir e decidir tarefa direto no banco, também com o app fechado — ProperCare-backlog#1064)
//        PCF_V189 ↔  propertech-v186  (29/12 — 📍 chegada, saída e ponto do cliente gravados direto no banco — ProperCare-backlog#1066)
//        PCF_V190 ↔  propertech-v187  (30/12 — ⚡ assumir, liberar e abrir tarefa direto no banco, também com o app fechado — ProperCare-backlog#1063)
//        PCF_VNOVO1067 ↔  propertech-vNOVO1067  (30/12 — ⚡ cliente, máquina e peças do campo direto no banco — ProperCare-backlog#1067)
//        PCF_V160 ↔  propertech-v162  (21/11 — 📸 fotos em faixa, assinaturas em linha, folha do Concluir e sai o cartão "Situação do envio" — ProperCare-backlog#309)
//        PCF_V161 ↔  propertech-v163  (21/11 — 🗂 tela da OS no padrão: topo da coleta, um cartão no alto, Peças da OS em linhas, tarefas em pílulas — ProperCare-backlog#309)
//        PCF_V165 ↔  propertech-v167  (02/12 — 📏 registro de cada envio (página e service worker) para medir e comprovar o 2º plano — ProperCare-backlog#384)
//        PCF_V164 ↔  propertech-v166  (02/12 — 🔎 ler bem: sugestão de peça, ícone no relógio/calendário, tipo e máquina inteira no cartão de Minhas OS — ProperCare-backlog#383)
//        PCF_V163 ↔  propertech-v165  (22/11 — 🔧 o envio diz o que já foi e o que falta: um selo por máquina, janela em dois grupos — ProperCare-backlog#300)
//        PCF_V162 ↔  propertech-v164  (22/11 — ✋ fotos da etapa 05 não trocam de lugar debaixo do dedo; peças e itens recolhem sem mexer no que está sob o toque — ProperCare-backlog#317)
//        PCF_V159 ↔  propertech-v161  (20/11 — 🧩 peças e itens adicionais: uma aberta por vez, a pronta recolhe — ProperCare-backlog#309)
//        PCF_V158 ↔  propertech-v160  (20/11 — 🧭 hub, etapas em linha de 56 px e "Antes de começar" no padrão — ProperCare-backlog#309)
//        PCF_V157 ↔  propertech-v159  (20/11 — ✨ o visual novo vira o padrão; voltar ao de sempre pede o motivo — ProperCare-backlog#309)
//        PCF_V156 ↔  propertech-v158  (20/11 — ⛔ preventiva de várias máquinas: a máquina que o envio recusa pergunta ou trava com "Resolver" — ProperCare-backlog#300)
//        PCF_V155 ↔  propertech-v157  (19/11 — 🔎 a busca do ＋ peça/serviço diz "12 de 112" e tem "Mostrar mais" — ProperCare-backlog#273)
//        PCF_V154 ↔  propertech-v156  (18/11 — 🔎 série que já existe: "É esta máquina?" antes de nascer outra — ProperCare-backlog#183)
//        PCF_V153 ↔  propertech-v155  (16/11 — 🏭 linha do tempo da máquina na OS da oficina: a faixa das 9 estações — ProperCare-backlog#194)
//        PCF_V152 ↔  propertech-v154  (14/11 — 🔒 trava por tarefa: a tarefa marcada "precisa do kit" espera, o resto da OS segue; Pode começar? na OS — ProperCare-backlog#189)
//        PCF_V151 ↔  propertech-v153  (12/11 — 🏷 Conferir as peças: QR da etiqueta da separação → lista de conferência + Conferi e retirei — ProperCare-backlog#169)
//        PCF_V150 ↔  propertech-v152  (10/11 — Retirei o kit: cartão do kit da OS e câmera que lê o QR da etiqueta — ProperCare-backlog#139)
//        PCF_V149 ↔  propertech-v151  (03/11 — seção 4 em cartões: uma peça por cartão, um N/A só, recolhe sozinha, trocar o cenário não apaga; item adicional com título e estado em pílula — ProperCare-backlog#61)
//        PCF_V148 ↔  propertech-v150  (03/11 — item adicional: referência, horímetro da troca e intervalo; Ok/NOK/Trocada/N.A. pintam no tema claro — ProperCare-backlog#60)
//        PCF_V147 ↔  propertech-v149  (02/11 — o relatório sai com a unidade da máquina: Filial / Unidade, CNPJ e cidade da unidade, por máquina)
//        PCF_V146 ↔  propertech-v148  (27/10 — salvamento seguro: a coleta sobe sozinha ao servidor, volta direto ao reabrir, Recuperar do servidor)
//        PCF_V145 ↔  propertech-v147  (27/10 — peças E serviços da proposta na OS, ＋ peça/serviço pelo campo na mesma OS, aviso ao concluir)
//        PCF_V144 ↔  propertech-v146  (22/10 — cadastro do cliente pela inspeção: a INS aberta pelo PCF não trava; o GAS v178 preenche o vazio e pede o diferente)
//        PCF_V143 ↔  propertech-v145  (22/10 — motor de leitura do GAS v177, o mesmo do PCM V297: ajudante vê a tarefa; lista de OS pelo banco)
//        PCF_V142 ↔  propertech-v144  (21/10 — hora agendada da OS: listas com dia e hora; linha "Agendada para" na tela da OS)
//        PCF_V141 ↔  propertech-v143  (21/10 — Assumir tarefa e as repinturas do pipeline não jogam a tela para o topo; guardião ROLAGEM_V1)
//        PCF_V140 ↔  propertech-v142  (15/10 — uma OS por visita: máquina não atendida com motivo; situação da OS no rodapé)
//        PCF_V139 ↔  propertech-v141  (15/10 — trocar de OS limpa a tela; a coleta anterior não enviada é guardada)
//        PCF_V138 ↔  propertech-v140  (15/10 — campo rápido e off-line: botão de envio honesto, visitas off-line por empresa)
//        PCF_V137 ↔  propertech-v139  (13/10 — cliente da OS na Razão Social: OS sem máquina não vira "SemCliente")
//        PCF_V136 ↔  propertech-v138  (09/10 — uma assinatura por OS)
//        PCF_V135 ↔  propertech-v137  (09/10 — miniaturas com apagar + versão no topo)
//        PCF_V134 ↔  propertech-v136  (09/10 — câmera dentro do PCF; V132/V133 eram de rodadas paralelas)
//        PCF_V131 ↔  propertech-v133  (08/10 — peças da OS: proposta aceita → marcadas Trocar)
//        PCF_V130 ↔  propertech-v132  (08/10 — hub de cartões da coleta)
//        PCF_V129 ↔  propertech-v131  (08/10 — visual novo por aparelho)
//        PCF_V128 ↔  propertech-v130  (07/10 — base do Hub de Cartões; o V127 da pcf_estabilidade vai antes)
//        PCF_V112 ↔  propertech-v114  (21/09 — o documento volta a começar no DOCTYPE)
//        PCF_V113 ↔  propertech-v115  (26/09 — PCF estável + Background Sync + Leaflet no shell)
//        PCF_V114 ↔  propertech-v116  (27/09 — PWAIT v4: botão de janela fechada não fica preso)
//        PCF_V115 ↔  propertech-v117  (28/09 — TURBO: as leituras vêm do Postgres)
//        PCF_V116 ↔  propertech-v118  (29/09 — campo simples: rodapé único, marca de troca de peça)
//        PCF_V117 ↔  propertech-v119  (29/09 — ＋ Adicionar item na inspeção e na preventiva)
//        PCF_V118 ↔  propertech-v120  (29/09 — reabertura robusta: tstatus no formulário, linha do envio no card)
//        PCF_V119 ↔  propertech-v121  (30/09 — crachá renovável: o modo rápido não desliga sozinho em 12 h)
//        PCF_V121 ↔  propertech-v123  (02/10 — campo 11 pontos: a fila de DADOS também sobe com o app fechado)
//        PCF_V122 ↔  propertech-v124  (05/10 — coleta segura: 💾 Salvar com prova, selo único, Reenviar no card)
//        PCF_V123 ↔  propertech-v125  (06/10 — coleta segura 2a: 💾 Salvar também no servidor, selo ☁️)
//        PCF_V126 ↔  propertech-v128  (07/10 — botão 🏠 Menu no pipeline: volta ao menu do ProperHub; V124/V125 reservados e não construídos)
//        PCF_V127 ↔  propertech-v129  (07/10 — estabilidade: card/coleta não se perdem na câmera; a página abre do cache — PF127)
//    Quem "corrigir" isto para propertech-v91 achando que alinha as versões
//    reintroduz o pior modo de falha deste arquivo: a chave ficaria IGUAL à do
//    deploy anterior, o activate não apagaria nada, e o técnico continuaria
//    abrindo a V90 do cache com a V91 já publicada no GitHub — sem erro nenhum
//    na tela. A regra real é "chave NOVA a cada deploy", não "chave igual à do
//    arquivo".
// ⚠ O BUMP AQUI NÃO É OPCIONAL. Sem ele o service worker continua servindo o
//    index.html em cache e a correção do pdf_uid não chega ao aparelho do
//    técnico — o PWA seguiria duplicando PDF por dias, com o arquivo novo já
//    publicado no GitHub. É a mesma razão pela qual a chave legada da API só
//    pode ser aposentada DEPOIS que o Logger parar de acusá-la.
// 🔑 De quebra, fecha o desencontro registrado em 16/08: o index dizia PCF_V89
//    e o sw dizia v90. Agora index = PCF_V90 e sw = propertech-v91.

// ⚠ V90 (S2) — O FILTRO ANTIGO APAGAVA O CACHE DO BETA.
// Era `k.startsWith('propertech-')`, e 'propertech-beta-v90b2' casa com isso.
// Enquanto beta e producao estao em origens diferentes o Cache Storage nem
// enxerga um o do outro; no dia em que dividirem uma origem, o proximo bump
// daqui deixava o beta sem offline. O README do beta descrevia isto invertido.
const doAmbiente = (k) => k.startsWith(CACHE_BASE) && !k.startsWith(CACHE_BASE + 'beta-');
const SCOPE_PREFIX = '/ProperTech/';
const APP_SHELL = [
  '/ProperTech/',
  '/ProperTech/index.html',
  '/ProperTech/manifest.webmanifest',
  '/ProperTech/jspdf.umd.min.js', // O1.4 (V61): jsPDF local no shell → gerar PDF offline
  '/ProperTech/icon-192.png',
  '/ProperTech/icon-512.png',
  '/ProperTech/icon-maskable-512.png',
  '/ProperTech/apple-touch-icon.png',
  // V113 (M) — o mapa de marcar o ponto (Leaflet) mora no repo e no cache:
  // abre sem depender de CDN e, sem sinal, pelo menos o mapa-base carrega.
  '/ProperTech/vendor/leaflet/leaflet.js',
  '/ProperTech/vendor/leaflet/leaflet.css',
  '/ProperTech/vendor/jsqr/jsQR.min.js'  // PCF_V150: o leitor de QR do "Retirei o kit" (iPhone/Windows não têm BarcodeDetector)
];

self.addEventListener('install', (event) => {
  // ⚠ V90 (S1) — NAO PONHA UM .catch(() => {}) AQUI DE NOVO.
  // cache.addAll e ATOMICO. Ate a V89 a falha era engolida, o skipWaiting
  // rodava mesmo assim e o activate apagava o cache anterior: um unico 404 no
  // deploy deixava TODO tecnico sem app offline, em silencio. Falhar alto
  // preserva o cache que ja funciona.
  event.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(APP_SHELL.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => caches.open(CACHE).then((c) => c.put('/ProperTech/__pf127_nav_ts', new Response(String(Date.now())))).catch(() => {})) // PCF_V127 (PF127 D)
      .then(() => self.skipWaiting())
      .catch((e) => {
        console.error('[SW] install FALHOU — deploy incompleto? O cache anterior fica intacto.', e);
        throw e;
      })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => doAmbiente(k) && k !== CACHE)
            .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

// PCF_V127 (PF127 D) — navegação servida do cache (uma chave, sem a query) + revalidação de no máximo 6 h.
const _PF127_NAV = '/ProperTech/index.html';
const _PF127_NAV_TS = '/ProperTech/__pf127_nav_ts';
const _PF127_NAV_IDADE = 6 * 3600 * 1000;
function _pf127NavRevalidar() {
  return caches.open(CACHE).then((c) => c.match(_PF127_NAV_TS).then((m) => (m ? m.text() : '0')).then((t) => {
    if (Date.now() - Number(t || 0) < _PF127_NAV_IDADE) return null;
    return fetch(_PF127_NAV, { cache: 'no-cache' }).then((res) => {
      // só uma resposta boa, do próprio site e sem redirecionamento entra no lugar da página (e só então a hora anda)
      if (res && res.ok && res.type === 'basic' && !res.redirected) return c.put(_PF127_NAV, res.clone()).then(() => c.put(_PF127_NAV_TS, new Response(String(Date.now()))));
      return null;
    });
  })).catch(() => null);
}
function _pf127NavDoCache(event) {
  // só decide servir do cache se HÁ cópia; sem ela, devolve false e o caminho antigo segue
  event.respondWith((async () => {
    let hit = null;
    try { const c = await caches.open(CACHE); hit = await c.match(_PF127_NAV); } catch (e) { hit = null; }
    if (hit) { event.waitUntil(_pf127NavRevalidar()); return hit; }
    return _pf127NavRede(event.request);
  })());
  return true;
}
// sem cópia no cache: o caminho de antes (corrida de 3 s), mas gravando na chave única
async function _pf127NavRede(req) {
  const networkPromise = fetch(req).then((res) => {
    if (res && res.ok && res.type === 'basic' && !res.redirected) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(_PF127_NAV, copy)).catch(() => {}); }
    return res;
  });
  const timer = new Promise((resolve) => setTimeout(() => resolve('TIMEOUT'), 3000));
  const first = await Promise.race([networkPromise.catch(() => 'NETFAIL'), timer]);
  if (first !== 'TIMEOUT' && first !== 'NETFAIL') return first;
  const cached = await caches.match(_PF127_NAV, { ignoreSearch: true }).catch(() => null);
  if (cached) { networkPromise.catch(() => {}); return cached; }
  return networkPromise.catch(() => caches.match(_PF127_NAV, { ignoreSearch: true }).then((hit) => hit || Response.error()));
}
// PCF_V127 (PF127 D) — arquivos do APP_SHELL (jsPDF, Leaflet, ícones) saem do cache sem baixar de novo a cada
// abertura: o install de cada versão já os traz com cache:'reload'. O resto segue stale-while-revalidate.
const _PF127_SHELL = new Set(APP_SHELL.filter((u) => u !== _PF127_NAV));

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // Só cuida do mesmo origin e da própria pasta; o resto (GAS, fontes, etc.) segue pra rede
  if (url.origin !== self.location.origin) return;
  if (req.method !== 'GET') return;
  if (!url.pathname.startsWith(SCOPE_PREFIX)) return;

  const isNavigation =
    req.mode === 'navigate' ||
    (req.headers.get('accept') || '').includes('text/html');

  if (isNavigation) {
    // ══════════════════════════════════════════════════════════════════════════════════════════
    // PCF_V127 (PF127 D) — A PÁGINA ABRE DO CACHE, COM UMA CHAVE SÓ.
    // 🕳 Medido: a corrida de 3 s abaixo para quando chegam os PRIMEIROS bytes, não o arquivo; com
    //    4G fraco mas vivo a rede sempre 'ganhava' e os 2,1 MB (639 KB comprimidos) desciam a CADA
    //    abertura e a cada volta de formulário. E cada URL com ?os_id=… virava uma cópia de 2,1 MB.
    // 🔑 Versão nova chega pelo bump deste arquivo (install pré-carrega o index com cache:'reload',
    //    o activate apaga o cache velho e a faixa 'Versão nova' do proper-pwa.js oferece recarregar).
    //    Sem bump, a página se revalida sozinha em 2º plano no máximo a cada 6 h.
    // ⚠ Sem cache (1ª visita / cache apagado) cai no caminho de antes, intacto, logo abaixo.
    // ══════════════════════════════════════════════════════════════════════════════════════════
    if (_pf127NavDoCache(event)) return;
    // V76 (F1a) — network-first COM CORRIDA de 3s contra o cache.
    // Antes: abrir o app esperava o index de ~750KB vir INTEIRO do GitHub Pages
    // antes de pintar qualquer coisa — em 3G de galpão, segundos de tela branca
    // (no pior caso o browser segura dezenas de segundos antes de "falhar").
    // Agora: se a rede não respondeu em 3s e HÁ cache, serve o cache na hora; a
    // rede CONTINUA em background e atualiza o cache para a PRÓXIMA abertura.
    // Sem cache ainda (1ª instalação), espera a rede normalmente.
    // ⚠ Isso NÃO muda a disciplina de versão: o bump do CACHE a cada deploy
    // continua obrigatório — a versão nova entra na abertura seguinte.
    event.respondWith((async () => {
      const cachedPromise = caches.match(req)
        .then((hit) => hit || caches.match('/ProperTech/index.html'))
        .catch(() => null);

      // rede: sempre atualiza o cache quando responder, mesmo que perca a corrida
      const networkPromise = fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          return res;
        });

      const timer = new Promise((resolve) => setTimeout(() => resolve('TIMEOUT'), 3000));
      const first = await Promise.race([networkPromise.catch(() => 'NETFAIL'), timer]);

      if (first !== 'TIMEOUT' && first !== 'NETFAIL') return first;  // rede chegou a tempo

      const cached = await cachedPromise;
      if (cached) {
        networkPromise.catch(() => {}); // segue atualizando em background, sem unhandled
        return cached;
      }
      // sem cache: só resta esperar a rede de verdade (1ª visita)
      return networkPromise.catch(() =>
        caches.match('/ProperTech/index.html').then((hit) => hit || Response.error())
      );
    })());
    return;
  }

  // PCF_V127 (PF127 D): arquivo do APP_SHELL = cache primeiro, sem revalidar (o bump traz o novo)
  if (_PF127_SHELL.has(url.pathname)) {
    event.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
      if (res && res.status === 200) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {}); }
      return res;
    })));
    return;
  }

  // estáticos: stale-while-revalidate
  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});

// Permite que a página force a ativação imediata de uma versão nova do SW
self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});


// ════════════════════════════════════════════════════════════════════════════
// V113 (F3) — BACKGROUND SYNC: o que ficou guardado no aparelho sobe mesmo com
// o app FECHADO ou congelado no 2º plano (Chrome/Samsung no Android).
// 🕳 O caso (Fernando, 24/09): "os relatórios não estão sendo enviados se o
//    app fica em segundo plano". Toda fila deste ecossistema só andava com a
//    PÁGINA viva e na frente. O service worker é o único contexto que o
//    navegador acorda sozinho quando a rede volta.
// O que ele drena (tudo já estava no IndexedDB, nada muda de lugar):
//   1. a fila dos FORMULÁRIOS (banco `properSafe`, store `outbox`);
//   2. o ESPELHO da fila de anexos do PCF (`proper_pcf_idb` → chaves `dqi::`),
//      com o corpo em `dq::` (foto/PDF em base64). Ao enviar, deixa `dqd::`
//      para a página tirar o item do índice dela sem chamar de "perdido".
// ⚠ A URL e a chave vêm de `cfg::gas`, gravado pela página. Nenhum literal aqui.
// ⚠ Quem está enviando é dito por um "arrendamento" (lease) no próprio registro,
//   lido e escrito na MESMA transação; e o lock `proper-*` evita dois drenos.
//   Mesmo se escapar, o servidor deduplica (form_uid, foto_uid, pdf_uid).
// ⚠ iPhone não tem Background Sync: lá a página segura a tela acesa e diz ao
//   técnico para manter o app aberto até o ✓.
// ════════════════════════════════════════════════════════════════════════════
const SYNC_TAG = 'proper-outbox';
const LEASE_MS = 150000;
const ORCAMENTO_MS = 150000;   // o navegador corta o evento em poucos minutos

function idbAbrir(nome, exigirStore) {
  return new Promise((res) => {
    try {
      let criou = false;
      const rq = indexedDB.open(nome);
      rq.onupgradeneeded = (e) => { criou = true; try { e.target.transaction.abort(); } catch (x) {} };
      rq.onsuccess = (e) => {
        const db = e.target.result;
        if (criou || (exigirStore && !db.objectStoreNames.contains(exigirStore))) { try { db.close(); } catch (x) {} return res(null); }
        res(db);
      };
      rq.onerror = () => res(null);
      rq.onblocked = () => res(null);
    } catch (e) { res(null); }
  });
}
function rq(r) { return new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
// (auditoria 26/09) ESPERA a trava por até 45 s em vez de desistir na hora: o
// sync é disparado justamente quando a página acabou de enfileirar e está
// enviando (com a trava). Desistir consumia o sync e ninguém tentava de novo.
// fn(true) = com a trava; fn(false) = sem Web Locks. Não conseguiu? {pulou:true}.
function comLock(nome, fn) {
  try {
    if (self.navigator && self.navigator.locks && self.navigator.locks.request) {
      const ctl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
      const tmo = setTimeout(() => { try { if (ctl) ctl.abort(); } catch (e) {} }, 45000);
      return self.navigator.locks.request(nome, ctl ? { signal: ctl.signal } : {}, (lk) => { clearTimeout(tmo); return fn(true); })
        .catch((e) => { clearTimeout(tmo); if (e && e.name === 'AbortError') return { pulou: true }; throw e; });
    }
  } catch (e) {}
  return fn(false);
}
let _v117SemEspelho = false;   // PCF_V115 (TURBO): alguma escrita drenada voltou sem espelho.ok
async function postarGas(url, corpo, tetoMs) {
  const ctl = (typeof AbortSignal !== 'undefined' && AbortSignal.timeout) ? AbortSignal.timeout(tetoMs) : undefined;
  const r = await fetch(url, { method: 'POST', body: JSON.stringify(corpo), signal: ctl });
  const txt = await r.text();
  let d = null; try { d = JSON.parse(txt); } catch (e) {}
  if (d && d.status === 'ok' && !(d.espelho && d.espelho.ok === true)) {
    _v117SemEspelho = true;
    // o worker morre ocioso em ~30 s: o aviso também fica guardado (a página lê ao abrir)
    try { await (await caches.open('pc-turbo-sinal')).put('/__pc_janela__', new Response(String(Date.now() + 20 * 60000))); } catch (e) {}
  }
  return { ok: !!(d && (d.status === 'ok' || d.ok === true)), d, http: r.status };
}

async function drenarPcf(cfg, t0, placar) {
  const db = await idbAbrir('proper_pcf_idb', 'photos');
  if (!db) return;
  try {
    const chaves = await rq(db.transaction('photos', 'readonly').objectStore('photos')
      .getAllKeys(IDBKeyRange.bound('dqi::', 'dqi::￿')));
    for (const k of chaves) {
      if (Date.now() - t0 > ORCAMENTO_MS) { placar.sobrou = true; break; }
      // arrenda
      let st = db.transaction('photos', 'readwrite').objectStore('photos');
      const rec = await rq(st.get(k));
      if (!rec) continue;
      if (rec.lease_ate && rec.lease_ate > Date.now()) { placar.adiado = true; continue; }   // a página está enviando: tenta mais tarde
      if ((rec.sw_tentativas || 0) >= 6) continue;                                        // recusado 6×: a página decide (revisão)
      if (_cmEhDele(rec)) continue;                                                       // PCF_V166: a foto do caminho novo é do drenarCm
      rec.lease_por = 'sw'; rec.lease_ate = Date.now() + LEASE_MS;
      await rq(st.put(rec, k));
      const body = Object.assign({}, rec.body || {});
      if (rec.blobKey) {
        const b64 = await rq(db.transaction('photos', 'readonly').objectStore('photos').get(rec.blobKey));
        if (!b64) {                                     // a página decide (pode ter ido por ela) — devolve o lease
          st = db.transaction('photos', 'readwrite').objectStore('photos');
          const r0 = await rq(st.get(k)); if (r0) { delete r0.lease_por; delete r0.lease_ate; await rq(st.put(r0, k)); }
          continue;
        }
        body[rec.b64Campo === 'base64' ? 'base64' : 'dataBase64'] = b64;
      }
      const tipo = String(body.tipo_visita || body.tipoVisita || rec.tipoVisita || '').toLowerCase();
      if (!body.os_id && (!tipo || tipo.indexOf('insp') >= 0) && (body.clientName || body.cliente)) {
        // precisa abrir a OS de inspeção antes (V78/A5): isso é com a página
        st = db.transaction('photos', 'readwrite').objectStore('photos');
        delete rec.lease_por; delete rec.lease_ate; await rq(st.put(rec, k));
        continue;
      }
      let res = null;
      try { res = await postarGas(cfg.url, Object.assign({ action: rec.action, key: cfg.key }, body), rec.b64Campo === 'base64' ? 120000 : 60000); }
      catch (e) { placar.falhaRede = true; }
      st = db.transaction('photos', 'readwrite').objectStore('photos');
      if (res && res.ok) {
        await rq(st.put({ ts: Date.now() }, 'dqd::' + rec.qid));
        await rq(st.delete(k));
        if (rec.blobKey) await rq(st.delete(rec.blobKey));
        placar.n++;
      } else {
        const atual = await rq(st.get(k));
        if (atual) { delete atual.lease_por; delete atual.lease_ate; atual.sw_erro = res ? String((res.d && (res.d.error || res.d.message)) || ('HTTP ' + res.http)).slice(0, 160) : 'rede';
                     if (res) atual.sw_tentativas = (atual.sw_tentativas || 0) + 1; await rq(st.put(atual, k)); }
        if (!res) break;                                // sem rede: para e deixa o navegador tentar de novo
      }
    }
  } finally { try { db.close(); } catch (e) {} }
}

async function fotosJson(db, job) {
  const congelado = (job.body && job.body.fotos_json) || [];
  try {
    if (!db.objectStoreNames.contains('photos')) return congelado;
    let ps = await rq(db.transaction('photos', 'readonly').objectStore('photos').getAll());
    ps = (ps || []).filter((p) => p && p.draftId === job.draftId).sort((a, b) => (a.photoId || 0) - (b.photoId || 0));
    if (!ps.length) return congelado;
    const leg = {}; (Array.isArray(congelado) ? congelado : []).forEach((c) => { if (c && c.foto_uid) leg[c.foto_uid] = c.caption; });
    const fu = String((job.body && job.body.form_uid) || '');
    return ps.map((p) => {
      const uid = p.fotoUid || ('f_' + fu + '_' + p.photoId);
      return { url: p.uploadUrl || null, fileName: p.fileName, secao: p.pointKey, caption: (leg[uid] || p.caption || ''),
               status: (p.uploadStatus === 'ok' ? 'ok' : 'pending'), foto_uid: uid, client_ts: p.clientTs || 0 };
    });
  } catch (e) { return congelado; }
}

async function drenarForms(cfg, t0, placar, temLock) {
  const db = await idbAbrir('properSafe', 'outbox');
  if (!db) return;
  try {
    const jobs = await rq(db.transaction('outbox', 'readonly').objectStore('outbox').getAll());
    const pend = (jobs || []).filter((j) => j && j.status === 'pending' && j.url && j.body)
      .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
    const _fx = await fxCfg(); if (_fx) fxOrdem(pend);   // propertech-v170 (ProperCare-backlog#388): os dados do formulário na frente — linha nova declarada
    for (const j of pend) {
      if (Date.now() - t0 > ORCAMENTO_MS) { placar.sobrou = true; break; }
      if (j.nextRetryAt && j.nextRetryAt > Date.now()) continue;
      let st = db.transaction('outbox', 'readwrite').objectStore('outbox');
      const cur = await rq(st.get(j.jobId));
      if (!cur || cur.status !== 'pending') continue;
      // com a trava 'proper-forms-outbox' ninguém mais está enviando esta fila (form e PCF
      // também só enviam com ela): lease vivo = contexto que morreu no meio. Sem trava, respeita.
      if (!temLock && cur.lease_ate && cur.lease_ate > Date.now()) { placar.adiado = true; continue; }
      cur.lease_ate = Date.now() + LEASE_MS; cur.lease_por = 'sw';
      await rq(st.put(cur));
      if (_fx && (await fxTentar(_fx, db, cur)) === 'feito') { placar.n++; continue; }   // propertech-v170 (#388): o caminho novo (bucket/caixa) — linha nova declarada
      const corpo = Object.assign({}, cur.body, { key: cfg.key });
      if (cur.kind === 'saveFormulario') corpo.fotos_json = await fotosJson(db, cur);
      let res = null;
      try { res = await postarGas(cur.url, corpo, cur.kind === 'salvarPdfDrive' ? 120000 : 60000); }
      catch (e) { placar.falhaRede = true; }
      const stores = db.objectStoreNames.contains('photos') ? ['outbox', 'photos'] : ['outbox'];
      const tx = db.transaction(stores, 'readwrite');
      const st2 = tx.objectStore('outbox');
      const now = await rq(st2.get(cur.jobId));
      if (!now) continue;
      delete now.lease_ate; delete now.lease_por;
      now.tries = (now.tries || 0) + 1; now.updatedAt = Date.now();
      if (res && res.ok) {
        now.status = 'done'; now.lastError = ''; now.nextRetryAt = 0; now.result = res.d; now.enviado_por = 'sw';
        if (now.kind !== 'saveFormulario') now.body = null;
        placar.n++;
        if (now.kind === 'salvarFotoForm' && now.photoId != null && stores.length > 1) {
          try { const sp = tx.objectStore('photos'); const p = await rq(sp.get(now.photoId)); if (p) { p.uploadStatus = 'ok'; p.uploadUrl = (res.d && res.d.url) || p.uploadUrl || ''; await rq(sp.put(p)); } } catch (e) {}
        }
      } else {
        now.lastError = res ? String((res.d && (res.d.message || res.d.error)) || ('resposta ' + res.http)) : 'sem conexão';
        now.status = now.tries >= 6 ? 'dead' : 'pending';
        now.nextRetryAt = now.status === 'pending' ? Date.now() + Math.min(Math.pow(2, now.tries) * 5000, 600000) : 0;
      }
      await rq(st2.put(now));
      if (!res) break;
    }
  } finally { try { db.close(); } catch (e) {} }
}

// ════════════════════════════════════════════════════════════════════════════
// PCF_V121 / propertech-v123 (02/10/2026) — A FILA DE DADOS TAMBÉM SOBE COM O APP FECHADO.
// 🕳 Fernando, 02/10: "demorando muito pra enviar e ainda continua exigindo que a tela esteja aberta".
//    Até a v121 o service worker só drenava formulários e anexos; a visita, as peças e a preventiva
//    (fila `pgp_pending_sync`, no localStorage — que o SW não lê) só andavam com a TELA viva.
// O PCF V121 espelha essa fila no IndexedDB (`sqi::<h>`, mesmo banco dos anexos). Aqui ela sobe em
// ORDEM ESTRITA (para no 1º que falhar: a peça nunca passa à frente da visita dela), com a trava
// 'proper-sq' (a tela usa a mesma) e respeitando o envio direto que a tela esteja fazendo (emVoo).
// Feito ⇒ grava `sqd::<h>` {id, ts} e a tela tira o item da fila dela (só se for a MESMA versão).
// Recusa do servidor (status ≠ ok): até 3 tentativas (uma por rodada); depois fica para a tela decidir (Conferir).
// A recusa trava SÓ os itens da MESMA máquina (a peça não passa à frente da visita dela); as outras máquinas
// seguem (auditoria 02/10: uma recusa não pode prender a fila inteira). Rede caída ou HTTP sem JSON param tudo.
// ════════════════════════════════════════════════════════════════════════════
async function drenarDados(cfg, t0, placar) {
  const db = await idbAbrir('proper_pcf_idb', 'photos');
  if (!db) return;
  try {
    const cx = await cxCfgLer();                 // PCF_V167: o crachá da caixa de coletas (null = só o caminho antigo)
    const td = await tdCfgLer();                 // propertech-v185 (#1064): o crachá do concluir e decidir direto (null = só o caminho antigo)
    const marcas = await cxMarcas(db);           // PCF_V167: máquina → visitas na caixa ainda sem desfecho
    let jan = null;
    try { const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true }); jan = cs.filter((x) => x.visibilityState === 'visible').length; } catch (e) {}
    const chaves = await rq(db.transaction('photos', 'readonly').objectStore('photos')
      .getAllKeys(IDBKeyRange.bound('sqi::', 'sqi::￿')));
    const recs = [];
    for (const k of chaves) {
      const r = await rq(db.transaction('photos', 'readonly').objectStore('photos').get(k));
      if (r) recs.push([k, r]);
    }
    // PCF_VNOVO1067: o app fechou antes de a planilha receber o cadastro que o banco gravou ⇒ copia antes; sem copiar, os dados do cliente esperam
    let cadAtrasado = false;
    const cad = recs.length ? await rq(db.transaction('photos', 'readonly').objectStore('photos').get('cfg::cad1067')) : null;
    if (cad && Date.now() - cad.em < 3600000) {
      let rp = null; try { rp = await postarGas(cfg.url, { action: 'puxarClientesNovos', key: cfg.key }, 60000); } catch (e) {}
      if (rp && rp.ok) {      // a página pode ter gravado outra marca no meio: essa fica
        const st = db.transaction('photos', 'readwrite').objectStore('photos'), agora = await rq(st.get('cfg::cad1067'));
        if (agora && agora.em === cad.em) await rq(st.delete('cfg::cad1067'));
      } else cadAtrasado = true;
    }
    const travados = {};
    const grupo = (r) => { const b = r.body || {}, m = b.machine || {};
      return String(b.machine_id || m.id || b.serial || m.serial || b.tag || m.tag || b.os_id || '*'); };
    recs.sort((a, b) => ((a[1].ordem || 0) - (b[1].ordem || 0)) || ((a[1].ts || 0) - (b[1].ts || 0)));
    for (const [k, r0] of recs) {
      if (Date.now() - t0 > ORCAMENTO_MS) { placar.sobrou = true; break; }
      const g = grupo(r0);
      if (travados['*'] || travados[g]) continue;
      if (cadAtrasado && r0.action === 'saveClient') { placar.adiado = true; continue; }   // PCF_VNOVO1067: só ele espera; a visita não
      // PCF_V167: a peça/cadastro da máquina espera a visita dela ter desfecho na caixa (a ordem de sempre) — antes de abrir a transação
      if (CX_ESPERA[r0.action] && marcas[g] && marcas[g].length) {
        const livre = cx ? await cxLiberou(db, cx, marcas[g]) : false;
        if (!livre) { travados[g] = 1; placar.adiado = true; continue; }
        delete marcas[g];
      }
      let st = db.transaction('photos', 'readwrite').objectStore('photos');
      const rec = await rq(st.get(k));
      if (!rec) continue;
      if (rec.emVoo && Date.now() - rec.emVoo < 180000) { placar.adiado = true; break; }   // a tela está enviando este agora
      if (rec.lease_ate && rec.lease_ate > Date.now()) { placar.adiado = true; break; }
      if (rec.sw_recusado) { travados[g] = 1; if (g === '*') break; continue; }              // recusado 3×: a tela decide (Conferir)
      rec.lease_por = 'sw'; rec.lease_ate = Date.now() + LEASE_MS;
      await rq(st.put(rec, k));
      let res = null;
      if (cx && CX_ACOES[rec.action] && rec.body && rec.body.visit_id) {   // PCF_V167: a visita vai para a caixa do banco (o GAS aplica)
        const rc = await cxEnviar(cx, rec, jan == null ? null : jan > 0);
        if (rc.ok) {
          res = { ok: true, d: { status: 'ok', via: 'caixa' }, http: 200 };
          await cxMarcar(db, String(rec.body.visit_id), g, cxDono(cx.tok));
          (marcas[g] = marcas[g] || []).push(String(rec.body.visit_id));   // a peça desta máquina, mais adiante NESTA rodada, também espera
          (placar.cx = placar.cx || []).push(String(rec.body.visit_id));
        }
      }
      const _td = !res && td && tdServe(rec) ? await tdGravar(td, rec) : null;   // propertech-v185 (#1064): concluir e decidir direto no banco — linhas novas
      if (_td) res = _td;
      if (!res) {
        try { res = await postarGas(cfg.url, Object.assign({}, rec.body || {}, { action: rec.action, key: cfg.key }), 60000); }
        catch (e) { placar.falhaRede = true; }
      }
      st = db.transaction('photos', 'readwrite').objectStore('photos');
      if (res && res.ok) {
        await rq(st.put({ id: rec.id, ts: rec.ts, action: rec.action, quando: Date.now() }, 'sqd::' + rec.h));
        await rq(st.delete(k));
        placar.n++;
        if (td && tdServe(rec)) await tdCopiar(cfg, rec, t0, !_td || _td.d.copia === false);   // propertech-v185 (#1064): a planilha e os efeitos, com o Apps Script
      } else {
        const atual = await rq(st.get(k));
        if (atual) {
          delete atual.lease_por; delete atual.lease_ate;
          atual.sw_erro = res ? String((res.d && (res.d.error || res.d.message)) || ('HTTP ' + res.http)).slice(0, 160) : 'rede';
          const recusa = !!(res && res.d && res.d.status && res.d.status !== 'ok') && !tdOcupado(rec, res);   // propertech-v185 (#1064) — linha mudada
          if (recusa) { atual.sw_tentativas = (atual.sw_tentativas || 0) + 1; if (atual.sw_tentativas >= 3) atual.sw_recusado = true; }
          await rq(st.put(atual, k));
        }
        const recusou = !!(res && res.d && res.d.status && res.d.status !== 'ok');
        if (tdOcupado(rec, res)) placar.adiado = true;           // propertech-v185 (#1064): só esta OS espera, e o navegador chama de novo — linha nova
        if (!recusou || g === '*') break;                        // rede/HTTP: para tudo · recusa sem máquina conhecida: para tudo
        travados[g] = 1;                                         // recusa: só a mesma máquina espera; as outras seguem
      }
    }
  } finally { try { db.close(); } catch (e) {} }
}

// ════════════════════════════════════════════════════════════════════════════
// PCF_V166 / propertech-v168 (02/12/2026) — AS FOTOS DO CAMINHO NOVO TAMBÉM SOBEM COM O APP FECHADO. ProperCare-backlog#385 (P2 da #382).
// A foto do campo (corpo com `cm_uid`) sobe do aparelho DIRETO para o bucket privado `coleta-midia` (arquivo binário, sem Apps
// Script): reserva (pc_coleta_midia_reservar) → arquivo no caminho reservado → confirma (pc_coleta_midia_confirmar, quem 'sw' e se
// havia tela visível — o comprovante do 2º plano fica no BANCO). Feito ⇒ `dqd::<qid>` e a página tira da fila dela (reconciliar).
// O endereço, a chave anon e o crachá do PIN vêm de `cfg::supa`, gravado pela página (nenhum literal aqui). Sem crachá válido (ou com a
// chave de volta desligada), o SW NÃO tenta o caminho novo e o drenarPcf manda a foto pelo caminho antigo (salvarFotosDrivePGP, mesmo
// Client_UID: nunca vira duas no Drive). Recusa do banco/bucket ⇒ `cm_fora` no registro e o drenarPcf manda pelo caminho antigo.
// Trava 'proper-cm' (a mesma da página) + arrendamento no registro.
// ════════════════════════════════════════════════════════════════════════════
let _cmPodeSw = false;
function _cmEhDele(rec) { return !!(_cmPodeSw && rec && rec.body && rec.body.cm_uid && !rec.cm_fora); }
async function cmCfgLer() {
  const db = await idbAbrir('proper_pcf_idb', 'photos');
  if (!db) return null;
  let c = null;
  try { c = await rq(db.transaction('photos', 'readonly').objectStore('photos').get('cfg::supa')); }
  catch (e) { c = null; }
  finally { try { db.close(); } catch (e) {} }
  if (!c || !c.url || !c.anon || !c.tok || c.ligado === false) return null;
  if (!((c.exp || 0) - Date.now() / 1000 > 120)) return null;    // crachá vencido: o SW não renova (é com a página) — caminho antigo
  return c;
}
async function cmRpc(c, fn, args, tetoMs) {
  let r, d = null;
  try {
    const ctl = (typeof AbortSignal !== 'undefined' && AbortSignal.timeout) ? AbortSignal.timeout(tetoMs || 20000) : undefined;
    r = await fetch(c.url + '/rest/v1/rpc/' + fn, { method: 'POST', signal: ctl,
      headers: { 'apikey': c.anon, 'Authorization': 'Bearer ' + c.tok, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
    const t = await r.text(); try { d = JSON.parse(t); } catch (e) {}
  } catch (e) { return { rede: true, erro: 'rede' }; }
  if (r.status >= 500 || r.status === 0) return { rede: true, erro: 'HTTP ' + r.status };
  if (!r.ok) return { fora: true, erro: String((d && (d.message || d.hint)) || ('HTTP ' + r.status)).slice(0, 160) };
  return { ok: true, d: d || {} };
}
function cmBlob(b64, mime) {
  const bin = atob(b64), u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  return new Blob([u8], { type: mime });
}
// propertech-v182 (ProperCare-backlog#387): o PDF da coleta (corpo com `cm_pdf`) usa a MESMA bomba — o corpo do salvarPdfDrive sem o PDF,
// no depósito que o banco disser (coleta-pdf). A régua é a da página (bloco PF166 do PCF); recusa ⇒ `cm_fora` e o drenarPcf manda ao Apps Script.
// A lista de campos é a FX_CAMPOS_PDF (o PDF dos formulários, mais abaixo): uma só. A foto vai na frente do PDF (drenarCm).
function cmMeta(b) {
  const m = {};
  if (b && b.cm_pdf) {   // propertech-v182 (#387) — linhas novas
    m.acao = 'salvarPdfDrive';
    FX_CAMPOS_PDF.forEach((k) => { if (b[k] !== undefined && b[k] !== null && b[k] !== '') m[k] = String(b[k]).slice(0, 300); });
    return m;
  }
  ['clientName', 'os_id', 'id_os', 'osNumero', 'maquina_id', 'maquina_label', 'mime', 'fileName', 'attachmentType', 'caption',
   'entityType', 'entityId', 'createdBy', 'client_uid', 'tipo_visita'].forEach((k) => {
    if (b[k] !== undefined && b[k] !== null && b[k] !== '') m[k] = String(b[k]).slice(0, 300);
  });
  return m;
}
// UMA foto → { ok } · { rede } (para e tenta depois) · { fora: motivo } (o caminho antigo cuida)
async function cmEnviarUm(c, b, b64, vis, ate) {
  const mime = String(b.mime || 'image/jpeg');
  // (auditoria 2, B4) cada chamada só espera o que sobra da parte do caminho novo (o dreno antigo tem a vez dele)
  const teto = (ms) => Math.max(5000, Math.min(ms, (ate || Infinity) - Date.now()));
  const pad = b64.slice(-2) === '==' ? 2 : (b64.slice(-1) === '=' ? 1 : 0);
  const rv = await cmRpc(c, 'pc_coleta_midia_reservar', { p: { uid: b.cm_uid, mime, bytes: Math.floor(b64.length * 3 / 4) - pad, meta: cmMeta(b) } }, teto(20000));
  if (rv.rede) return rv;
  if (!rv.ok) return { fora: 'reserva: ' + rv.erro };
  if (rv.d.ok !== true) return { fora: 'reserva: ' + (rv.d.motivo || '?') };
  if (!rv.d.ja) {
    let r, d = null;
    try {
      const ctl = (typeof AbortSignal !== 'undefined' && AbortSignal.timeout) ? AbortSignal.timeout(teto(120000)) : undefined;
      const dep = (b.cm_pdf && rv.d.bucket === 'coleta-pdf') ? 'coleta-pdf' : 'coleta-midia';   // propertech-v182 (#387): o depósito que o banco disse — linha nova
      r = await fetch(c.url + '/storage/v1/object/' + dep + '/' + String(rv.d.path), { method: 'POST', signal: ctl,   // propertech-v182 — linha mudada
        headers: { 'apikey': c.anon, 'Authorization': 'Bearer ' + c.tok, 'Content-Type': mime, 'x-upsert': 'false' }, body: cmBlob(b64, mime) });
      const t = await r.text(); try { d = JSON.parse(t); } catch (e) {}
    } catch (e) { return { rede: true, erro: 'rede' }; }
    const dup = r.status === 409 || (d && (String(d.statusCode) === '409' || /duplicate|already exists/i.test(String(d.error || d.message || ''))));
    if (!r.ok && !dup) {
      if (r.status >= 500 || r.status === 0) return { rede: true, erro: 'bucket HTTP ' + r.status };
      return { fora: 'o bucket recusou (HTTP ' + r.status + ')' };
    }
  }
  const cf = await cmRpc(c, 'pc_coleta_midia_confirmar', { p: { uid: b.cm_uid, quem: 'sw', vis } }, teto(20000));
  if (cf.rede) return cf;
  if (!cf.ok) return { fora: 'confirmar: ' + cf.erro };
  if (cf.d.ok === true) return { ok: true };
  if (cf.d.motivo === 'nao_subiu' || cf.d.motivo === 'expirado') return { rede: true, erro: 'o servidor ainda não vê o arquivo' };
  return { fora: 'confirmar: ' + (cf.d.motivo || '?') };
}
async function drenarCm(c, t0, placar) {
  const db = await idbAbrir('proper_pcf_idb', 'photos');
  if (!db) return;
  try {
    const chaves = await rq(db.transaction('photos', 'readonly').objectStore('photos')
      .getAllKeys(IDBKeyRange.bound('dqi::', 'dqi::￿')));
    // propertech-v182 (#387): a foto vai na frente do PDF (arquivo grande não segura as fotos atrás dele) — linhas novas
    const _pdfK = {};
    for (const k of chaves) { try { const r0 = await rq(db.transaction('photos', 'readonly').objectStore('photos').get(k)); if (r0 && r0.body && r0.body.cm_pdf) _pdfK[k] = 1; } catch (e) {} }
    chaves.sort((a, b) => (_pdfK[a] ? 1 : 0) - (_pdfK[b] ? 1 : 0));
    let jan = null;
    try { const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true }); jan = cs.filter((x) => x.visibilityState === 'visible').length; } catch (e) {}
    for (const k of chaves) {
      // (auditoria 1, A8) o caminho novo usa no máximo 60% do orçamento: o dreno antigo (PDF, assinatura) sempre tem a vez dele
      if (Date.now() - t0 > ORCAMENTO_MS * 0.6) { placar.sobrou = true; break; }
      let st = db.transaction('photos', 'readwrite').objectStore('photos');
      const rec = await rq(st.get(k));
      if (!rec || !rec.body || !rec.body.cm_uid || rec.cm_fora) continue;
      if (rec.body.cm_sub && String(rec.body.cm_sub) !== String(c.sub || '')) {   // (auditoria 1, A4) foto de outra pessoa: caminho antigo
        rec.cm_fora = 'a foto é de outra pessoa (trocou o login)'; await rq(st.put(rec, k)); continue;
      }
      if (rec.lease_ate && rec.lease_ate > Date.now()) { placar.adiado = true; continue; }   // a página está enviando esta
      const b = rec.body;
      const tipo = String(b.tipo_visita || b.tipoVisita || rec.tipoVisita || '').toLowerCase();
      if (!b.os_id && !b.id_os && (!tipo || tipo.indexOf('insp') >= 0) && (b.clientName || b.cliente)) continue;   // a OS de inspeção é com a página (V78/A5)
      // propertech-v182 (#387) — linhas novas: a chave do PDF desligada no aparelho ⇒ o drenarPcf manda ao Apps Script; sem tempo para um arquivo grande ⇒ fica
      if (b.cm_pdf && c.pdf === false) { rec.cm_fora = 'chave do PDF desligada no aparelho'; await rq(st.put(rec, k)); continue; }
      if (b.cm_pdf && t0 + ORCAMENTO_MS * 0.6 - Date.now() < 45000) { placar.sobrou = true; continue; }
      rec.lease_por = 'sw'; rec.lease_ate = Date.now() + LEASE_MS;
      await rq(st.put(rec, k));
      const b64 = rec.blobKey ? await rq(db.transaction('photos', 'readonly').objectStore('photos').get(rec.blobKey)) : null;
      let res;
      if (!b64) res = { solta: true };
      else { try { res = await cmEnviarUm(c, b, b64, jan == null ? null : jan > 0, t0 + ORCAMENTO_MS * 0.6); } catch (e) { res = { rede: true, erro: String((e && e.message) || e) }; } }
      st = db.transaction('photos', 'readwrite').objectStore('photos');
      if (res.ok) {
        await rq(st.put({ ts: Date.now(), cm: true }, 'dqd::' + rec.qid));
        await rq(st.delete(k));
        if (rec.blobKey) await rq(st.delete(rec.blobKey));
        placar.n++; (placar.cm = placar.cm || []).push(rec.qid);   // (auditoria 2, B5) a página põe o ☁ só nestas
        continue;
      }
      const atual = await rq(st.get(k));
      if (atual) {
        delete atual.lease_por; delete atual.lease_ate;
        if (res.fora) atual.cm_fora = String(res.fora).slice(0, 160);
        if (res.erro) atual.sw_erro = String(res.erro).slice(0, 160);
        await rq(st.put(atual, k));
      }
      if (res.rede) { placar.falhaRede = true; break; }   // sem rede: para e deixa o navegador tentar de novo
    }
  } finally { try { db.close(); } catch (e) {} }
}

// ════════════════════════════════════════════════════════════════════════════
// PCF_V186 / propertech-v183 (29/12/2026) — O PEDIDO DO PDF DA COLETA TAMBÉM SAI COM O APP FECHADO. ProperCare-backlog#387 (parte 4).
// O ✅ Concluir guarda o pedido em `srel::<uid>` (bloco PFREL da página); depois que as fotos dele subiram, o SW o manda à Edge Function
// `coleta-pdf`, que monta o PDF e grava no depósito. O SW não monta PDF: recusa ⇒ `fora` no registro e a página monta quando abrir.
// Mesma trava ('proper-rel') e mesmo corpo da página (PFREL.pedido): as fotos vão só com a identidade.
// ════════════════════════════════════════════════════════════════════════════
async function drenarRel(c, t0, placar) {
  const db = await idbAbrir('proper_pcf_idb', 'photos');
  if (!db) return;
  const loja = (m) => db.transaction('photos', m).objectStore('photos');
  try {
    const ks = await rq(loja('readonly').getAllKeys(IDBKeyRange.bound('srel::', 'srel::￿')));
    if (!ks.length) return;
    const naFila = {}, antes = {};   // foto ainda no aparelho, ou um PDF anterior da mesma máquina ⇒ o pedido espera (na OS vale o último a chegar)
    const mesma = (b) => b.maquina_id && ['os_id', 'maquina_id', 'fileName', 'categoria'].map((x) => String(b[x] || '')).join('|');
    for (const k of await rq(loja('readonly').getAllKeys(IDBKeyRange.bound('dqi::', 'dqi::￿')))) {
      const d = await rq(loja('readonly').get(k)); if (d && d.body && d.body.cm_uid) { naFila[d.body.cm_uid] = 1; if (d.body.cm_pdf && mesma(d.body)) antes[mesma(d.body)] = d.body.cm_uid; }
    }
    let jan = null;
    try { const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true }); jan = cs.filter((x) => x.visibilityState === 'visible').length; } catch (e) {}
    for (const k of ks) {
      const resta = t0 + ORCAMENTO_MS - Date.now();
      if (resta < 45000) { placar.sobrou = true; break; }
      const reg = await rq(loja('readonly').get(k));
      if (!reg || reg.fora || reg.sub !== String(c.sub || '')) continue;                    // é com a página
      if (reg.lease && reg.lease > Date.now()) { placar.adiado = true; continue; }          // a página está mandando este
      const ant = mesma(reg.item) && antes[mesma(reg.item)];
      if (reg.uids.some((u) => naFila[u]) || (ant && ant !== reg.uid)) continue;   // a foto que ficou é com a página (ou o envio dela já pediu nova volta): repetir aqui seria um laço
      reg.lease = Date.now() + LEASE_MS + 20000;
      await rq(loja('readwrite').put(reg, k));
      const meta = { acao: 'salvarPdfDrive' };
      FX_CAMPOS_PDF.forEach((f) => { const v = reg.item[f]; if (v !== undefined && v !== null && v !== '') meta[f] = String(v).slice(0, 300); });
      const fotos = reg.dados.fotos.map((f, i) => Object.assign({}, f, { dataUrl: undefined, uid: reg.uids[i] }));
      let r = null, d = null;
      try {
        r = await fetch(c.url + '/functions/v1/coleta-pdf', { method: 'POST', signal: AbortSignal.timeout ? AbortSignal.timeout(resta - 5000) : undefined,
          headers: { 'apikey': c.anon, 'Authorization': 'Bearer ' + c.tok, 'Content-Type': 'application/json' },
          body: JSON.stringify({ uid: reg.uid, desenho: reg.desenho, agora: reg.ts, quem: 'sw', vis: jan > 0, meta, dados: Object.assign({}, reg.dados, { fotos }) }) });
        d = await r.json().catch(() => null);
      } catch (e) { r = null; }
      if (d && d.ok === true) { await rq(loja('readwrite').delete(k)); placar.n++; continue; }
      if (!(await rq(loja('readonly').get(k)))) continue;   // a página trocou este pedido por um mais novo
      delete reg.lease;
      if (self.navigator.onLine !== false) reg.tent = Math.min((reg.tent || 0) + 1, 7);   // a página decide a última
      if (r && r.status < 500 && !(d && d.passa)) reg.fora = String((d && d.motivo) || ('HTTP ' + r.status)).slice(0, 160);
      else { reg.sw_erro = r ? String((d && d.motivo) || ('HTTP ' + r.status)) : 'rede'; placar.falhaRede = true; }
      await rq(loja('readwrite').put(reg, k));
      if (!r && self.navigator.onLine === false) break;
    }
  } finally { try { db.close(); } catch (e) {} }
}

// ════════════════════════════════════════════════════════════════════════════
// PCF_V167 / propertech-v169 (03/12/2026) — A VISITA VAI PARA A CAIXA DO BANCO TAMBÉM COM O APP FECHADO. ProperCare-backlog#386 (P3 da #382).
// O drenarDados manda savePreventiva / saveVisit para a caixa coleta_envio (rpc pc_coleta_enviar, quem 'sw' e se havia tela visível — o
// comprovante do 2º plano fica no BANCO) em vez do Apps Script; o banco responde na hora e o GAS aplica. Feito ⇒ `sqd::` como sempre +
// a marca `cxg::<visit_id>` (a página lê e acompanha o desfecho). A peça e o cadastro da MESMA máquina (updateMachineParts, saveMachine)
// esperam a visita ter desfecho na caixa (pc_coleta_estado) — a ordem de sempre. Sem crachá válido (cfg::supa) ou com a caixa desligada
// (cfg::cx, gravado pela página) ⇒ o caminho antigo (Apps Script, mesmo visit_id: o GAS deduplica). Nenhum literal aqui.
// ════════════════════════════════════════════════════════════════════════════
const CX_ACOES = { savePreventiva: 1, saveVisit: 1 };
const CX_ESPERA = { updateMachineParts: 1, saveMachine: 1 };
async function cxCfgLer() {
  const db = await idbAbrir('proper_pcf_idb', 'photos');
  if (!db) return null;
  let c = null, x = null;
  try { const st = db.transaction('photos', 'readonly').objectStore('photos'); c = await rq(st.get('cfg::supa')); x = await rq(st.get('cfg::cx')); }
  catch (e) { c = null; }
  finally { try { db.close(); } catch (e) {} }
  if (!x || x.ligado !== true) return null;                       // a página desta versão ainda não abriu, ou a caixa está desligada
  if (!c || !c.url || !c.anon || !c.tok) return null;
  if (!((c.exp || 0) - Date.now() / 1000 > 120)) return null;    // crachá vencido: o SW não renova (é com a página) — caminho antigo
  return c;
}
async function cxMarcas(db) {
  const out = {};
  try {
    const st = db.transaction('photos', 'readonly').objectStore('photos');
    const ks = await rq(st.getAllKeys(IDBKeyRange.bound('cxg::', 'cxg::￿')));
    // a marca de mais de 6 h não segura mais (o mesmo teto da página)
    for (const k of ks) { const v = await rq(db.transaction('photos', 'readonly').objectStore('photos').get(k)); if (v && v.vid && v.g && Date.now() - (v.ts || 0) < 6 * 3600000) (out[v.g] = out[v.g] || []).push(v.vid); }
  } catch (e) {}
  return out;
}
// de quem é a visita (o sub do crachá): a página só acompanha as do crachá dela
function cxDono(tok) { try { return String(JSON.parse(atob(String(tok).split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).sub || ''); } catch (e) { return ''; } }
async function cxMarcar(db, vid, g, dono) {
  try { await rq(db.transaction('photos', 'readwrite').objectStore('photos').put({ vid, g, ts: Date.now(), quem: 'sw', dono: dono || undefined }, 'cxg::' + vid)); } catch (e) {}
}
// todas as visitas desta máquina na caixa já têm desfecho? (registrada, já existia, recusada, erro — ou não é desta pessoa) ⇒ libera
async function cxLiberou(db, c, vids) {
  const est = {};
  for (let i = 0; i < vids.length; i += 80) {   // de 80 em 80 (o teto da rpc); só apaga a marca da visita que a resposta trouxe
    const r = await cmRpc(c, 'pc_coleta_estado', { p: { vids: vids.slice(i, i + 80) } }, 15000);
    if (!r.ok) return false;
    ((r.d && r.d.itens) || []).forEach((it) => { est[it.visit_id] = it.estado; });
  }
  let livre = true;
  for (const v of vids) {
    if (est[v] === 'recebido' || est[v] === 'aplicando') { livre = false; continue; }
    try { await rq(db.transaction('photos', 'readwrite').objectStore('photos').delete('cxg::' + v)); } catch (e) {}
  }
  return livre;
}
// UMA visita para a caixa → { ok, d } · { rede } · { fora } (as duas últimas: o caminho antigo cuida)
async function cxEnviar(c, rec, vis) {
  const corpo = {};
  Object.keys(rec.body || {}).forEach((k) => { if (k !== 'key' && k !== 'action' && k !== 'google_credential') corpo[k] = rec.body[k]; });
  const r = await cmRpc(c, 'pc_coleta_enviar', { p: { acao: rec.action, corpo, fotos: [], quem: 'sw', vis } }, 20000);
  if (r.rede || !r.ok) return r;
  if (!r.d || r.d.ok !== true) return { fora: (r.d && r.d.motivo) || 'recusado' };
  return { ok: true, d: r.d };
}

// ════════════════════════════════════════════════════════════════════════════
// PCF_V188 / propertech-v185 (30/12/2026) — CONCLUIR E DECIDIR DIRETO NO BANCO TAMBÉM COM O APP FECHADO. ProperCare-backlog#1064.
// O par do bloco X1064 da página: no drenarDados, a conclusão (updateTarefaStatus "completo") e a decisão (resolverDecisao) da fila vão à rpc
// pc_tarefa_gravar (origem "campo") e saem da fila na hora; a mesma ação vai em seguida ao Apps Script com direto: true, que só copia na
// planilha e roda os efeitos (não foi? O acionador dele faz em até 5 min). Sem crachá válido (cfg::supa), chave desligada (cfg::td, gravada
// pela página), pedido de outra pessoa, banco fora ou ocupado ⇒ o caminho antigo, com o mesmo pedido. Recusa do banco = a recusa de sempre.
// "Sistema ocupado" não é recusa: o item fica na fila sem gastar as 3 vezes, e as outras OS seguem.
// Enquanto a cópia não é feita, a marca cfg::td_copia avisa a página: a conferência diária da leitura espera (vale 8 min).
// ════════════════════════════════════════════════════════════════════════════
const TD_OPS = { updateTarefaStatus: 'concluir', resolverDecisao: 'decidir' };
// propertech-v187 (#1063): assumir, liberar e abrir, por outra função do banco (pc_tarefa_posse). Só com a página nova já aberta uma vez e a chave
// dela ligada (cfg::td.posse). A segunda ida é a cópia do updateTarefaStatus sem status: o Apps Script leva à planilha o que o banco guardou, sem decidir
const TD_POSSE = { assumirTarefa: 'assumir', liberarTarefa: 'liberar', registrarAbertura: 'abrir' };
let tdPosse = false;
function tdEhPosse(rec) { return tdPosse && Object.prototype.hasOwnProperty.call(TD_POSSE, rec.action); }
const TD_CAMPOS = ['os_id', 'tarefa_id', 'usuario', 'status', 'observacao', 'respostas_json', 'hora_inicio_estimada', 'hora_fim_estimada', 'valor'];
async function tdCfgLer() {
  const db = await idbAbrir('proper_pcf_idb', 'photos');
  if (!db) return null;
  let c = null, x = null;
  try { const st = db.transaction('photos', 'readonly').objectStore('photos'); c = await rq(st.get('cfg::supa')); x = await rq(st.get('cfg::td')); }
  catch (e) { c = null; } finally { try { db.close(); } catch (e) {} }
  tdPosse = !!(x && x.ligado === true && x.posse === true);       // #1063
  if (!x || x.ligado !== true || !c || !c.url || !c.anon || !c.tok) return null;   // a página desta versão ainda não abriu, ou a chave está desligada
  return (c.exp || 0) - Date.now() / 1000 > 120 ? c : null;       // crachá vencido: o SW não renova — caminho antigo
}
function tdServe(rec) {
  const b = rec.body || {};
  if (tdEhPosse(rec)) return Object.keys(b).every((k) => k === 'os_id' || k === 'tarefa_id' || k === 'usuario' || (k === 'forcar' && rec.action === 'assumirTarefa'));   // #1063
  if (!Object.prototype.hasOwnProperty.call(TD_OPS, rec.action) || (rec.action === 'updateTarefaStatus' && b.status !== 'completo')) return false;
  return Object.keys(b).every((k) => TD_CAMPOS.indexOf(k) >= 0);   // campo a mais é outra gravação
}
function tdOcupado(rec, res) { return tdServe(rec) && /^Sistema ocupado/.test(String((res && res.d && res.d.error) || '')); }
// → { ok, d, http } (o banco respondeu) ou null (o caminho antigo cuida)
async function tdGravar(c, rec) {
  const p = { op: TD_OPS[rec.action] || TD_POSSE[rec.action], origem: 'campo' }, b = rec.body || {};
  if (b.forcar !== undefined) p.forcar = b.forcar;                // #1063
  TD_CAMPOS.forEach((k) => { if (k !== 'status' && b[k] !== undefined) p[k] = b[k]; });
  await tdMarca(Date.now() + 480000);
  const r = await cmRpc(c, tdEhPosse(rec) ? 'pc_tarefa_posse' : 'pc_tarefa_gravar', { p }, 15000);
  if (!r.ok || !r.d || !r.d.status) return null;
  if (r.d.status !== 'ok' && (!r.d.error || /^Sistema ocupado/.test(r.d.error))) return null;   // desligada, ou o banco atrasado (o Apps Script sabe destravar)
  return { ok: r.d.status === 'ok', d: r.d, http: 200 };
}
let tdAntes = 0;                                                  // a marca que havia: de outra OS cuja cópia não foi
async function tdMarca(ate) {
  const db = await idbAbrir('proper_pcf_idb', 'photos');
  if (!db) return;
  try { const st = db.transaction('photos', 'readwrite').objectStore('photos'); tdAntes = Number(await rq(st.get('cfg::td_copia'))) || 0; await rq(ate > Date.now() ? st.put(ate, 'cfg::td_copia') : st.delete('cfg::td_copia')); }
  catch (e) {} finally { try { db.close(); } catch (e) {} }
}
// feita = foi pelo caminho antigo, que já deixou a planilha em dia: volta a marca que havia
async function tdCopiar(cfg, rec, t0, feita) {
  if (feita) { await tdMarca(tdAntes); return; }
  if (Date.now() - t0 > ORCAMENTO_MS) return;                     // sem tempo: o acionador copia
  try {
    const b = rec.body || {}, posse = tdEhPosse(rec);             // #1063: das três, só a cópia
    const r = await postarGas(cfg.url, Object.assign({}, posse ? { os_id: b.os_id, tarefa_id: b.tarefa_id, usuario: b.usuario } : b, { action: posse ? 'updateTarefaStatus' : rec.action, key: cfg.key, direto: true }), 60000);
    if (r && r.ok) await tdMarca(0);
  } catch (e) {}
}

// ════════════════════════════════════════════════════════════════════════════
// PCF_V168 / propertech-v170 (05/12/2026) — A FILA DOS FORMULÁRIOS PELO CAMINHO NOVO TAMBÉM COM O APP FECHADO. ProperCare-backlog#388 (P5 da #382).
// Decisão R2 do Fernando (05/12): os três que esvaziam a fila `properSafe` (o formulário, o PCF e este SW) usam o caminho novo.
// No drenarForms (duas linhas inseridas, declaradas): os DADOS (saveFormulario) vão primeiro e para a caixa coleta_envio (rpc
// pc_coleta_enviar, quem 'sw' — o comprovante do 2º plano fica no BANCO); a FOTO (salvarFotoForm) e o PDF (salvarPdfDrive) sobem como
// arquivo para o bucket coleta-midia, com a MESMA identidade do FCX_V1 do formulário (sha-256 de foto_uid / pdf_uid). O formulário,
// quando abrir de novo, acompanha o desfecho da caixa. Sem crachá válido (cfg::supa), caixa desligada (cfg::cx) ou a chave do
// formulário desligada (cfg::fcx, gravado pelo PCF V168) — ou qualquer recusa — ⇒ o envio de SEMPRE, na mesma volta (o Apps Script
// deduplica pela mesma identidade). Nenhum literal aqui: endereço, chave anon e crachá vêm do que a página gravou.
// ════════════════════════════════════════════════════════════════════════════
const FX_TETO = { foto: 5242880, pdf: 20971520 };
const FX_CAMPOS_FOTO = ['os', 'cliente', 'secao', 'legenda', 'nomeArquivo', 'mimeType', 'categoria', 'entity_type', 'maquina_id', 'maquina_label',
                        'os_id', 'createdBy', 'foto_uid', 'client_ts'];
const FX_CAMPOS_PDF = ['os_id', 'os_numero', 'cliente', 'maquina_id', 'maquina_label', 'fileName', 'categoria', 'caption', 'createdBy', 'pdf_uid'];
const FX_RE_UID = /^[A-Za-z0-9_.:-]{6,160}$/;
async function fxCfg() {
  const c = await cxCfgLer();                                     // crachá válido + caixa ligada (PCF V167)
  if (!c) return null;
  const db = await idbAbrir('proper_pcf_idb', 'photos');
  if (!db) return null;
  let f = null;
  try { f = await rq(db.transaction('photos', 'readonly').objectStore('photos').get('cfg::fcx')); }
  catch (e) { f = null; }
  finally { try { db.close(); } catch (e) {} }
  return (f && f.ligado === true) ? c : null;                     // o PCF V168 ainda não abriu, ou a chave do formulário está desligada
}
function fxOrdem(pend) {   // os dados do formulário na frente (a ordem de criação entre os iguais)
  pend.sort((a, b) => ((b.kind === 'saveFormulario') - (a.kind === 'saveFormulario')) || ((a.createdAt || 0) - (b.createdAt || 0)));
}
function fxLeve(b, campos, acao) { const m = { acao }; campos.forEach((k) => { if (b[k] !== undefined && b[k] !== null && b[k] !== '') m[k] = String(b[k]).slice(0, 300); }); return m; }
function fxArquivo(job) {   // a MESMA régua do FCX_V1 e do PF168
  const b = job && job.body;
  if (!b || typeof b.base64 !== 'string' || !b.base64) return null;
  if (job.kind === 'salvarFotoForm') {
    const mime = String(b.mimeType || 'image/jpeg').toLowerCase();
    if (!/^image\/(jpeg|png|webp)$/.test(mime) || !FX_RE_UID.test(String(b.foto_uid || '')) || !/^foto_[a-z0-9_]{1,40}$/.test(String(b.categoria || ''))
        || !String(b.nomeArquivo || '').trim()) return null;
    return { tipo: 'foto', mime, ident: String(b.foto_uid), meta: fxLeve(b, FX_CAMPOS_FOTO, 'salvarFotoForm') };
  }
  if (job.kind === 'salvarPdfDrive') {
    if (!FX_RE_UID.test(String(b.pdf_uid || '')) || !/^pdf_[a-z0-9_]{1,40}$/.test(String(b.categoria || '')) || !String(b.os_id || '').trim()
        || !/\.pdf$/i.test(String(b.fileName || ''))) return null;
    return { tipo: 'pdf', mime: 'application/pdf', ident: String(b.pdf_uid), meta: fxLeve(b, FX_CAMPOS_PDF, 'salvarPdfDrive') };
  }
  return null;
}
async function fxUid(tipo, ident) {
  try {
    const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('fcx|' + tipo + '|' + ident));
    return 'cm' + Array.from(new Uint8Array(h)).map((x) => ('0' + x.toString(16)).slice(-2)).join('').slice(0, 32);
  } catch (e) { return null; }
}
async function fxSubirArquivo(c, job) {   // → { ok } · { fora }
  const a = fxArquivo(job);
  if (!a) return { fora: 'corpo fora da régua' };
  const b64 = job.body.base64, pad = b64.slice(-2) === '==' ? 2 : (b64.slice(-1) === '=' ? 1 : 0), n = Math.floor(b64.length * 3 / 4) - pad;
  if (n <= 0 || n > FX_TETO[a.tipo]) return { fora: 'tamanho ' + n };
  const uid = await fxUid(a.tipo, a.ident);
  if (!uid) return { fora: 'sem crypto.subtle' };
  const rv = await cmRpc(c, 'pc_coleta_midia_reservar', { p: { uid, mime: a.mime, bytes: n, meta: a.meta } }, 20000);
  if (!rv.ok) return { fora: 'reserva: ' + (rv.erro || '?') };
  if (rv.d.ok !== true) return { fora: 'reserva: ' + (rv.d.motivo || '?') };
  if (!rv.d.ja) {
    let r, d = null;
    try {
      const ctl = (typeof AbortSignal !== 'undefined' && AbortSignal.timeout) ? AbortSignal.timeout(120000) : undefined;
      const bk = /^coleta-(midia|pdf)$/.test(String(rv.d.bucket || '')) ? rv.d.bucket : 'coleta-midia';   // o PDF: coleta-pdf (o banco diz)
      r = await fetch(c.url + '/storage/v1/object/' + bk + '/' + String(rv.d.path), { method: 'POST', signal: ctl,
        headers: { 'apikey': c.anon, 'Authorization': 'Bearer ' + c.tok, 'Content-Type': a.mime, 'x-upsert': 'false' }, body: cmBlob(b64, a.mime) });
      const t = await r.text(); try { d = JSON.parse(t); } catch (e) {}
    } catch (e) { return { fora: 'rede' }; }
    const dup = r.status === 409 || (d && (String(d.statusCode) === '409' || /duplicate|already exists/i.test(String(d.error || d.message || ''))));
    if (!r.ok && !dup) return { fora: 'o bucket recusou (HTTP ' + r.status + ')' };
  }
  const cf = await cmRpc(c, 'pc_coleta_midia_confirmar', { p: { uid, quem: 'sw', vis: null } }, 20000);
  if (!cf.ok) return { fora: 'confirmar: ' + (cf.erro || '?') };
  return cf.d.ok === true ? { ok: true } : { fora: 'confirmar: ' + (cf.d.motivo || '?') };
}
async function fxDados(c, db, job) {   // → { ok, caixa } · { fora }
  const corpo = {};
  Object.keys(job.body || {}).forEach((k) => { if (k !== 'key' && k !== 'action' && k !== 'google_credential') corpo[k] = job.body[k]; });
  try { corpo.fotos_json = await fotosJson(db, job); } catch (e) {}
  if (!/^[A-Za-z0-9_.-]{6,150}$/.test(String(corpo.form_uid || '')) || !String(corpo.os_id || '').trim() || !String(corpo.tipo_formulario || '').trim()) return { fora: 'corpo' };
  let t = ''; try { t = JSON.stringify(corpo); } catch (e) { return { fora: 'corpo' }; }
  if (t.length > 900000 || /data:[a-z]+\/[a-z0-9.+-]+;base64/i.test(t)) return { fora: 'corpo grande ou com arquivo' };
  const r = await cmRpc(c, 'pc_coleta_enviar', { p: { acao: 'saveFormulario', corpo, fotos: [], quem: 'sw', vis: null } }, 20000);
  if (!r.ok) return { fora: 'caixa: ' + (r.erro || '?') };
  if (!r.d || r.d.ok !== true) return { fora: 'caixa: ' + ((r.d && r.d.motivo) || '?') };
  return { ok: true, caixa: { estado: String(r.d.estado || 'recebido'), recebido_em: r.d.recebido_em || null, aplicado_em: r.d.aplicado_em || null,
                              motivo: r.d.motivo || null, visit_id: String(r.d.visit_id || ('form:' + corpo.form_uid)), ja: !!r.d.ja,
                              sub: String(c.sub || cxDono(c.tok) || ''), em: Date.now() } };
}
// o envio deste job pelo caminho novo: 'feito' (o job foi fechado aqui) · null (o envio de sempre, na mesma volta)
async function fxTentar(c, db, cur) {
  try {
    if (!cur || !/^(saveFormulario|salvarFotoForm|salvarPdfDrive)$/.test(cur.kind || '')) return null;
    const r = cur.kind === 'saveFormulario' ? await fxDados(c, db, cur) : await fxSubirArquivo(c, cur);
    if (!r.ok) return null;
    const stores = db.objectStoreNames.contains('photos') ? ['outbox', 'photos'] : ['outbox'];
    const tx = db.transaction(stores, 'readwrite');
    const st = tx.objectStore('outbox');
    const now = await rq(st.get(cur.jobId));
    if (!now) return 'feito';
    delete now.lease_ate; delete now.lease_por;
    now.tries = (now.tries || 0) + 1; now.updatedAt = Date.now();
    now.status = 'done'; now.lastError = ''; now.nextRetryAt = 0; now.enviado_por = 'sw';
    if (now.kind === 'saveFormulario') now.result = { status: 'ok', ok: true, caixa: r.caixa };
    else {
      now.result = { status: 'ok', ok: true, url: '', nuvem: true }; now.body = null;
      if (now.kind === 'salvarFotoForm' && now.photoId != null && stores.length > 1) {
        try { const sp = tx.objectStore('photos'); const p = await rq(sp.get(now.photoId)); if (p) { p.uploadStatus = 'ok'; p.uploadUrl = p.uploadUrl || ''; await rq(sp.put(p)); } } catch (e) {}
      }
    }
    await rq(st.put(now));
    return 'feito';
  } catch (e) { return null; }
}

async function drenarTudo() {
  const t0 = Date.now();
  const placar = { n: 0, falhaRede: false, sobrou: false, adiado: false };
  const dbc = await idbAbrir('proper_pcf_idb', 'photos');
  if (!dbc) return placar;
  let cfg = null;
  try { cfg = await rq(dbc.transaction('photos', 'readonly').objectStore('photos').get('cfg::gas')); }
  finally { try { dbc.close(); } catch (e) {} }
  if (!cfg || !cfg.url || !cfg.key) return placar;     // a página ainda não abriu nesta versão
  const sq = await comLock('proper-sq', () => drenarDados(cfg, t0, placar));   // PCF_V121: visita/peças/preventiva primeiro
  if (sq && sq.pulou) placar.adiado = true;
  const a = await comLock('proper-forms-outbox', (tl) => drenarForms(cfg, t0, placar, tl));
  if (a && a.pulou) placar.adiado = true;
  // PCF_V166: as fotos do caminho novo sobem para o bucket ANTES do dreno antigo (que deixa essas em paz enquanto o SW tiver crachá)
  const cs = await cmCfgLer();
  _cmPodeSw = !!cs;
  if (cs) {
    try {   // (auditoria 1, A8) erro no caminho novo nunca impede o dreno antigo
      const c = await comLock('proper-cm', () => drenarCm(cs, t0, placar));
      if (c && c.pulou) placar.adiado = true;
    } catch (e) { placar.falhaRede = true; }
  }
  const b = await comLock('proper-dq', () => drenarPcf(cfg, t0, placar));
  if (b && b.pulou) placar.adiado = true;
  if (cs) {   // propertech-v183 (#387): por último, o pedido do PDF (as fotos dele já subiram) — linhas novas
    try { const rl = await comLock('proper-rel', () => drenarRel(cs, t0, placar)); if (rl && rl.pulou) placar.adiado = true; }
    catch (e) { placar.falhaRede = true; }
  }
  if (placar.n) {
    try {
      const cs = await self.clients.matchAll({ includeUncontrolled: true, type: 'window' });
      const semEsp = _v117SemEspelho;
      if (cs.some((c) => /\/ProperTech\//.test(c.url || ''))) _v117SemEspelho = false;   // só o PCF age no aviso
      cs.forEach((c) => { try { c.postMessage({ tipo: 'proper-outbox-enviado', n: placar.n, semEspelho: semEsp, cm: placar.cm || [], cx: placar.cx || [] }); } catch (e) {} });
    } catch (e) {}
  }
  return placar;
}

self.addEventListener('sync', (event) => {
  if (event.tag !== SYNC_TAG) return;
  event.waitUntil((async () => {
    const p = await drenarTudo();
    if (p.sobrou) { try { await self.registration.sync.register(SYNC_TAG); } catch (e) {} }
    if (p.falhaRede) throw new Error('rede caiu no meio — o navegador tenta de novo');
    // (auditoria) a página estava enviando (trava ou lease): este sync NÃO pode ser
    // dado como cumprido — falhar faz o navegador tentar de novo mais tarde, e aí,
    // se a aba morreu no meio, o SW termina o serviço.
    if (p.adiado) throw new Error('outro contexto estava enviando — o navegador tenta de novo');
  })());
});


// ════════════════════════════════════════════════════════════════════════════
// PCF_V165 / propertech-v167 (02/12/2026) — ENVREG_V1 NO SERVICE WORKER. ProperCare-backlog#384 (P1 da #382).
// SÓ MEDE: cada POST que o service worker faz ao Apps Script (postarGas) vira uma linha na base do aparelho
// `pc_envio_reg` (a mesma do bloco ENVREG_V1 da página, que a sobe ao banco com o crachá): ação, tamanho, tempo,
// resultado, quantas janelas do app estavam VISÍVEIS na hora e quando o app foi para o 2º plano. Linha do SW com
// 0 janelas visíveis e resultado ok = o comprovante de que "pode fechar o app" funciona. Cada acordada do evento
// sync também vira uma linha (resultado 'sync'), mesmo sem nada para enviar.
// O envio é o MESMO: o embrulho chama o postarGas de antes com os mesmos argumentos e devolve o que ele devolveu
// (ou lança o mesmo erro). Chave de volta: localStorage.pc_envreg = 'off' na página (chega aqui pelo registro "cfg").
// ════════════════════════════════════════════════════════════════════════════
const ER_DB = 'pc_envio_reg';
const ER_VERSAO = CACHE;
function erAbrir() {
  return new Promise((res) => {
    try {
      const r = indexedDB.open(ER_DB, 1);
      r.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains('linhas')) db.createObjectStore('linhas', { keyPath: 'uid' }).createIndex('ts', 'ts');
        if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta');
      };
      r.onsuccess = (e) => res(e.target.result);
      r.onerror = () => res(null);
      r.onblocked = () => res(null);
    } catch (e) { res(null); }
  });
}
function erUid() {
  let s = '';
  try { const a = new Uint8Array(8); crypto.getRandomValues(a); for (let i = 0; i < a.length; i++) s += (a[i] % 36).toString(36); }
  catch (e) { s = Math.random().toString(36).slice(2, 10); }
  return 'w' + Date.now().toString(36) + s;
}
async function erJanelas() {
  try {
    const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    return cs.filter((c) => c.visibilityState === 'visible').length;
  } catch (e) { return null; }
}
function erRede() { try { const c = self.navigator && self.navigator.connection; return c ? (String(c.effectiveType || c.type || '').slice(0, 20) || null) : null; } catch (e) { return null; } }
const ER_MAXL = 3000;   // teto no aparelho (o mesmo da página): passou, saem as mais velhas
async function erAnotar(l) {
  try {
    const db = await erAbrir();
    if (!db) return;
    try {
      const cfg = await rq(db.transaction('meta', 'readonly').objectStore('meta').get('cfg'));
      if (cfg && cfg.off) return;
      const vis = await rq(db.transaction('meta', 'readonly').objectStore('meta').get('vis'));
      if (vis && vis.oculto_em) l.oculto_em = vis.oculto_em;
      await rq(db.transaction('linhas', 'readwrite').objectStore('linhas').put(l));
      const n = await rq(db.transaction('linhas', 'readonly').objectStore('linhas').count());
      if (n > ER_MAXL) {
        let sobra = n - ER_MAXL + 200;
        await new Promise((res) => {
          const t = db.transaction('linhas', 'readwrite'), cur = t.objectStore('linhas').index('ts').openCursor();
          cur.onsuccess = () => { const c = cur.result; if (c && sobra-- > 0) { c.delete(); c.continue(); } };
          t.oncomplete = t.onerror = t.onabort = () => res();
        });
      }
    } finally { try { db.close(); } catch (e) {} }
  } catch (e) {}
}
// o motivo do erro vai sem números longos (nº de OS, CNPJ, valores que o servidor pôs na mensagem)
function erMotivo(x) { try { return String(x == null ? '' : x).replace(/\d{5,}/g, '#').slice(0, 200) || null; } catch (e) { return null; } }
// tamanho do corpo SEM serializar de novo o base64 da foto/PDF (o postarGas já serializa uma vez): soma os textos do 1º nível
function erTamanho(c) {
  try {
    let n = 2;
    for (const k of Object.keys(c || {})) {
      const v = c[k];
      n += k.length + 4;
      if (typeof v === 'string') n += v.length;
      else if (v && typeof v === 'object') { try { n += JSON.stringify(v).length; } catch (e) {} }
      else n += String(v).length;
    }
    return n;
  } catch (e) { return null; }
}
// a anotação nunca segura o envio: no máximo ER_TETO_MS depois da resposta (IndexedDB lento ou pendurado não trava o dreno)
const ER_TETO_MS = 500;
function erComTeto(p) { return Promise.race([Promise.resolve(p).catch(() => {}), new Promise((r) => setTimeout(r, ER_TETO_MS))]); }
async function erRegistrar(t0, pJan, info, extra) {
  const jan = await pJan;
  const j1 = await erJanelas();
  await erAnotar(erLinha(t0, jan, Object.assign({}, info, extra, { vis1: j1 == null ? null : j1 > 0 })));
}
function erLinha(t0, janelas, extra) {
  const on = self.navigator ? self.navigator.onLine : undefined;
  return Object.assign({ uid: erUid(), quem: 'sw', app: 'SW', versao: ER_VERSAO, acao: null, ref: null, bytes: null, ts: t0, ms: Date.now() - t0,
    res: 'outro', http: null, erro: null, vis0: janelas == null ? null : janelas > 0, vis1: null, janelas: janelas, oculto_em: null,
    online: on === false ? false : (on === true ? true : null), rede: erRede() }, extra || {});
}
const _erPostarGasAntes = postarGas;
// ⚠ SOBRESCREVE postarGas
postarGas = async function (url, corpo, tetoMs) {
  const t0 = Date.now();
  let pJan = Promise.resolve(null), info = { acao: null, ref: null, bytes: null };
  try {
    pJan = erJanelas().catch(() => null);   // a foto das janelas no começo, sem esperar por ela
    const c = corpo || {};
    info = { acao: c.action ? String(c.action).slice(0, 50) + (c.direto === true ? ':copia' : '') : null,   // propertech-v185 (#1064): a cópia conta com nome próprio — linha mudada
             ref: String(c.visit_id || c.visitId || c.form_uid || c.os_id || c.osId || '').slice(0, 80) || null,
             bytes: erTamanho(c) };
  } catch (e) {}
  let res;
  try { res = await _erPostarGasAntes(url, corpo, tetoMs); }
  catch (e) {
    try {
      const nome = (e && e.name) || '';
      await erComTeto(erRegistrar(t0, pJan, info, { ms: Date.now() - t0, res: (nome === 'AbortError' || nome === 'TimeoutError') ? 'tempo' : 'rede',
        erro: erMotivo((e && (e.message || e.name)) || e) }));
    } catch (x) {}
    throw e;
  }
  try {
    const d = res && res.d;
    const cl = res && res.ok ? 'ok' : (d ? (res.http && res.http !== 200 ? 'http' : 'recusa') : (res && res.http && res.http !== 200 ? 'http' : 'outro'));
    await erComTeto(erRegistrar(t0, pJan, info, { ms: Date.now() - t0, res: cl, http: res ? res.http : null,
      erro: cl === 'ok' ? null : erMotivo((d && (d.error || d.message || d.status)) || ('resposta ' + (res ? res.http : '?'))) }));
  } catch (e) {}
  return res;
};
self.addEventListener('sync', (event) => {
  if (event.tag !== SYNC_TAG) return;
  event.waitUntil((async () => {
    try { const t0 = Date.now(); const jan = await erJanelas(); await erAnotar(erLinha(t0, jan, { acao: '(sync)', res: 'sync', ms: 0 })); } catch (e) {}
  })());
});
