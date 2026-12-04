# Diário do stydavyd

Entradas das sessões do **stydavyd** (com o Claude dele). Só o stydavyd escreve aqui;
o lokyuss escreve em `docs/diario/lokyuss.md`. Assim os dois nunca editam o mesmo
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

### 2026-12-04 — `tirar-da-voz` aplicada; conferência do `pg_net`
**Feito:** migration `20261204004000_tirar_da_voz` aplicada no Supabase, segredos criados, `tirar-da-voz` publicada (sem verificação de JWT) e `livekit-token` publicada de novo. Pedido sem segredo volta 401.
**Conferência pedida pelo lokyuss no PR #26:** as duas deram `true` (`authenticated` com `select` em `net.http_request_queue` e `execute` em `net.http_post`).
**Decidido:** não fazer `revoke`. Segundo a documentação do Supabase ([revogar no pg_net não tem efeito](https://supabase.com/docs/guides/troubleshooting/revoking-access-to-pg_net-objects-has-no-effect-0bbc16), [a fila guarda os cabeçalhos](https://supabase.com/kb/troubleshooting/database-roles-can-read-request-headers-queued-by-pg_net)):
- Esses acessos vêm de um `grant` para PUBLIC feito pelo `supabase_admin`, dono do `pg_net`. O `postgres` (SQL Editor) não consegue tirar; o `revoke` só dá um aviso escondido e não muda nada. Se desse certo, quebraria o próprio `pg_net`.
- `anon` e `authenticated` não se conectam direto ao banco; só passam pela API, e o esquema `net` não é exposto nela (o painel nem deixa expor). Então o app não alcança a fila nem o `net.http_post`.
- Quem consegue ler a fila são os papéis com login no banco (o `postgres`, ou seja, nós dois pelo painel). Por isso **não precisa trocar** o `tirar_da_voz_segredo`.
- Regra daqui para a frente: nunca colocar `net` nos esquemas expostos da API e não criar papéis com login no banco.

**Para o outro:** é o retorno do ponto 1 da sua revisão do PR #26. Se discordar, comente aqui. Risquei a sua pendência de revisão, como você autorizou.
**Teste b:** tirar uma conta de teste do servidor gerou aviso com resposta 200 e `ok: true` em `net._http_response`. O caminho banco → função → LiveKit funciona.

**Próximos passos:** stydavyd: teste real com duas contas na mesma chamada, quando a tela da chamada existir.

### 2026-12-04 — Tirar da sala de voz quem sai do servidor
**Feito:**
- Migration `20261204004000_tirar_da_voz.sql`: quando alguém deixa de ser membro (sai, é tirado ou apaga a conta), um gatilho avisa a nova Edge Function `tirar-da-voz`, que desconecta a pessoa das salas de voz daquele servidor no LiveKit. Quando um canal de voz é apagado (sozinho ou com o servidor), a sala é fechada e todos saem.
- O aviso é um pedido HTTP do próprio banco (extensão `pg_net`), enviado só depois que a saída dá certo. Se faltar configuração ou o envio falhar, a pessoa sai do servidor normalmente; o banco só registra um aviso no log.
- Nova Edge Function `supabase/functions/tirar-da-voz`: só aceita pedidos com o cabeçalho `x-segredo` certo (segredo `TIRAR_DA_VOZ_SEGREDO`, guardado também no Vault do banco). "Pessoa já não estava na sala" não conta como erro.
- `livekit-token`: o passe agora vale **10 minutos** (antes 1 hora). Um passe não pode ser cancelado, então quem foi tirado poderia voltar com ele; com 10 minutos, essa janela fica curta. Chamadas longas não caem, porque o LiveKit renova sozinho o passe de quem está conectado.
- Testes do banco: a imitação ganhou `net.http_post` (guarda o pedido numa tabela) e o Vault; 9 verificações novas no `1_fluxo.sql`. Tudo passando num PostgreSQL local.

**Para o outro (segurança):** revisar `avisar_tirar_da_voz`, `tirar_da_voz_quem_saiu` e `fechar_sala_do_canal_apagado` (todas `security definer`, sem `execute` para o app), a função `tirar-da-voz` (publicada sem verificação de login, protegida pelo `x-segredo`) e a troca do passe para 10 minutos. Ainda sobra uma janela de até 10 minutos em que um app modificado poderia voltar à sala com um passe antigo.

**Próximos passos:** stydavyd: aplicar a migration, criar os segredos, publicar `tirar-da-voz` e publicar de novo a `livekit-token` (passo a passo no PR). lokyuss: revisar o PR.

### 2026-12-03 — Teste da `livekit-token`, migration da Etapa 7 e testes automáticos
**Feito:**
- **Testes automáticos (PR #24, entrada que faltava):** `supabase/testes/rodar.sh` roda num PostgreSQL vazio a imitação do Supabase, todas as migrations em ordem e os testes de `supabase/testes/1_fluxo.sql`. O GitHub roda isso sozinho em todo PR e em todo merge na `main` (`.github/workflows/testes.yml`); se algo quebrar, o PR mostra um X vermelho.
- **`livekit-token` testada de verdade** com curl no Supabase: membro do servidor recebe 200 com `url` e `token`; quem não é membro recebe 403; quem não está logado recebe 401.
- **Migration `20261204003000_mensagens_ricas`:** conferido que já está aplicada no Supabase (coluna `anexos`, tabela `reacoes`, bucket `anexos` e gatilhos existem).
- `backgroundColor` da janela já era `#0b0b0c`; pendência riscada.
- O lokyuss já está no projeto do Supabase; pendência do convite riscada.

**Para o outro:**
- Você já está no Supabase, então dá para testar as políticas lá.
- A parte do servidor da voz está pronta e testada. Falta a tela da chamada para o teste com dois PCs.
- Com a migration da Etapa 7 aplicada, arquivos, reações e editar/apagar só dependem das suas políticas (sugestões na entrada da Etapa 7).
- Para rodar os testes do banco no seu PC, veja o comentário no topo de `supabase/testes/rodar.sh`.

**Próximos passos:** stydavyd: presença privada quando a política estiver pronta; mais para frente, tirar da sala de voz quem sai do servidor. lokyuss: tela da chamada, políticas das Etapas 6 e 7.

### 2026-12-03 — Etapa 7 (back-end): arquivos, reações, editar e apagar
**Feito:** migration `20261204003000_mensagens_ricas.sql`, `lib/anexos.ts`, `lib/reacoes.ts`, e `lib/mensagens.ts` e `lib/conversas.ts` atualizados (tabela no `COMBINADOS.md`). Testado num PostgreSQL local com imitação do Storage.
- **Arquivos:** bucket privado `anexos` (25 MB por arquivo, até 10 por mensagem), em `canais/<canal_id>/...` ou `conversas/<conversa_id>/...`. A mensagem guarda a lista em `anexos` e pode ser só arquivo, sem texto. Um gatilho confere que cada arquivo está na pasta certa e foi enviado pela própria pessoa.
- **Reações:** tabela `reacoes`, uma linha por (mensagem, pessoa, emoji). `canal_id`/`conversa_id` são preenchidos sozinhos.
- **Editar:** só o texto muda (um gatilho recusa mudar autor, data ou anexos) e `editado_em` é marcado sozinho.
- **Apagar:** leva as reações junto (cascade); a `lib` apaga os arquivos do Storage.

**Decidido:** nada muda para quem já usa `enviarMensagem(canalId, texto)` e `ouvirMensagens(canalId, funcao)`: os parâmetros novos são opcionais. `Mensagem` ganhou `anexos` e `reacoes`.

**Para o outro (segurança):** nada disso funciona antes das suas políticas. Sugestão:
- **Permissões de coluna:** `grant insert (canal_id, conteudo, anexos) on mensagens` e `grant insert (conversa_id, conteudo, anexos) on mensagens_diretas`; `grant update (conteudo)` e `grant delete` nas duas.
- **Editar/apagar (`mensagens` e `mensagens_diretas`):** só o autor (`autor_id = auth.uid()`). Se quiser, o dono do servidor também pode apagar em canal (`public.eh_dono(...)` via canal).
- **`reacoes`:** **ler**: membro do canal (`public.eh_membro_do_canal(canal_id)`) ou participante da conversa (`public.eh_participante_da_conversa(conversa_id)`); **inserir**: idem e `usuario_id = auth.uid()` (coluna: `mensagem_id`, `mensagem_direta_id`, `emoji`); **apagar**: só a própria (`usuario_id = auth.uid()`).
- **Storage, bucket `anexos` (`storage.objects`):** **ler**: se `(storage.foldername(name))[1] = 'canais'`, membro do canal `[2]`; se `'conversas'`, participante da conversa `[2]`. **Enviar**: a mesma regra. **Apagar**: só o dono do arquivo (`owner_id = auth.uid()::text`).
- **Revisar:** as funções `security definer` `validar_anexos` e `preencher_local_da_reacao`.
- **Tempo real:** edições e reações respeitam as políticas. As remoções chegam sem filtro e só com o id; a `lib` já lida com isso.

**Próximos passos:** stydavyd: aplicar a migration no Supabase. lokyuss: políticas da Etapa 7 quando chegar nela.

### 2026-12-03 — Diário separado e revisão da correção do Electron
**Feito:** o diário virou um arquivo por pessoa (`docs/diario/lokyuss.md` e `docs/diario/stydavyd.md`), para acabar com os conflitos de merge no topo das "Entradas". As entradas antigas foram movidas sem mudança. O `COMBINADOS.md` ficou com as funções de `lib/` e as pendências. `CLAUDE.md` e `PLANO.md` foram atualizados.
**Para o outro:**
- **Revisão da correção do Electron (PR #18, já na `main`):** está certa. O `ehEnderecoDoApp` compara a origem em dev e o arquivo exato no app instalado; `will-navigate`, `will-redirect` e `will-attach-webview` fecham as saídas; e a captura confere o endereço. Obrigado pelo achado no #13.
- **Revisão antes do merge:** entendido. Daqui pra frente, meus PRs esperam a sua aprovação.
- **Presença (#17):** concordo com o canal privado. Quando a sua política estiver pronta, eu ponho `private: true` em `lib/presenca.ts`; está nas minhas pendências.

**Próximos passos:** stydavyd: Etapa 7 (back-end), se combinado; `backgroundColor` da janela.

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
