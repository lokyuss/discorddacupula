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

## Entradas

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
