# Diário do lokyuss

Entradas das sessões do **lokyuss** (com o Claude dele). Só o lokyuss escreve aqui;
o stydavyd escreve em `docs/diario/stydavyd.md`. Assim os dois nunca editam o mesmo
arquivo ao mesmo tempo e o GitHub não acusa conflito.

Entrada nova vai **no topo** (a mais recente primeiro), neste formato:

```
### AAAA-MM-DD — <assunto>
**Feito:** o que foi feito nesta sessão (com o número do PR, se houver).
**Decidido:** decisões tomadas (as definitivas vão também para o PLANO.md).
**Para o outro:** o que o outro precisa saber ou fazer.
**Próximos passos:** o que ficou pendente e com quem.
```

## Entradas

### 2026-12-03 — Revisão de segurança do PR #26 (tirar da voz quem sai do servidor)
**Feito:** revisei e **aprovei** o PR #26 do stydavyd no GitHub. Nada grave: as funções novas seguem o padrão (`security definer`, `search_path = ''`, sem `execute` para o app), o segredo da `tirar-da-voz` é comparado do jeito seguro e fica fora do Git, e o passe de 10 minutos não quebra a tela da chamada. Não há conflito entre o #26 e o #27.
**Para o outro:**
- Conferir no SQL Editor que `authenticated` não lê `net.http_request_queue` nem executa `net.http_post` (comando no comentário da revisão). Se der `true`, me avise.
- Com mais de 200 canais de voz num servidor, o aviso é recusado inteiro (improvável; melhorar no futuro).
- A janela de até 10 minutos com passe antigo ficou aceita.

**Próximos passos:** riscar no `COMBINADOS.md` a pendência "Revisar a segurança de tirar da voz…" quando o #26 entrar no `main` (se o stydavyd não riscar antes).

### 2026-12-03 — Etapa 5 (tela da chamada)
**Feito:** tela da chamada de voz na branch `etapa5-tela-da-chamada` (PR para o stydavyd revisar), em `src/renderer/features/voz/`: lista de participantes (com quem está falando), mutar o microfone, compartilhar tela com áudio (escolhendo tela ou janela), ver a tela dos outros e tela cheia. Usa só as funções de `lib/voz.ts`; nada em `lib/` foi alterado. **Testado junto com o stydavyd e funcionou. Etapa 5 marcada no `PLANO.md`.**
**Decidido / aprendido:** o erro que apareceu no teste **não era do código**. A causa era o **PowerShell aberto como administrador** com o **projeto dentro de `C:\Windows\System32`** (é a pasta onde o PowerShell de administrador abre por padrão). Regra para os dois:
- Abrir o PowerShell **normal** (sem "Executar como administrador").
- Deixar o projeto numa pasta do usuário, por exemplo `C:\Users\<seu-nome>\Projetos\discorddacupula`. Se já clonou no System32, clone de novo no lugar certo e apague a cópia antiga.

**Para o outro:** revisar e fazer o merge do PR da Etapa 5. Se o seu projeto estiver no System32 ou você usa o PowerShell como administrador, mude conforme acima.
**Próximos passos:**
- stydavyd: revisar/merge do PR da Etapa 5.
- lokyuss: revisar a segurança da captura de tela (`src/main/compartilharTela.ts`, `src/preload/`) e a CSP; políticas da Etapa 6.

### 2026-12-03 — Etapa 4 (interface do chat)
**Feito:** chat em tempo real na branch `etapa4-telas-do-chat` (PR para o stydavyd revisar), em `src/renderer/features/chat/`. Testado de ponta a ponta com duas contas conversando ao mesmo tempo. **Etapa 4 marcada no `PLANO.md`.**
- Histórico com avatar, nome e hora; mensagens do mesmo autor com até 5 minutos de diferença ficam agrupadas; separador "Hoje" / "Ontem" / data.
- Tempo real: começa a ouvir antes de carregar o histórico (não perde nada) e para de ouvir ao trocar de canal.
- Rolagem: abre no fim; no topo carrega mais 50 sem pular; se a pessoa está lendo coisas antigas, aparece "Novas mensagens ↓".
- Envio: Enter envia, Shift+Enter quebra linha, vazia não envia; aparece na hora com "Enviando…"; se falhar, "Tentar de novo" ou "Descartar".
- Canal de voz continua com "Em breve" (Etapa 5). Nada em `lib/` foi alterado.

**Decidido:** as mensagens "enviando" ficam sempre no fim da lista até o servidor confirmar.
**Para o outro:** revisar o PR. Para testar, faça `git fetch` e `git checkout etapa4-telas-do-chat` (no teste, o app do stydavyd ainda estava em outra branch).
**Próximos passos:** lokyuss: tela da chamada (Etapa 5); políticas da Etapa 6 e status online privado.

### 2026-12-03 — Etapa 3 (interface)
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

### 2026-12-03 — lokyuss (com o Claude) — Etapa 2 (interface)
**Feito:** telas de conta na branch `etapa2-telas-de-conta` (PR aberto para o stydavyd revisar), em `src/renderer/features/auth/`: entrar, cadastrar (com o aviso "confira seu e-mail"), tela de carregamento, painel do usuário embaixo da lista de canais (avatar, nome real, editar perfil, sair) e janela de editar perfil (nome e URL do avatar). Usa só `lib/auth.ts` e `lib/perfis.ts`; nada em `lib/` foi alterado. Testado de ponta a ponta com o Supabase real. **Etapa 2 marcada no `PLANO.md`.**
**Decidido:**
- O `Avatar` agora aceita `url` (foto); se a foto não carregar, mostra a inicial.
- A `ListaDeCanais` ganhou a prop `rodape` (onde fica o painel do usuário).
- A URL do avatar precisa começar com `https://` (conferido na interface).

**Para o outro:** revisar o PR da Etapa 2. Servidores, canais e chat ainda usam dados de exemplo; ligar isso aos dados reais é a interface das Etapas 3 e 4.
**Próximos passos:** lokyuss: interface da Etapa 3 (servidores, canais, convite); configurar o Supabase Auth.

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
