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
| `lib/voz.ts` | `pegarAcessoDaSala(canalId)` | Passe `{ url, token }` para entrar no canal de voz (só membros) | 5 |

## Pendências abertas

Lista curta do que está esperando alguém. Quem resolver, risca (~~assim~~) e anota a data.

**lokyuss**
- [x] ~~Revisar e fazer o merge dos PRs do back-end #5, #6 e #8~~ (feito).
- [x] ~~Refazer o esqueleto (Etapa 1) e instalar `@supabase/supabase-js`~~ (PR #7).
- [ ] Políticas de RLS de `perfis`, `servidores`, `membros`, `canais` e `mensagens` (sugestões nas entradas de cada etapa, abaixo), numa migration em `supabase/migrations/`.
- [ ] Revisar as funções `security definer`: `criar_perfil_do_novo_usuario`, `criar_servidor`, `entrar_por_convite`, `trocar_codigo_convite`, `eh_membro`, `eh_dono`, `eh_membro_do_canal` e `pode_entrar_na_voz`; e a Edge Function `supabase/functions/livekit-token`.
- [ ] Configurar o Supabase Auth (confirmação de e-mail, regras de senha).

**stydavyd**
- [ ] Revisar e aprovar o PR #7 (esqueleto).
- [ ] Etapa 5, parte 2: ao ligar o LiveKit, adicionar `wss://*.livekit.cloud` (e `https://*.livekit.cloud`) no `connect-src` da CSP do `index.html` e avisar o lokyuss.
- [ ] Convidar o lokyuss para o projeto no Supabase (papel Developer).
- [x] ~~Criar o projeto no LiveKit Cloud (Etapa 5)~~ (feito 20:36).
- [ ] Colocar os segredos do LiveKit no Supabase e publicar a função `livekit-token`.
- [ ] Aplicar a migration `20261203235500_pode_entrar_na_voz`.

**Já aplicado no Supabase:** `20261203230000_cria_perfis`, `20261203233000_cria_servidores_e_canais`, `20261203234500_cria_mensagens`.

## Entradas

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
