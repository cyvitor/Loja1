# Fanáticos Licenciados - Frontend

Loja de materiais esportivos (React + Vite).

## Estrutura

- **Sidebar:** Logo, pesquisa, menu por times (Bahia, Vitória, etc.), contato
- **Conteúdo:** Grid de produtos com imagem, nome, descrição, preço, botão adicionar ao carrinho
- **Tema:** Visual esportivo (fundo escuro, vermelho, dourado)
- **Config:** `src/config/settings.js` — URL do backend, proxy, chaves de storage (não versionado; use `settings.example.js` como base)

## Requisitos

- Node.js 18+
- Backend API rodando (fanaticos_backend)

## Instalação

```bash
npm install
```

## Configuração

1. **Arquivo de config:** O arquivo `src/config/settings.js` não é versionado. Copie o exemplo e ajuste:
   ```bash
   cp src/config/settings.example.js src/config/settings.js
   ```
   Depois edite `src/config/settings.js`:
   - `BACKEND_URL` — URL do backend (ex.: `http://172.16.56.200/fanaticos_backend`)
   - `USE_PROXY_IN_DEV` — `true` para usar proxy do Vite (evita CORS em dev)
   - Mantenha o proxy em `vite.config.js` consistente com `BACKEND_URL` (mesmo host/caminho)

2. **Imagens:** Veja a seção "Imagens" abaixo.

## Imagens

O Vite só serve arquivos estáticos que estão em `public/`. Há duas formas de organizar as imagens:

### Opção A — Pastas na raiz (atual)

Mantenha `images/` e `produtos_img/` na raiz do frontend (como hoje). Ao rodar `npm run dev`, o script `setup` copia essas pastas para `public/` antes de iniciar o Vite. Assim:
- `/images/logo.png` → `public/images/logo.png`
- `/produtos_img/123.jpg` → `public/produtos_img/123.jpg`

Vantagem: você mantém as imagens na raiz e o script faz a cópia automaticamente.

### Opção B — Diretamente em `public/`

Copie (ou mova) `images` e `produtos_img` para dentro de `public/`:

```
fanaticos_frontend/
├── public/
│   ├── images/        ← logo, favicon, etc.
│   └── produtos_img/  ← imagens dos produtos
```

Vantagem: sem script de cópia, estrutura mais simples. Nesse caso, remova `npm run setup` do comando `dev` em `package.json`.

## Executar

```bash
npm run dev
```

Abre em http://localhost:5173

## Build

### Build padrão (raiz do servidor)

```bash
npm run build
```

Arquivos em `dist/` para deploy na raiz do servidor (ex: `https://dominio.com/`).

### Build para subdiretório

Se a aplicação estiver em um subdiretório (ex: `/fanaticos/fanaticos_frontend/`), defina `VITE_BASE_PATH` antes do build:

**Windows (PowerShell):**
```powershell
$env:VITE_BASE_PATH="/fanaticos/fanaticos_frontend/"; npm run build
```

**Linux/Mac:**
```bash
VITE_BASE_PATH=/fanaticos/fanaticos_frontend/ npm run build
```

Ou crie um arquivo `.env` na raiz do projeto com:
```
VITE_BASE_PATH=/fanaticos/fanaticos_frontend/
```

Depois execute `npm run build` normalmente.

**Importante:** O `VITE_BASE_PATH` deve terminar com `/` e começar com `/` (caminho absoluto).

Arquivos em `dist/` para deploy no subdiretório especificado.

### Configuração do servidor web

Para que as rotas do React Router funcionem corretamente em produção, é necessário configurar o servidor web para redirecionar todas as requisições para `index.html` (exceto arquivos estáticos).

#### Apache (.htaccess)

O arquivo `.htaccess` já está incluído em `public/.htaccess` e será copiado automaticamente para `dist/` durante o build. Certifique-se de que o módulo `mod_rewrite` está habilitado no Apache.

Se o base path mudar, edite o arquivo `public/.htaccess` e ajuste o `RewriteBase`:

```apache
RewriteBase /fanaticos/fanaticos_frontend/
```

#### Nginx

Adicione a seguinte configuração no seu arquivo de configuração do Nginx (veja exemplo em `public/nginx.conf.example`):

```nginx
location /fanaticos/fanaticos_frontend/ {
    try_files $uri $uri/ /fanaticos/fanaticos_frontend/index.html;
}
```

**Importante:** Após fazer o deploy, certifique-se de que o arquivo `.htaccess` (Apache) ou a configuração do Nginx está ativa no servidor.
