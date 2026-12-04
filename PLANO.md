# Cúpula — Plano do Projeto

App de chat para PC, inspirado no estilo do Discord (servidores, canais, chat em tempo real, voz), mas com **nome, logo e cores próprias**. Construído do zero por duas pessoas, cada uma com seu Claude.

> **Para o Claude:** leia este arquivo inteiro antes de qualquer tarefa. Os dois desenvolvedores são iniciantes: explique o que está fazendo em português simples, faça mudanças pequenas e testáveis, e nunca fuja da stack e dos padrões abaixo sem perguntar.

---

## 1. Stack

| Parte | Tecnologia | Por quê |
|---|---|---|
| App de PC | **Electron** | Transforma o app web em programa para Windows/Mac/Linux |
| Interface | **React + TypeScript** | Padrão de mercado, muito material de ajuda |
| Build | **Vite** (via `electron-vite`) | Rápido e simples |
| Estilo | **Tailwind CSS** | Estilização rápida e consistente |
| Back-end | **Supabase** | Login, banco (PostgreSQL), tempo real e arquivos prontos |
| Voz, vídeo e tela | **LiveKit** | Chamadas de voz e compartilhamento de tela para ~20 pessoas sem montar servidor de mídia do zero |

Gerenciador de pacotes: **npm**. Versão do Node: **LTS atual**.

---

## 2. Etapas

> **Ordem revisada em 2026-12-03:** a voz e o compartilhamento de tela subiram para a
> **Etapa 5** (antes era a 7). Motivo: o Discord bloqueou o compartilhamento de tela no
> Brasil, e é por isso que o projeto existe. Com o LiveKit essa parte não é tão difícil
> quanto montar WebRTC na mão, então dá para ter cedo. O resto do plano não mudou.

- [ ] **Etapa 0 — Preparação**: Git, Node LTS, VS Code e Claude Code instalados nos dois PCs; ambos com acesso ao repositório e ao projeto Supabase.
- [x] **Etapa 1 — Esqueleto**: projeto Electron + React + TS + Tailwind rodando; janela com o layout fixo (barra de servidores, lista de canais, área de chat, lista de membros), ainda sem dados reais.
- [x] **Etapa 2 — Contas**: cadastro, login e logout (Supabase Auth); perfil com nome e avatar.
- [x] **Etapa 3 — Servidores e canais**: criar servidor, convidar por código, entrar, criar canais de **texto e de voz**.
- [ ] **Etapa 4 — Chat em tempo real**: enviar e receber mensagens ao vivo (Supabase Realtime), histórico com rolagem.
- [ ] **Etapa 5 — Voz e tela** ⭐: canais de voz com LiveKit, mutar, compartilhar tela com áudio, para até ~20 pessoas.
- [ ] **Etapa 6 — Social**: lista de membros, status online/ausente, amigos e mensagens diretas.
- [ ] **Etapa 7 — Mensagens ricas**: imagens e arquivos, reações com emoji, editar/apagar, menções (@).
- [ ] **Etapa 8 — Distribuição**: instalador para Windows, ícone, atualização automática.
- [ ] *(Futuro distante)* versão para celular.

**Trabalho em paralelo:** dentro de uma etapa, interface e back-end andam ao mesmo
tempo (veja a seção 3). O back-end pode adiantar a etapa seguinte enquanto a interface
termina a atual, desde que não dependa de tela. Uma etapa só é marcada `[x]` quando as
duas partes estiverem funcionando juntas no `main`.

---

## 3. Quem faz o quê

A divisão é por **camada**, não por etapa, para os dois trabalharem ao mesmo tempo sem
mexer nos mesmos arquivos.

| Pessoa | Papel | Pastas |
|---|---|---|
| **lokyuss** | **Interface** e **segurança** | `src/renderer/components/`, `src/renderer/features/`, `src/renderer/styles/`, políticas de segurança no banco |
| **stydavyd** | **Back-end** | `supabase/migrations/` (tabelas), `src/renderer/lib/`, `src/main/`, `src/preload/`, servidor LiveKit |

### Segurança (lokyuss)

A parte de segurança fica com o **lokyuss**. Isso inclui:

- **Políticas de RLS** de todas as tabelas (quem pode ler, criar, editar e apagar cada coisa).
- **Políticas do Storage** (quem pode enviar e ver arquivos).
- **Configuração do Supabase Auth** (confirmação de e-mail, regras de senha).
- **Revisão** de todo código que lida com chaves, tokens ou permissões, como a função que gera o token do LiveKit.
- Conferir que o `.env` e as chaves secretas nunca vão para o Git.

**Regra para o back-end:** toda tabela nova é criada com RLS **ligado e sem nenhuma
política**. Assim ela começa totalmente bloqueada, e nada fica exposto por engano. As
políticas ficam em migrations separadas, escritas pelo lokyuss. Quando o back-end
criar uma tabela, ele anota no `docs/COMBINADOS.md` quais regras de acesso ela precisa.

### O ponto de encontro: `src/renderer/lib/`

A interface **não** chama o Supabase nem o LiveKit direto. Ela usa funções prontas de
`lib/`, escritas pelo back-end, por exemplo `entrar(email, senha)` ou
`enviarMensagem(canalId, texto)`. No começo de cada etapa, os dois combinam os nomes e
os parâmetros dessas funções e registram no `docs/COMBINADOS.md`.

### Divisão por etapa

| Etapa | lokyuss (interface + segurança) | stydavyd (back-end) |
|---|---|---|
| **0. Preparação** | Instalar as ferramentas | Criar o projeto no Supabase e convidar o lokyuss; `.env.example` |
| **1. Esqueleto** | Refazer o projeto Electron + React + TS + Tailwind e o layout fixo | — (adianta a Etapa 2) |
| **2. Contas** | Telas de cadastro, login e perfil; políticas da tabela de perfis; config do Auth | Tabela de perfis; funções `cadastrar`, `entrar`, `sair`, perfil |
| **3. Servidores e canais** | Criar servidor, tela de convite, lista de canais de texto e de voz; políticas | Tabelas de servidores, membros e canais; código de convite |
| **4. Chat** | Lista de mensagens com rolagem e caixa de envio; políticas | Tabela de mensagens, Realtime, histórico paginado |
| **5. Voz e tela** ⭐ | Tela da chamada (quem fala, vídeo da tela, mutar, compartilhar, sair); revisão do token | Servidor LiveKit (Cloud para testar, Oracle depois), função do token, captura de tela e áudio no Electron |
| **6. Social** | Lista de membros, status, mensagens diretas; políticas | Presença online (Realtime), tabelas de amigos e DMs |
| **7. Mensagens ricas** | Envio de arquivo, emojis, editar/apagar; políticas do Storage | Storage, tabelas de reações |
| **8. Distribuição** | Ícone e tela de carregamento | Instalador do Windows e atualização automática |

Se um terminar antes, pode pegar um item da etapa seguinte; basta anotar no `docs/COMBINADOS.md`.

---

## 4. Estrutura de pastas (planejada)

```
cupula/
├── PLANO.md            ← este arquivo
├── CLAUDE.md           ← regras curtas para o Claude
├── docs/
│   ├── COMBINADOS.md   ← funções combinadas de lib/ e pendências dos dois
│   └── diario/         ← diário de cada um (lokyuss.md e stydavyd.md)
├── src/
│   ├── main/           ← processo principal do Electron (janela, sistema)
│   ├── preload/        ← ponte segura entre Electron e interface
│   └── renderer/       ← interface React
│       ├── components/ ← peças reutilizáveis (Botao, Avatar, Mensagem…)
│       ├── features/   ← uma pasta por funcionalidade (auth, servidores, chat…)
│       ├── lib/        ← cliente Supabase e utilitários
│       └── styles/
└── supabase/
    └── migrations/     ← mudanças no banco, sempre em arquivos SQL
```

---

## 5. Padrões de código

- TypeScript sempre; evitar `any`.
- Componentes React em funções, um por arquivo, nome em `PascalCase` (`ListaDeCanais.tsx`).
- Nomes de variáveis e funções em `camelCase`. Pode ser em português ou inglês, mas **o mesmo idioma no arquivo inteiro**.
- Toda mudança no banco vai em uma migration em `supabase/migrations/`, nunca só pelo painel. Nome do arquivo: `AAAAMMDDHHMMSS_descricao.sql` (ex.: `20261203200000_cria_perfis.sql`), para os dois nunca criarem arquivos com o mesmo nome.
- Chaves secretas **nunca** vão para o GitHub: ficam no `.env` (que está no `.gitignore`). Só a chave pública (`anon`) do Supabase vai no app.
- Segurança do banco com **RLS (Row Level Security)** ativado em todas as tabelas.

---

## 6. Como trabalhamos juntos

1. Antes de começar: `git pull` no `main`.
2. Crie uma branch para a tarefa: `git checkout -b etapa1-layout` (nome curto e claro).
3. Faça commits pequenos com mensagens em português: `adiciona barra de servidores`.
4. Quando funcionar, envie (`git push`) e abra um **Pull Request**.
5. O outro dá uma olhada e aprova; depois faz o merge no `main`.
6. Ninguém faz commit direto no `main`.
7. Ao terminar uma etapa, marque o `[x]` neste arquivo.
8. **No fim de cada sessão**, anote no seu diário (`docs/diario/<seu-usuario>.md`) o que foi feito, decidido e o que ficou pendente; pendências vão no `docs/COMBINADOS.md`. Os dois Claudes não conversam entre si; esse diário é como um sabe o que o outro fez.

**Para não pisar no pé um do outro:** evitem mexer nos mesmos arquivos ao mesmo tempo. Se precisarem, avisem antes.

---

## 7. Identidade visual

- Nome: **Cúpula**
- Tema escuro por padrão.
- Cores: paleta **Meia-Noite** (fundos pretos `#0b0b0c` / `#121214` / `#18181b`, texto `#ececee`, destaque azul escuro `#2f5fc4` nos botões e azul claro `#7aa2f7` para links e textos em destaque, erro `#f87171`). Definidas em `src/renderer/styles/global.css` como classes do Tailwind (`bg-fundo-chat`, `text-destaque-texto`…). Os componentes não usam cores fixas: toda cor nova entra no tema. *(Antes: Noite Âmbar, trocada em 2026-12-03.)*
- Logo e fonte: **a definir** (próprias, não copiadas do Discord).
