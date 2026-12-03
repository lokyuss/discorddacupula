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
| Voz/vídeo (futuro) | **LiveKit** | Chamadas de voz e vídeo sem montar servidor de mídia |

Gerenciador de pacotes: **npm**. Versão do Node: **LTS atual**.

---

## 2. Etapas

Cada etapa só começa quando a anterior estiver funcionando e no `main`.

- [ ] **Etapa 0 — Preparação**: Git, Node LTS, VS Code e Claude Code instalados nos dois PCs; ambos com acesso ao repositório e ao projeto Supabase.
- [x] **Etapa 1 — Esqueleto**: projeto Electron + React + TS + Tailwind rodando; janela com o layout fixo (barra de servidores, lista de canais, área de chat, lista de membros), ainda sem dados reais.
- [ ] **Etapa 2 — Contas**: cadastro, login e logout (Supabase Auth); perfil com nome e avatar.
- [ ] **Etapa 3 — Servidores e canais**: criar servidor, convidar por link/código, entrar, criar canais de texto.
- [ ] **Etapa 4 — Chat em tempo real**: enviar e receber mensagens ao vivo (Supabase Realtime), histórico com rolagem.
- [ ] **Etapa 5 — Social**: lista de membros, status online/ausente, amigos e mensagens diretas.
- [ ] **Etapa 6 — Mensagens ricas**: imagens e arquivos, reações com emoji, editar/apagar, menções (@).
- [ ] **Etapa 7 — Voz e vídeo**: canais de voz com LiveKit, mutar, compartilhar tela.
- [ ] **Etapa 8 — Distribuição**: instalador para Windows, ícone, atualização automática.
- [ ] *(Futuro distante)* versão para celular.

A divisão de quem faz cada parte será decidida quando a etapa começar e anotada aqui:

| Etapa | Responsável |
|---|---|
| 1 | a definir |

---

## 3. Estrutura de pastas (planejada)

```
cupula/
├── PLANO.md            ← este arquivo
├── CLAUDE.md           ← regras curtas para o Claude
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

## 4. Padrões de código

- TypeScript sempre; evitar `any`.
- Componentes React em funções, um por arquivo, nome em `PascalCase` (`ListaDeCanais.tsx`).
- Nomes de variáveis e funções em `camelCase`. Pode ser em português ou inglês, mas **o mesmo idioma no arquivo inteiro**.
- Toda mudança no banco vai em uma migration em `supabase/migrations/`, nunca só pelo painel.
- Chaves secretas **nunca** vão para o GitHub: ficam no `.env` (que está no `.gitignore`). Só a chave pública (`anon`) do Supabase vai no app.
- Segurança do banco com **RLS (Row Level Security)** ativado em todas as tabelas.

---

## 5. Como trabalhamos juntos

1. Antes de começar: `git pull` no `main`.
2. Crie uma branch para a tarefa: `git checkout -b etapa1-layout` (nome curto e claro).
3. Faça commits pequenos com mensagens em português: `adiciona barra de servidores`.
4. Quando funcionar, envie (`git push`) e abra um **Pull Request**.
5. O outro dá uma olhada e aprova; depois faz o merge no `main`.
6. Ninguém faz commit direto no `main`.
7. Ao terminar uma etapa, marque o `[x]` neste arquivo.

**Para não pisar no pé um do outro:** evitem mexer nos mesmos arquivos ao mesmo tempo. Se precisarem, avisem antes.

---

## 6. Identidade visual

- Nome: **Cúpula**
- Tema escuro por padrão.
- Cores, logo e fonte: **a definir** (próprias, não copiadas do Discord).
