# Loja1 — Fanáticos Licenciados

Sistema de **loja virtual** e **gestão de pedidos** para materiais esportivos. Inclui site para o comprador, área do cliente (cadastro/login por CNPJ) e painel administrativo com relatórios de vendas.

---

## Visão geral

| Componente | Tecnologia |
|------------|------------|
| **Backend** | PHP 7+ (API REST), MySQL/MariaDB, JWT para autenticação |
| **Frontend** | React 18, Vite 5, React Router 7 |

A API do backend recebe requisições **POST** com corpo **JSON**; o campo `action` define a operação. O frontend consome essa API e oferece interface para loja, área do cliente e painel admin.

---

## Estrutura do projeto

```
Loja1/
├── backend/                 # API PHP
│   ├── index.php            # Ponto de entrada único da API
│   ├── auth.php             # Autenticação (admin e cliente)
│   ├── jwt_helper.php       # Geração/validação de tokens JWT
│   ├── config.php           # Configuração (não versionar; usar config.example.php como base)
│   ├── config.example.php   # Exemplo de configuração
│   ├── loja1.sql            # Script SQL do banco de dados
│   ├── public/              # Raiz pública (se usar subpasta no servidor)
│   ├── ENDPOINTS.md         # Documentação dos endpoints da API
│   └── ESTRUTURA_E_FUNCIONAMENTO.md
├── frontend/                # Aplicação React (Vite)
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── vite.config.js
│   ├── .env.example
│   └── README.md            # Detalhes do frontend (build, imagens, base path)
├── FUNCIONALIDADES.md       # Descrição das funcionalidades (loja, cliente, admin, relatórios)
├── TUTORIAL_PAINEL_ADMINISTRATIVO.md  # Tutorial de uso do painel admin
└── README.md                # Este arquivo
```

---

## Requisitos

- **Backend:** PHP 7.4+ com extensões `json`, `pdo_mysql`, `mbstring`; servidor web (Apache/Nginx); MySQL ou MariaDB.
- **Frontend:** Node.js 18+ e npm.

---

## Instalação e configuração

### 1. Banco de dados

1. Crie um banco de dados (ex.: `fanatic3_bd`).
2. Importe o script: `backend/loja1.sql`.

### 2. Backend (API PHP)

1. Copie o arquivo de exemplo de configuração:
   ```bash
   cp backend/config.example.php backend/config.php
   ```
2. Edite `backend/config.php`:
   - `host`, `user`, `password`, `database` — conexão MySQL.
   - `JWT_SECRET` — chave secreta para JWT (em produção use variável de ambiente).
   - `UPLOAD_PATH` — caminho absoluto da pasta de upload de fotos dos produtos (ex.: pasta `produtos_img` do frontend).
   - `CORS_ALLOWED_ORIGINS` — URLs permitidas do frontend (ex.: `http://localhost:5173` em dev, domínio em produção).
3. Configure o servidor web para apontar a raiz da API para `backend/index.php` (ou `backend/public/index.php`, conforme sua estrutura).  
   **URL base da API:** ex. `https://seu-dominio/backend/index.php` ou `http://localhost/loja1/backend/index.php`.

### 3. Frontend (React + Vite)

1. Instale as dependências:
   ```bash
   cd frontend
   npm install
   ```
2. Crie o arquivo de configuração (não versionado) a partir do exemplo:
   ```bash
   cp frontend/src/config/settings.example.js frontend/src/config/settings.js
   ```
3. Configure a URL do backend em `frontend/src/config/settings.js`:
   - `BACKEND_URL` — URL completa da API (ex.: `https://seu-dominio/backend` ou `http://172.16.56.200/fanaticos_backend`).
   - `USE_PROXY_IN_DEV` — `true` para usar o proxy do Vite em desenvolvimento (evita CORS).
4. Se usar proxy em dev, ajuste em `frontend/vite.config.js` o `PROXY_TARGET` e `PROXY_PATH` para bater com o `BACKEND_URL`.
5. (Opcional) Crie `frontend/.env` a partir de `frontend/.env.example` se for usar `VITE_BASE_PATH` (ex.: aplicação em subdiretório).

Para organização de imagens (banners, fotos de produtos), veja a seção **Imagens** em `frontend/README.md`.

---

## Como executar

### Desenvolvimento

1. **Backend:** disponibilize a pasta `backend` via Apache/Nginx (ou use um servidor PHP embutido na pasta do backend, se for apenas para testes).
2. **Frontend:**
   ```bash
   cd frontend
   npm run dev
   ```
   Acesse em geral `http://localhost:5173`.

### Produção

1. **Backend:** faça deploy da pasta `backend` no servidor; garanta que `config.php` está preenchido e que a raiz da API está correta.
2. **Frontend:** gere o build e publique a pasta `dist`:
   ```bash
   cd frontend
   npm run build
   ```
   Se a aplicação ficar em subdiretório, use por exemplo:
   ```bash
   # Windows (PowerShell)
   $env:VITE_BASE_PATH="/fanaticos/frontend/"; npm run build
   ```
   Configure o servidor web (Apache `.htaccess` ou Nginx) para SPA: redirecionar rotas para `index.html`. Detalhes em `frontend/README.md`.

---

## Funcionalidades principais

- **Loja (site):** página inicial com banners e lançamentos; menu por time e categoria; busca; listagem de produtos; carrinho; checkout com validação de CNPJ; dados de contato da empresa.
- **Área do cliente:** cadastro e login por CNPJ/senha; dados cadastrais; troca de senha; lista e detalhe de pedidos; dados preenchidos no checkout quando logado.
- **Painel administrativo:** produtos (CRUD, foto, tags, ativar/desativar, disponibilidade); pedidos (lista, detalhe, finalizar); clientes (lista, busca, redefinir senha); times e categorias; dados de contato da empresa; alterar senha do admin.
- **Relatórios:** visão geral (últimos 6 meses); vendas e produtos por período; comparativo entre dois períodos.

Descrição completa em **[FUNCIONALIDADES.md](FUNCIONALIDADES.md)**. Uso do painel em **[TUTORIAL_PAINEL_ADMINISTRATIVO.md](TUTORIAL_PAINEL_ADMINISTRATIVO.md)**.

---

## Documentação adicional

| Arquivo | Conteúdo |
|---------|----------|
| [FUNCIONALIDADES.md](FUNCIONALIDADES.md) | Lista detalhada do que o sistema oferece (loja, cliente, admin, relatórios) |
| [TUTORIAL_PAINEL_ADMINISTRATIVO.md](TUTORIAL_PAINEL_ADMINISTRATIVO.md) | Passo a passo para usar o painel administrativo |
| [backend/ENDPOINTS.md](backend/ENDPOINTS.md) | Endpoints da API (actions, body, respostas) |
| [backend/ESTRUTURA_E_FUNCIONAMENTO.md](backend/ESTRUTURA_E_FUNCIONAMENTO.md) | Estrutura e funcionamento do backend |
| [frontend/README.md](frontend/README.md) | Configuração do frontend, build, imagens, base path, servidor web |

---

## Segurança

- Não versionar `backend/config.php` (credenciais e `JWT_SECRET`).
- Em produção: usar HTTPS, `JWT_SECRET` forte (variável de ambiente) e restringir `CORS_ALLOWED_ORIGINS` aos domínios do frontend.
