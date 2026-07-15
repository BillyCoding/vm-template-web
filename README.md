# Visual Template

Painel de gerenciamento para operação de restaurantes — focado em cadastro de cardápios, produtos, locais e periféricos (impressoras, catracas, etc.).

Aplicação web em **Next.js 16 + React 19 + TypeScript + Tailwind v4 + Zustand**, com arquitetura em camadas (Clean Architecture) e HTTP via Axios com interceptors, i18n e persistência local de preferências.

> **Status**: em desenvolvimento ativo.

---

## Sumário

- [Sobre o projeto](#sobre-o-projeto)
- [Arquitetura](#arquitetura)
- [Hierarquia de pastas](#hierarquia-de-pastas)
- [Funcionalidades](#funcionalidades)
- [Requisitos](#requisitos)
- [Configuração de ambiente](#configuração-de-ambiente)
- [Executar em desenvolvimento](#executar-em-desenvolvimento)
- [Build e execução (produção)](#build-e-execução-produção)
- [Scripts](#scripts)
- [Boas práticas / Notas](#boas-práticas--notas)
- [Link para documentação](#link-para-documentação)

---

## Sobre o projeto

O **Visual Template** centraliza o fluxo “da cozinha”:

- Visualização de **comandas e produção** em tempo real
- Integração com **periféricos** (ex.: impressoras, catracas,comandas)
- Gestão de **catracas** para controle de consumo
- Cadastros e consulta de **produtos**, **perguntas/modificadores** e **horários de trabalho**
- **Auditoria** de alterações.

A aplicação é client‑first (Next.js App Router, `output: 'standalone'`) e segue princípios de Clean Architecture para isolar regras de negócio de detalhes de infraestrutura.

---

## Arquitetura

Camadas (Clean Arch) mapeadas no código:

- **domain/**: entidades, tipos e **interfaces de repositório**. Ex.: `modules/*/domain/entities/*`, `.../domain/repositories/*`.
- **application/**: **use cases** (orquestram regras de negócio usando os repositórios). Mantém a aplicação independente de infraestrutura.
- **data/**: implementações concretas de **repositórios** que falam com a rede (Axios) e fazem **mapeamento DTO ↔ entidade**.
- **presentation/**: componentes/rotas (Next.js), páginas, **i18n**, stores de UI (**Zustand**), guards, layouts.
- **core/**: infraestrutura compartilhada (configs, env, HTTP clients e **interceptors**, **logger** e utilidades como `safeRequest`).

Fluxo típico: **page → use case (application) → repository (data) → HTTP client (core/infra) → API**. As dependências sempre apontam “para dentro” (presentation → application → domain). Infra (core) é detalhe trocável.

**HTTP/Interceptors**

- `authClient` (Auth) e `apiClient` (API principal) com:
  - `auth.request`: insere token no header
  - `refresh.response`: refresh automático do token ao expirar
  - `response.error`: tratamento unificado de erros

**Logger**

- `logger()` envia logs para `/api/logs` (via `sendBeacon` quando possível) e controla verbosidade com `NEXT_PUBLIC_HIDE_LOGGERS`.

**Estado/Persistência (UI)**

- `presentation/stores/useSettingsStore`: preferências (tema, idioma, empresa/loja) com **persist** do Zustand (`localStorage`).

---

## Hierarquia de pastas

Estrutura principal (resumo):

```
src/
  app/                      # Rotas/páginas (App Router)
    (public)/login/         # Login
    (private)/*             # Áreas autenticadas (commands, printers, ...)
    layout.tsx              # Layout raiz
  core/
    infra/
      env/                  # Leitura de env (window + process.env)
      http/                 # Axios clients + interceptors
      log/                  # logger + post-log
    types/                  # Tipos compartilhados (ex.: paginação)
    utils/                  # Utilidades (ex.: safeRequest)
  modules/
    auth|products|.../
      domain/               # Entidades + interfaces de repositório
      application/          # Use cases
      data/                 # Repositórios concretos (Axios)
      presentation/         # UI específica do módulo
  presentation/
    components|layouts|i18n|stores|utils  # UI e infra de apresentação
  shared/                   # Providers (tema/idioma), guards, hooks
public/
```

> Consulte os diretórios em `src/modules/` para ver os módulos disponíveis: `audit`, `auth`, `commands`, `printers`, `production`, `products`, `questions`, `tables`, `turnstiles`, `workinghours`.

---

## Funcionalidades

- **Autenticação** com refresh automático de token
- **Gerenciamento**: Gerenciamento de cardápios, menus, horários de funcionamento, produtos, locais de produção, impressoras, mesas, catracas e comandas.
- **Auditoria**: controle de modificações no dados.
- **Preferências de UI**: tema (light/dark), idioma (i18n), empresa/loja persistidos
- **Logs**: Salvamento de logs local no servidor de hospedagem.

> Padrões de lista (tabelas) e paginação tipados em `src/core/types`.

---

## Requisitos

- **Node.js 18.20+**
- **pnpm** 9+
- (Opcional) **nvm** para fixar versão do Node

---

## Configuração de ambiente

Crie um `{{PROJECT_NAME}}.conf` na pasta `[VMIX_HOME]/config`:

```bash
# Auth service
NEXT_PUBLIC_VM_AUTH_URL=http://localhost:5037

# API principal
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000

# Comportamentos de UI
NEXT_PUBLIC_DEMO_MODE=false
NEXT_PUBLIC_HIDE_LOGGERS=false
```

> Em runtime, as variáveis serão injetadas no `window` (chaves idênticas), lidas por `core/infra/env/env.ts`.

---

## Executar em desenvolvimento

```bash
pnpm install
pnpm dev
```

O dev server sobe em `http://localhost:3000` (por padrão do Next). Certifique‑se de que os serviços de **Auth** e **API** referenciados nas envs estejam acessíveis.

---

## Build e execução (produção)

1. Build:

```bash
pnpm build
```

2. Start (Node):

```bash
pnpm start
```

O projeto usa `output: 'standalone'` (Next 16), permitindo deploy com a pasta `.next/standalone`.

> **Observação**: o script `build` atual contém passos **Windows‑only** (uso de `xcopy` e criação de pasta de logs). Em ambientes Linux/macOS, faça a cópia equivalente manualmente, se necessário:
>
> ```bash
> # Exemplo (bash):
> cp -r public .next/standalone/public || true
> mkdir -p .next/{{PROJECT_NAME}}/logs || true
> ```

### Docker (opcional)

> Não há `Dockerfile` incluso. Se desejar, uma imagem mínima pode copiar `.next/standalone` e `public/` e rodar `node server.js` conforme guia de standalone do Next.

---

## Scripts

- `pnpm dev` — desenvolvimento
- `pnpm build` — build de produção (standalone)
- `pnpm start` — executa build

---

## Boas práticas / Notas

- Use **use cases** em `application/` nas páginas; **não** chame Axios direto da camada de UI.
- Repositórios concretos devem viver em `data/` e depender apenas de **interfaces** de `domain/`.
- Centralize chamadas HTTP em `core/infra/http` para herdar interceptors/logs.
- Utilize `safeRequest` para padronizar logs de sucesso/erro e medir duração das operações.
- Tipos de paginação e tabelas: `src/core/types/pagination.ts` e `table.ts`.
- Preferências persistidas (tema/idioma/empresa/loja): `presentation/stores/useSettingsStore`.

---

## Link para documentação

A documentação viva do projeto está (ou estará) centralizada em **Wiki.js**:

- **Portal da Wiki**: _[https://wiki.visualmix.com/visual-template/](http://172.16.115.91/pt-br/equipes/inova%C3%A7%C3%A3o/sistemas/visual-template/)_

---

### Créditos

- Autor original: `Gustavo Rocha` (package.json)
- Stack: Next.js 16, React 19, Tailwind v4, TypeScript, Axios, Zustand, Radix UI, shadcn/ui
