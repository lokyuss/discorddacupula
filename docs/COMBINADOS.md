# COMBINADOS — diário do projeto

Os dois desenvolvedores usam cada um o próprio Claude, e os Claudes não conversam entre
si. Este arquivo é a "conversa" entre eles: cada sessão de trabalho deixa uma entrada
aqui, para que a próxima pessoa, e o Claude dela, saiba o que aconteceu e continue de
onde parou. As regras permanentes ficam no `PLANO.md` e no `CLAUDE.md`. Aqui fica o
dia a dia.

## Como escrever uma entrada

- Adicione entradas novas **no topo** da seção "Entradas" (a mais recente primeiro).
- Não apague nem reescreva entradas antigas. Se algo mudou, registre numa entrada nova.
- Use este formato:

```
### AAAA-MM-DD — <quem> (com o Claude)
**Feito:** o que foi feito nesta sessão (com o número do PR, se houver).
**Decidido:** decisões tomadas (as definitivas vão também para o PLANO.md).
**Para o outro:** o que o outro precisa saber ou fazer (ex.: tabelas que precisam de política).
**Próximos passos:** o que ficou pendente e com quem.
```

## Funções combinadas de `src/renderer/lib/`

A interface chama só estas funções (veja a seção 3 do `PLANO.md`). Mudou o nome ou os
parâmetros? Atualize aqui.

| Arquivo | Função | O que faz | Etapa |
|---|---|---|---|
| `lib/auth.ts` | `cadastrar(email, senha, nome)` | Cria a conta e o perfil | 2 |
| `lib/auth.ts` | `entrar(email, senha)` | Faz login | 2 |
| `lib/auth.ts` | `sair()` | Faz logout | 2 |
| `lib/auth.ts` | `usuarioAtual()` | Usuário logado agora, ou `null` | 2 |
| `lib/auth.ts` | `aoMudarSessao(callback)` | Avisa quando a pessoa entra ou sai; devolve função para parar de ouvir | 2 |
| `lib/perfis.ts` | `buscarPerfil(id)` | Nome e avatar de um usuário | 2 |
| `lib/perfis.ts` | `atualizarMeuPerfil({ nome, avatarUrl })` | Muda nome e/ou avatar do usuário logado | 2 |
| `lib/servidores.ts` | `criarServidor(nome)` | Cria servidor; quem cria vira dono; já vem com canais "geral" (texto) e "Geral" (voz) | 3 |
| `lib/servidores.ts` | `entrarPorConvite(codigo)` | Entra pelo código de 8 caracteres | 3 |
| `lib/servidores.ts` | `listarMeusServidores()` | Servidores em que o usuário está | 3 |
| `lib/servidores.ts` | `buscarCodigoConvite(servidorId)` | Código atual, para mostrar/copiar | 3 |
| `lib/servidores.ts` | `trocarCodigoConvite(servidorId)` | Gera código novo (só o dono) | 3 |
| `lib/servidores.ts` | `sairDoServidor(servidorId)` | Sai do servidor | 3 |
| `lib/canais.ts` | `listarCanais(servidorId)` | Canais de texto e voz, em ordem (filtre por `tipo`) | 3 |
| `lib/canais.ts` | `criarCanal(servidorId, nome, tipo)` | Cria canal `'texto'` ou `'voz'` | 3 |
| `lib/mensagens.ts` | `listarMensagens(canalId, { antesDe?, limite? })` | Histórico (50 por vez), da mais antiga para a mais nova; `antesDe` = `criadoEm` da mais antiga na tela, para carregar mais | 4 |
| `lib/mensagens.ts` | `enviarMensagem(canalId, texto)` | Envia (até 2000 caracteres) e devolve a mensagem | 4 |
| `lib/mensagens.ts` | `ouvirMensagens(canalId, aoChegar)` | Mensagens novas ao vivo; devolve função para parar de ouvir | 4 |
| `lib/voz.ts` | `entrarNaVoz(canalId)` | Entra no canal de voz (microfone começa desligado) e devolve a `chamada` | 5 |
| `lib/voz.ts` | `chamada.aoMudar(callback)` | Lista de participantes (`id`, `nome`, `falando`, `microfoneLigado`, `compartilhandoTela`, `euMesmo`) sempre que algo muda; devolve função para parar | 5 |
| `lib/voz.ts` | `chamada.ligarMicrofone(ligado)` | Liga/desliga o microfone | 5 |
| `lib/voz.ts` | `listarFontesDeTela()` | Telas e janelas para escolher (`id`, `nome`, `tipo`, `miniatura`) | 5 |
| `lib/voz.ts` | `escolherFonteDeTela(id)` | Diz qual compartilhar; chamar logo antes de `compartilharTela(true)` (vale 1 minuto) | 5 |
| `lib/voz.ts` | `chamada.compartilharTela(ligado, modo?)` | Liga/desliga a tela com o som do PC; `modo` `'movimento'` (jogos, padrão) ou `'detalhe'` (textos) | 5 |
| `lib/voz.ts` | `chamada.mostrarTela(participanteId, video)` | Mostra a tela de alguém num `<video>`; devolve função para parar | 5 |
| `lib/voz.ts` | `chamada.aoDesconectar(callback)` / `chamada.sair()` | Avisa quando a chamada cai / sai da chamada | 5 |
| `lib/voz.ts` | `pegarAcessoDaSala(canalId)` | (uso interno) passe `{ url, token }` do LiveKit | 5 |
| `lib/membros.ts` | `listarMembros(servidorId)` | Membros com `id`, `nome`, `avatarUrl`, `papel` (dono primeiro) | 6 |
| `lib/presenca.ts` | `ficarOnline(status?)` | Chamar após o login; devolve `presenca` | 6 |
| `lib/presenca.ts` | `presenca.aoMudar(callback)` | `Map` id → `'online'`/`'ausente'` (quem não está no Map está offline); devolve função para parar | 6 |
| `lib/presenca.ts` | `presenca.mudarStatus(status)` / `presenca.sair()` | Muda para ausente/online / chamar no logout | 6 |
| `lib/amigos.ts` | `listarAmigos()` | `{ amigos, pedidosRecebidos, pedidosEnviados }`, cada um com `id` e `pessoa` | 6 |
| `lib/amigos.ts` | `pedirAmizade(usuarioId)` | Pede (só quem está num servidor com você); se a pessoa já tinha pedido, vira amizade | 6 |
| `lib/amigos.ts` | `aceitarAmizade(amizadeId)` / `removerAmizade(amizadeId)` | Aceita / recusa, cancela ou desfaz | 6 |
| `lib/amigos.ts` | `ouvirAmizades(aoMudar)` | Avisa mudanças (para recarregar a lista) | 6 |
| `lib/conversas.ts` | `abrirConversa(usuarioId)` / `listarConversas()` | DM com amigos ou com quem está num servidor com você; `conversa.com` é a outra pessoa | 6 |
| `lib/conversas.ts` | `listarMensagensDiretas`, `enviarMensagemDireta`, `ouvirMensagensDiretas` | Iguais às do chat de canal, com o id da conversa no lugar do canal | 6 |

## Pendências abertas

Lista curta do que está esperando alguém. Quem resolver, risca (~~assim~~) e anota a data.

**lokyuss**
- [x] ~~Revisar e fazer o merge dos PRs do back-end #5, #6 e #8~~ (feito).
- [x] ~~Refazer o esqueleto (Etapa 1) e instalar `@supabase/supabase-js`~~ (PR #7).
- [x] ~~Políticas de RLS de `perfis`, `servidores`, `membros`, `canais` e `mensagens`~~ (2026-12-03, PR #9).
- [x] ~~Revisar as funções `security definer` e a Edge Function `livekit-token`~~ (2026-12-03; resultado nas entradas do lokyuss abaixo).
- [ ] Testar as políticas no Supabase (depende do convite do stydavyd).
- [ ] Configurar o Supabase Auth (confirmação de e-mail, regras de senha).
- [x] ~~Rodar `npm install` e commitar o `package-lock.json` atualizado~~ (2026-12-03, PR da branch `seguranca-navegacao-electron`).
- [ ] Revisar a segurança da captura de tela (`src/main/compartilharTela.ts` e `src/preload/`) e a mudança na CSP.
- [ ] Tela da chamada de voz (Etapa 5), usando as funções de `lib/voz.ts`.
- [ ] Políticas da Etapa 6: `amizades`, `conversas` e `mensagens_diretas` (sugestões na entrada da Etapa 6) e decidir sobre o canal de presença.

**stydavyd**
- [x] ~~Revisar o PR #7 (esqueleto)~~ (merge feito).
- [x] ~~Liberar o LiveKit na CSP do `index.html`~~ (PR da Etapa 5 parte 2; aviso ao lokyuss abaixo).
- [ ] Convidar o lokyuss para o projeto no Supabase (papel Developer).
- [x] ~~Criar o projeto no LiveKit Cloud (Etapa 5)~~ (feito 20:36).
- [x] ~~Colocar os segredos do LiveKit no Supabase e publicar a função `livekit-token`~~ (2026-12-03). Ainda não testada de verdade: o teste (membro recebe o passe, quem não é membro 403, deslogado 401) entra junto com a parte 2 da Etapa 5.
- [x] ~~Aplicar a migration `20261203235500_pode_entrar_na_voz`~~ (2026-12-03).
- [x] ~~Aplicar no Supabase as políticas do PR #9~~ (2026-12-03).
- [x] ~~Corrigir o `gerar_codigo_convite` (7º caractere)~~ (PR #10, aplicado no Supabase em 2026-12-03).
- [x] ~~Limitar `canPublishSources` e desligar `canPublishData` no passe do LiveKit~~ (PR da Etapa 5 parte 2; precisa publicar a função de novo).
- [ ] (Mais para frente) tirar da sala de voz quem sai do servidor.
- [x] ~~Aplicar a migration `20261204002000_social_amigos_e_conversas` no Supabase~~ (2026-12-03).
- [x] ~~Publicar de novo a função `livekit-token` no Supabase~~ (2026-12-03, versão da Etapa 5 parte 2).

**Já aplicado no Supabase:** todas as migrations até `20261204002000_social_amigos_e_conversas` (perfis, servidores e canais, mensagens, pode_entrar_na_voz, as 3 de políticas, a correção do convite e a social da Etapa 6).

## Entradas

### 2026-12-03 — lokyuss (com o Claude) — Etapa 3 (interface)
**Feito:** telas de servidores e canais na branch `etapa3-telas-de-servidores` (PR para o stydavyd revisar). Testado de ponta a ponta com duas contas no Supabase real. **Etapa 3 marcada no `PLANO.md`.**
- Barra com os servidores reais; tela de boas-vindas para quem não está em nenhum; botão "+" com "Criar servidor" e "Entrar com convite".
- Canais reais separados em texto e voz; "+" de criar canal **só para o dono** (igual à política "dono cria canais").
- Código de convite com botão "Copiar", embaixo do nome do servidor.
- Canal selecionado fica destacado; o centro mostra "Em breve" (o chat é a Etapa 4).
- Lista de membros real com `listarMembros` (já existia em `lib/membros.ts`), com ♛ para o dono; ainda sem status online (Etapa 6).
- `features/layout/dadosDeExemplo.ts` apagado; componente novo `components/Janela.tsx` (janela reutilizável).
- Nada em `lib/` foi alterado.

**Para o outro:** revisar o PR. Ainda não uso `trocarCodigoConvite` nem `sairDoServidor` (fica para depois).
**Próximos passos:** lokyuss: interface da Etapa 4 (chat); políticas da Etapa 6 e canal de presença privado.

### 2026-12-03 — lokyuss (com o Claude) — Revisão dos PRs #13 e #17 + correção no Electron
**Feito:** revisão de segurança dos PRs **#13** (voz e tela) e **#17** (Etapa 6), que entraram no `main` sem revisão. Achei um problema importante no #13 e corrigi na branch `seguranca-navegacao-electron`, com PR para o stydavyd revisar:
- **Problema:** a janela do app podia trocar para um site de fora (ex.: um link clicado no chat). Esse site carregaria com acesso a `window.cupula` e poderia pegar miniaturas (fotos) das telas do usuário.
- **Correção:** `src/main/enderecoDoApp.ts` (novo) diz se um endereço é do próprio app. `src/main/index.ts` bloqueia trocar de página (`will-navigate`, `will-redirect`) e `<webview>`; links `https://` abrem no navegador. `src/main/compartilharTela.ts`: `pedidoDoApp` e o pedido de captura agora também conferem se vieram do endereço do app.
- `npm install` feito e `package-lock.json` atualizado (com `livekit-client`).

**Para o outro:**
- **Mexi em `src/main/` (arquivos seus)**, só para essa correção. Por favor, revise o PR.
- **Por favor, não faça merge sem a revisão do outro** (PLANO.md, seção 6). Os PRs #13, #15, #16 e #17 entraram sem aprovação.
- #17 está OK: tabelas com RLS ligado e sem políticas; as 6 funções `security definer` com `search_path` fixo e bloqueadas para `anon`.
- **Problema no #17, a corrigir juntos:** o canal `presenca:geral` é público. Qualquer um com a chave anon vê quem está online, e dá para se anunciar com o id de outra pessoa. Correção: Realtime Authorization (canal privado). A política fica comigo; em `lib/presenca.ts` entra `private: true`, combinado com você.
- Sugestão: `backgroundColor` da janela (`src/main/index.ts`) ainda é `#0f1115`; na paleta nova seria `#0b0b0c`.

**Próximos passos:**
- lokyuss: políticas de `amizades`, `conversas`, `mensagens_diretas` e do canal de presença privado.
- stydavyd: revisar o PR desta correção.

### 2026-12-03 — lokyuss (com o Claude) — Nova paleta: Meia-Noite
**Feito:** troca da paleta **Noite Âmbar** pela **Meia-Noite** (fundos pretos, destaque azul), na branch `troca-de-cores`. Essa branch foi feita **em cima do PR #15**, para mudar também as cores das telas de conta.
- As cores mudaram só em `src/renderer/styles/global.css`. As cores fixas dos componentes (vermelho dos erros, preto atrás das janelas) foram para o tema.
- Cores novas no tema: `texto-no-destaque` (texto em cima de botão), `destaque-texto` (azul claro para links, autores e avisos), `erro` e `sombra`.
- Contraste conferido: todo texto passa de 4,5:1 (texto 15:1, links 7:1, erro 6:1, branco no botão 5,9:1).
- Seção 7 do `PLANO.md` atualizada.

**Decidido:**
- Componentes **não** usam cor fixa (`red-300`, `#...`). Toda cor nova entra no `@theme` do `global.css`.
- Para **texto** em destaque, use `text-destaque-texto`, e não `text-destaque`: o azul escuro é ilegível como texto no fundo preto.
- Texto em cima de `bg-destaque` usa `text-texto-no-destaque`.

**Para o outro:** fazer o merge do #15 **antes** do PR das cores. Se a tela da chamada usar cores, siga as regras acima.
**Próximos passos:** lokyuss: interface da Etapa 3 e tela da chamada.

### 2026-12-03 — stydavyd (com o Claude) — Etapa 6 (back-end)
**Feito:** back-end da Etapa 6, adiantado enquanto a interface faz as Etapas 2 a 5. Migration `20261204002000_social_amigos_e_conversas.sql` e `lib/membros.ts`, `lib/presenca.ts`, `lib/amigos.ts`, `lib/conversas.ts` (tabela acima). Testado num PostgreSQL local, junto com as políticas já existentes.
**Decidido:**
- **Lista de membros:** `membros` ganhou ligação com `perfis`, para vir com nome e avatar.
- **Online/ausente:** usa o Presence do Supabase Realtime, sem tabela. Quem não aparece está offline.
- **Amizade:** só com quem está num servidor com você. Um registro por par de pessoas; se os dois pedirem, vira amizade.
- **Mensagem direta:** com amigos ou com quem está num servidor com você. Tabelas `conversas` (um par = uma conversa) e `mensagens_diretas`, com tempo real.

**Para o outro (segurança):** `amizades`, `conversas` e `mensagens_diretas` estão com RLS ligado e sem políticas. Sugestão:
- `amizades`: os dois lados **leem** (`auth.uid() in (de_id, para_id)`); os dois lados **apagam** (recusar, cancelar ou desfazer); ninguém insere nem altera pelo app (só via `pedir_amizade` e `aceitar_amizade`).
- `conversas`: participante **lê** (`auth.uid() in (usuario_a, usuario_b)`); ninguém insere, altera nem apaga pelo app (só via `abrir_conversa`).
- `mensagens_diretas`: participante **lê** (`public.eh_participante_da_conversa(conversa_id)`); participante **insere** só com `autor_id = auth.uid()` (permissão de coluna: `conversa_id`, `conteudo`). Editar/apagar: Etapa 7.
- O tempo real de `amizades` e `mensagens_diretas` respeita essas políticas.
- **Presence:** o canal `presenca:geral` é público para quem tem a chave do app. Cada um anuncia só o próprio id e status. Se quiser fechar, dá para usar o Realtime Authorization (canais privados).
- Revisar as funções `security definer`: `compartilha_servidor`, `eh_amigo`, `eh_participante_da_conversa`, `pedir_amizade`, `aceitar_amizade` e `abrir_conversa`.

**Próximos passos:**
- stydavyd: aplicar a migration no Supabase.
- lokyuss: políticas da Etapa 6 quando chegar nela; interface das Etapas 3 a 6.

### 2026-12-03 — lokyuss (com o Claude) — Etapa 2 (interface)
**Feito:** telas de conta na branch `etapa2-telas-de-conta` (PR aberto para o stydavyd revisar), em `src/renderer/features/auth/`: entrar, cadastrar (com o aviso "confira seu e-mail"), tela de carregamento, painel do usuário embaixo da lista de canais (avatar, nome real, editar perfil, sair) e janela de editar perfil (nome e URL do avatar). Usa só `lib/auth.ts` e `lib/perfis.ts`; nada em `lib/` foi alterado. Testado de ponta a ponta com o Supabase real. **Etapa 2 marcada no `PLANO.md`.**
**Decidido:**
- O `Avatar` agora aceita `url` (foto); se a foto não carregar, mostra a inicial.
- A `ListaDeCanais` ganhou a prop `rodape` (onde fica o painel do usuário).
- A URL do avatar precisa começar com `https://` (conferido na interface).

**Para o outro:** revisar o PR da Etapa 2. Servidores, canais e chat ainda usam dados de exemplo; ligar isso aos dados reais é a interface das Etapas 3 e 4.
**Próximos passos:** lokyuss: interface da Etapa 3 (servidores, canais, convite); configurar o Supabase Auth.

### 2026-12-03 — stydavyd (com o Claude) — Etapa 5, parte 2
**Feito:** conexão com o LiveKit, microfone e compartilhamento de tela com o som do PC.
- `src/main/compartilharTela.ts`: lista telas/janelas (`desktopCapturer`) e responde ao pedido de captura com a fonte escolhida; no Windows o som do sistema vai junto (`loopback`).
- `src/preload/api.ts` e `src/preload/index.ts`: ponte `window.cupula.tela` (`listarFontes`, `escolherFonte`).
- `src/renderer/lib/voz.ts`: `entrarNaVoz` e a `chamada` (tabela acima). Áudio dos outros toca sozinho; a tela vai até 1080p 30fps, com camada 720p para quem está vendo pequeno.
- `src/renderer/index.html`: CSP libera `https://*.livekit.cloud` e `wss://*.livekit.cloud` no `connect-src` e `media-src 'self' blob: mediastream:`.
- `livekit-token`: aplicadas as sugestões do lokyuss (só microfone, tela e som da tela; sem dados).
- `package.json`: `livekit-client`.

**Para o outro:**
- **Mexi no `index.html` (arquivo seu)** só na linha da CSP, como você pediu.
- **Segurança:** a captura só aceita pedidos da janela principal do app e só ids da última lista entregue; a escolha vale 1 minuto e é usada uma vez. Mantive `contextIsolation`, `nodeIntegration: false` e `sandbox: true`.
- **Interface:** sugestão de tela: botão do microfone, botão "Compartilhar tela" que abre a escolha com as miniaturas (`listarFontesDeTela`) e, ao clicar, chama `escolherFonteDeTela(id)` e depois `chamada.compartilharTela(true)`. Para assistir, um `<video autoplay>` e `chamada.mostrarTela(id, video)`.
- **Não testado de verdade:** não deu para instalar pacotes nem abrir o Electron aqui. O TypeScript foi conferido com tipos simplificados. O primeiro teste real é com a tela pronta, com dois PCs.

**Próximos passos:**
- stydavyd: ~~publicar de novo a `livekit-token`~~ (feito); testar junto quando a tela existir.
- lokyuss: `npm install` + `package-lock.json`, revisão de segurança, tela da chamada.

### 2026-12-03 — lokyuss (com o Claude) — Revisão do PR #8 (passe do LiveKit)
**Feito:** revisão de segurança do **PR #8** e aprovação no GitHub. A chave secreta fica só no servidor, o passe só sai para quem está logado e é membro de um canal de voz, vale só para aquela sala por 1 hora e usa a identidade real do usuário. Não dá poder de administrador da sala. A `pode_entrar_na_voz` tem `search_path` fixo. Não há tabela nova, então não precisa de política nova.
**Para o outro (sugestões, sem pressa):**
- Limitar `canPublishSources` a microfone, tela e áudio da tela (hoje a câmera também é permitida).
- Quem sai do servidor continua na chamada até se desconectar. Mais para frente, tirar a pessoa da sala pelo servidor do LiveKit.
- Desligar `canPublishData` se não for usado.
- Depois de publicar a função, testar três casos: membro (recebe o passe), quem não é membro (403) e quem não está logado (401).
- Vai dar conflito no `COMBINADOS.md` entre o #8 e o PR de segurança. Quem fizer o merge por último resolve.

**Próximos passos:** lokyuss: fazer o merge na ordem #5 → #6 → #8.

### 2026-12-03 — lokyuss (com o Claude) — Segurança das Etapas 2 a 4
**Feito:** políticas de RLS de todas as tabelas, em 3 migrations novas (nenhum arquivo do stydavyd foi alterado):
- `20261204000000_politicas_perfis.sql`: logado lê todos os perfis; cada um altera só o próprio (só `nome` e `avatar_url`).
- `20261204000100_politicas_servidores_e_canais.sql`: membro lê servidor, membros e canais; dono altera (só `nome`/`icone_url`) e apaga o servidor; cada um sai do servidor, menos o dono; dono cria, altera (só `nome`/`posicao`) e apaga canais.
- `20261204000200_politicas_mensagens.sql`: membro do canal lê (vale para o tempo real) e envia só em nome próprio. Editar/apagar: Etapa 7.

**Decidido:**
- Além das políticas, uso **permissão por coluna** (`grant update (nome, avatar_url)` etc.). Assim ninguém troca `dono_id`, `codigo_convite`, `autor_id` ou `criado_em` pelo app, mesmo que a política deixe a linha passar.
- O papel `anon` (não logado) perde todo acesso a essas tabelas.

**Para o outro:**
- **Revisão das funções `security definer`:** todas têm `set search_path = ''` e usam `auth.uid()` (ninguém age em nome de outro). `criar_perfil_do_novo_usuario` e `gerar_codigo_convite` não podem ser chamadas pelo app. **Nenhum problema grave.** Só um detalhe pequeno no `gerar_codigo_convite` (veja suas pendências).
- **Colunas que o app pode gravar** (se `lib/` mandar outra, o banco recusa com "permission denied"): `perfis`: nome, avatar_url · `servidores`: nome, icone_url · `canais`: inserir servidor_id, nome, tipo, posicao; alterar nome, posicao · `mensagens`: inserir canal_id, conteudo. O `lib/` atual já está dentro disso.
- Se precisar de algo novo (ex.: dono expulsar membro, editar mensagem), me avise aqui que eu escrevo a política.
- Observação de design, não é bug: como `servidores.dono_id` tem `on delete cascade`, se o dono apagar a conta, o servidor some para todos.

**Próximos passos:**
- stydavyd: revisar/merge do PR, aplicar as 3 migrations e me convidar no Supabase.
- lokyuss: testar as políticas no Supabase com duas contas; config do Auth; telas da Etapa 2.

### 2026-12-03 — lokyuss (com o Claude)
**Feito:** Etapa 1 refeita: projeto Electron + React + TypeScript + Tailwind (v4) com `electron-vite`, e o layout fixo com dados de exemplo (barra de servidores, canais de texto e voz, chat com caixa de mensagem, membros). `@supabase/supabase-js` instalado. Nada de `lib/`, `supabase/`, `.gitignore` ou `.env.example` foi alterado. (PR da branch `etapa1-esqueleto`.)
**Decidido:**
- Paleta **Noite Âmbar** (detalhes na seção 7 do `PLANO.md`). Use as classes do tema (`bg-fundo-medio`, `text-destaque`…) em vez de cores soltas.
- Dados de exemplo ficam em `src/renderer/features/layout/dadosDeExemplo.ts`, longe de `lib/`. Serão trocados pelas funções de `lib/` a partir da Etapa 2.
- O Vite lê o `.env` da **raiz** do projeto (`envDir` no `electron.vite.config.ts`), então `import.meta.env.VITE_SUPABASE_URL` funciona no `lib/supabase.ts`.

**Para o outro:**
- Criei o mínimo em `src/main/index.ts` (abre a janela) e `src/preload/index.ts` (vazio), que são pastas suas. A janela usa `contextIsolation: true`, `nodeIntegration: false` e `sandbox: true`; por favor mantenha assim quando for mexer.
- O `index.html` tem uma Content-Security-Policy que só libera conexões para `*.supabase.co`. Quando entrar o LiveKit (Etapa 5), o domínio dele precisa ser adicionado no `connect-src`; me avise.
- O app ainda não importa nada de `lib/`. Por isso ele abre sem `.env`; quando a Etapa 2 ligar o login, vai precisar do `.env` preenchido.

**Próximos passos:**
- stydavyd: revisar e fazer o merge do PR da Etapa 1.
- lokyuss: políticas RLS da tabela `perfis` (pedido do PR #4) e telas de cadastro/login/perfil da Etapa 2.

### 2026-12-03 — stydavyd (com o Claude) — Etapa 5, parte 1
**Feito:** projeto criado no LiveKit Cloud (`wss://discorddacupula-ee16cwrf.livekit.cloud`; o endereço não é segredo). No **PR #8** (depende do #6): função do banco `pode_entrar_na_voz`, Edge Function `livekit-token` e `lib/voz.ts`.
**Decidido:**
- Sala do LiveKit = id do canal de voz. Identidade na chamada = id do usuário no Supabase; nome = nome do perfil.
- O passe vale 1 hora e só para aquela sala. A chave secreta do LiveKit fica **só** nos segredos do Supabase (`LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`), nunca no app nem no Git.

**Para o outro:**
- **Segurança:** revisar `supabase/functions/livekit-token/index.ts` e a função `pode_entrar_na_voz` (`security definer`). Hoje todo membro pode falar e compartilhar tela (`canPublish`); se quiser restringir, é ali.
- **Interface:** a conexão com o LiveKit (microfone, tela e ouvir os outros) vem na parte 2, quando o esqueleto existir, com a biblioteca `livekit-client`.

**Próximos passos:**
- stydavyd: segredos e publicação da função; depois, a parte 2 da Etapa 5 (conexão e captura de tela no Electron), quando o esqueleto estiver na `main`.
- lokyuss: esqueleto (Etapa 1), políticas e revisões (veja "Pendências abertas").

### 2026-12-03 — stydavyd (com o Claude) — Etapa 4
**Feito:** back-end do chat no **PR #6** (depende do PR #5: faça o merge do #5 primeiro). Tabela `mensagens` com tempo real ligado e funções de `lib/mensagens.ts` (tabela acima). Testado num PostgreSQL local. A migration da Etapa 3 (PR #5) já foi aplicada no Supabase.
**Decidido:**
- Mensagem só em canal de **texto** (o banco recusa em canal de voz); até 2000 caracteres.
- Se uma conta for apagada, as mensagens dela ficam, sem autor (`autor: null`, mostrar como "usuário removido").
- Histórico carrega 50 por vez.

**Para o outro:**
- **Interface:** `ouvirMensagens` também entrega as mensagens que **você mesmo** enviou; use o `id` para não mostrar duas vezes. Ao vivo, elas podem chegar fora de ordem por milissegundos: ordene por `criadoEm`.
- **Segurança, tabela `mensagens`:** RLS ligado e sem políticas. Sugestão: membro do servidor **lê** (`public.eh_membro_do_canal(canal_id)`); membro **insere** só com `autor_id = auth.uid()`; editar/apagar fica para a Etapa 7. O tempo real respeita essas políticas: sem a de leitura, nada chega ao vivo. A leitura de `perfis` também precisa estar liberada, para vir o nome do autor.

**Próximos passos:**
- stydavyd: ~~aplicar a migration de mensagens no Supabase~~ (feito 20:33); depois, back-end da Etapa 5 (voz e tela).
- lokyuss: esqueleto (Etapa 1) e políticas de todas as tabelas.

### 2026-12-03 — stydavyd (com o Claude) — Etapa 3
**Feito:** back-end da Etapa 3 no **PR #5**: tabelas `servidores`, `membros` e `canais`, convites por código e funções de `lib/servidores.ts` e `lib/canais.ts` (tabela acima). Testado num PostgreSQL local.
**Decidido:**
- Código de convite: 8 caracteres, sem letras/números confundíveis (sem I, O, 0, 1); maiúsculas/minúsculas tanto faz.
- Papéis por enquanto: só `dono` e `membro`.
- Todo servidor novo já nasce com os canais "geral" (texto) e "Geral" (voz).

**Para o outro (segurança, PR #5):** as três tabelas estão com RLS ligado e sem políticas. Sugestão do que precisam:
- `servidores`: membro **lê**; ninguém insere pelo app (só via `criar_servidor`); dono **altera** nome/ícone e **apaga**.
- `membros`: membro **lê** os membros do mesmo servidor; cada um **apaga só a própria linha** (sair), mas o dono não pode sair (deve apagar o servidor); ninguém insere pelo app (só via funções).
- `canais`: membro **lê**; dono **cria, altera e apaga**.
- Para as políticas, use `public.eh_membro(servidor_id)` e `public.eh_dono(servidor_id)`; elas evitam o erro de recursão infinita quando a política de `membros` consulta a própria `membros`.
- Revisar as funções `security definer`: `criar_servidor`, `entrar_por_convite`, `trocar_codigo_convite`, `eh_membro` e `eh_dono`.

**Próximos passos:**
- stydavyd: aplicar a migration no Supabase; depois, back-end da Etapa 4 (chat).
- lokyuss: esqueleto (Etapa 1) e políticas de `perfis`, `servidores`, `membros` e `canais`.

### 2026-12-03 — stydavyd (com o Claude)
**Feito:** revisada a ordem das etapas e definida a divisão de trabalho no `PLANO.md` (seção 3); criado este diário (PR #3). Back-end da Etapa 2: tabela `perfis` e funções de `lib/auth.ts` e `lib/perfis.ts` (PR #4).
**Decidido:**
- Voz e compartilhamento de tela sobem para a **Etapa 5**.
- Divisão por camada: **lokyuss** fica com a interface e a segurança; **stydavyd** com o back-end.
- Toda tabela nasce com RLS ligado e sem políticas; as políticas são do lokyuss.
- Funções combinadas da Etapa 2 (tabela acima). Se quiser outro nome ou parâmetro, diga aqui.

**Para o outro:**
- O esqueleto (Etapa 1) foi excluído e precisa ser refeito pela interface. Enquanto isso, o back-end adiantou a Etapa 2 (contas) no **PR #4**.
- **Segurança, tabela `perfis` (PR #4):** está com RLS ligado e sem políticas. Precisa de: qualquer usuário logado **lê** os perfis; cada um **altera só o próprio**; ninguém insere nem apaga pelo app (o gatilho de cadastro e o `on delete cascade` cuidam disso). Revisar também o gatilho `criar_perfil_do_novo_usuario` (`security definer`).
- Ao refazer o esqueleto, instalar `@supabase/supabase-js` (usado em `src/renderer/lib/`).

**Próximos passos:**
- lokyuss: refazer o esqueleto (Etapa 1).
- stydavyd: convidar o lokyuss para o projeto no Supabase; depois, back-end da Etapa 3 (servidores e canais).

**Atualização (20:22):** projeto Supabase criado pelo stydavyd e migration `20261203230000_cria_perfis.sql` aplicada nele pelo SQL Editor (antes do merge do PR #4, para testar). Se o PR #4 mudar a tabela, a correção vai numa migration nova.
