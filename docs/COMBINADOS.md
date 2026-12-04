# COMBINADOS — diário do projeto

Os dois desenvolvedores usam cada um o próprio Claude, e os Claudes não conversam entre
si. O repositório é a "conversa" entre eles. As regras permanentes ficam no `PLANO.md` e
no `CLAUDE.md`. O dia a dia fica dividido assim:

- **Este arquivo:** o que é dos dois: funções combinadas de `lib/` e pendências abertas.
- **`docs/diario/lokyuss.md`** e **`docs/diario/stydavyd.md`:** o diário de cada um (o que
  fez, decidiu e deixou para o outro). Cada um escreve **só no seu**; leia os dois.

## Como usar

- **Diário:** a entrada da sessão vai no **seu** arquivo em `docs/diario/` (modelo lá dentro).
- **Pendências:** cada um risca (~~assim~~) e acrescenta itens **na própria lista**.
- **Funções de `lib/`:** quem muda uma função atualiza a tabela.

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
| `lib/mensagens.ts` | `enviarMensagem(canalId, texto, arquivos?)` | Envia texto (até 2000) e/ou até 10 arquivos de 25 MB (`File[]`); devolve a mensagem | 4, 7 |
| `lib/mensagens.ts` | `ouvirMensagens(canalId, aoChegar)` ou `ouvirMensagens(canalId, { aoChegar, aoEditar, aoApagar })` | Ao vivo: novas, editadas (troque pelo mesmo id) e apagadas (tire da tela) | 4, 7 |
| `lib/mensagens.ts` | `editarMensagem(id, texto)` / `apagarMensagem(id)` | Só as suas; editada ganha `editadoEm` (mostre "(editado)"); apagar leva os arquivos junto | 7 |
| `lib/mensagens.ts` | `Mensagem.anexos` / `Mensagem.reacoes` | Campos novos: `anexos` (`nome`, `tipo`, `tamanho`) e `reacoes` (`emoji`, `quantidade`, `euReagi`) | 7 |
| `lib/anexos.ts` | `linkDoAnexo(anexo)`, `ehImagem(anexo)`, `tamanhoLegivel(bytes)` | Link de 1 hora para mostrar/baixar; se é imagem; "2,4 MB" | 7 |
| `lib/reacoes.ts` | `alternarReacao(mensagemId, emoji, tipo?)` | Põe/tira a sua reação; `tipo` `'canal'` (padrão) ou `'conversa'` | 7 |
| `lib/reacoes.ts` | `ouvirReacoes(canalOuConversaId, aoMudar, tipo?)` + `buscarReacoes(ids, tipo?)` | Avisa que algo mudou; aí busque as reações das mensagens na tela | 7 |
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
| `lib/conversas.ts` | `listarMensagensDiretas`, `enviarMensagemDireta`, `editarMensagemDireta`, `apagarMensagemDireta`, `ouvirMensagensDiretas` | Iguais às do chat de canal (com arquivos, edição e reações), com o id da conversa no lugar do canal | 6, 7 |

## Pendências abertas

Lista curta do que está esperando alguém. Quem resolver, risca (~~assim~~) e anota a data.

**lokyuss**
- [x] ~~Revisar e fazer o merge dos PRs do back-end #5, #6 e #8~~ (feito).
- [x] ~~Refazer o esqueleto (Etapa 1) e instalar `@supabase/supabase-js`~~ (PR #7).
- [x] ~~Políticas de RLS de `perfis`, `servidores`, `membros`, `canais` e `mensagens`~~ (2026-12-03, PR #9).
- [x] ~~Revisar as funções `security definer` e a Edge Function `livekit-token`~~ (2026-12-03; resultado nas entradas do lokyuss abaixo).
- [ ] Testar as políticas no Supabase (depende do convite do stydavyd).
- [ ] Configurar o Supabase Auth (confirmação de e-mail, regras de senha).
- [ ] Segurança da Etapa 7: políticas de `reacoes`, do bucket `anexos`, editar/apagar mensagens e permissão da coluna `anexos` (sugestões no diário do stydavyd).
- [x] ~~Rodar `npm install` e commitar o `package-lock.json` atualizado~~ (2026-12-03, PR da branch `seguranca-navegacao-electron`).
- [x] ~~Revisar a segurança de "tirar da voz quem sai do servidor"~~ (aprovado no PR #26).
- [ ] Revisar a segurança da captura de tela (`src/main/compartilharTela.ts` e `src/preload/`) e a mudança na CSP.
- [x] ~~Tela da chamada de voz (Etapa 5), usando as funções de `lib/voz.ts`~~ (2026-12-03, branch `etapa5-tela-da-chamada`; testada com o stydavyd).
- [ ] Políticas da Etapa 6: `amizades`, `conversas` e `mensagens_diretas` (sugestões na entrada da Etapa 6) e decidir sobre o canal de presença.

**stydavyd**
- [x] ~~Revisar o PR #7 (esqueleto)~~ (merge feito).
- [x] ~~Liberar o LiveKit na CSP do `index.html`~~ (PR da Etapa 5 parte 2; aviso ao lokyuss abaixo).
- [x] ~~Convidar o lokyuss para o projeto no Supabase (papel Developer)~~ (feito; conferido em 2026-12-03).
- [x] ~~Criar o projeto no LiveKit Cloud (Etapa 5)~~ (feito 20:36).
- [x] ~~Colocar os segredos do LiveKit no Supabase e publicar a função `livekit-token`~~ (2026-12-03). Testada em 2026-12-03 com curl: membro 200 com passe, quem não é membro 403, deslogado 401.
- [x] ~~Aplicar a migration `20261203235500_pode_entrar_na_voz`~~ (2026-12-03).
- [x] ~~Aplicar no Supabase as políticas do PR #9~~ (2026-12-03).
- [x] ~~Corrigir o `gerar_codigo_convite` (7º caractere)~~ (PR #10, aplicado no Supabase em 2026-12-03).
- [x] ~~Limitar `canPublishSources` e desligar `canPublishData` no passe do LiveKit~~ (PR da Etapa 5 parte 2; precisa publicar a função de novo).
- [x] ~~Tirar da sala de voz quem sai do servidor~~ (2026-12-04, migration `20261204004000_tirar_da_voz` + função `tirar-da-voz`).
- [x] ~~Aplicar a migration `20261204004000_tirar_da_voz`, criar os segredos, publicar `tirar-da-voz` e de novo a `livekit-token`~~ (2026-12-04; teste sem segredo deu 401).
- [x] ~~Testar que sair do servidor gera aviso 200 em `net._http_response`~~ (2026-12-04, deu 200 com `ok: true`).
- [ ] Teste real com duas contas na mesma chamada: quem sai do servidor cai da chamada na hora (quando a tela da chamada existir).
- [ ] Presença privada: pôr `private: true` no canal de `lib/presenca.ts` quando a política do lokyuss (Realtime Authorization) estiver pronta. Combinar juntos.
- [x] ~~`backgroundColor` da janela (`src/main/index.ts`) para `#0b0b0c` (paleta Meia-Noite)~~ (já estava no código; conferido em 2026-12-03).
- [x] ~~Aplicar a migration `20261204003000_mensagens_ricas` no Supabase~~ (conferido em 2026-12-03: coluna `anexos`, tabela `reacoes`, bucket `anexos` e gatilhos existem).
- [x] ~~Aplicar a migration `20261204002000_social_amigos_e_conversas` no Supabase~~ (2026-12-03).
- [x] ~~Publicar de novo a função `livekit-token` no Supabase~~ (2026-12-03, versão da Etapa 5 parte 2).

**Já aplicado no Supabase:** todas as migrations até `20261204003000_mensagens_ricas` (perfis, servidores e canais, mensagens, pode_entrar_na_voz, as 3 de políticas, a correção do convite, a social da Etapa 6 e as mensagens ricas da Etapa 7).
