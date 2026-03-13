# Esqueleto do Backend – Estrutura e Funcionamento

Este documento descreve a **estrutura, convenções e fluxo** deste backend para que possa ser usado como **prompt ou molde** na geração de outros backends no mesmo padrão (por exemplo, via IA).

---

## 1. Visão geral

- **Stack:** PHP puro (sem framework). Banco MySQL via **mysqli**.
- **API:** **Single entry point** — uma única URL recebe **POST** com corpo JSON. O campo **`action`** no JSON define qual operação executar (roteamento por ação).
- **Autenticação:** JWT (Bearer no header `Authorization` ou fallback em `X-Auth-Token`). Ações administrativas exigem usuário com `root = 1`.
- **Respostas:** Sempre **JSON** e **Content-Type: application/json**. Códigos HTTP padronizados (200, 400, 401, 403, 404, 500).

---

## 2. Estrutura de arquivos

```
backend/
├── index.php          # Ponto de entrada único: CORS, roteamento por action, switch de casos
├── config.php        # Configuração (DB, opções) — retorna array
├── auth.php          # Autenticação, DB, require_auth(), require_root(), hash legado
├── jwt_helper.php    # Funções JWT (encode/decode) — sem dependência externa
├── ENDPOINTS.md      # Documentação dos endpoints (actions e payloads)
├── ESTRUTURA_E_FUNCIONAMENTO.md  # Este arquivo (esqueleto para prompt)
├── logs/             # Logs de requisição/resposta (opcional, via config)
└── public/
    └── index.php     # Opcional (ex.: health check em texto)
```

**Convenções:**
- Toda a lógica de API está no **index.php** principal; **auth.php** e **jwt_helper.php** são incluídos e fornecem funções globais.
- **config.php** retorna um array (ex.: host, user, password, database, charset, REQUEST_LOGS).
- Não há separação em controllers por entidade: um único **switch ($action)** no index.php.

---

## 3. Ponto de entrada (index.php) — fluxo

1. **CORS**
   - Definir `Access-Control-Allow-Origin` (lista de origens permitidas ou `*`).
   - Headers: `Content-Type`, `Authorization`, `X-Auth-Token`, `X-Requested-With`.
   - Métodos: `POST`, `OPTIONS`.
   - Para `OPTIONS`, responder 200 e encerrar (preflight).

2. **Content-Type**
   - `header('Content-Type: application/json');`

3. **Inclusão do módulo de auth**
   - `require_once __DIR__ . '/auth.php';` (auth.php já carrega config e jwt_helper).

4. **Leitura do input**
   - `$raw_input = file_get_contents('php://input');`
   - `$input = json_decode($raw_input, true);`
   - `$action = $input['action'] ?? null;`

5. **Log de requisição (opcional)**
   - Se config tiver `REQUEST_LOGS => true`, usar `register_shutdown_function` para:
     - Capturar toda a saída (ob_start/ob_get_clean).
     - Escrever em `logs/request_YYYY-MM-DD.log`: timestamp, body da requisição, body da resposta.

6. **Validação de método e action**
   - Se não for `POST` ou `action` estiver vazio → **400** com `{ "error": "Requisição deve ser POST com campo action" }`.

7. **Roteamento**
   - `switch ($action) { case 'action_name': ... break; default: 404; }`
   - Cada `case` trata uma ação: validação de parâmetros, chamada a `require_auth()` ou `require_root()`, acesso ao DB, resposta JSON.

8. **Resposta padrão para ação inexistente**
   - **404** e `{ "error": "Ação não encontrada" }`.

---

## 4. Configuração (config.php)

- Arquivo que **retorna um array** com:
  - **Banco:** `host`, `user`, `password`, `database`, `charset`.
  - **Opções:** por exemplo `REQUEST_LOGS` (boolean) para ativar log de request/response.
- Uso: `$cfg = require __DIR__ . '/config.php';`
- **Não** commitar credenciais em repositório público; usar `.env` ou config por ambiente em produção.

---

## 5. Autenticação e autorização (auth.php)

- **get_db():** abre conexão mysqli a partir de config; em erro, envia 500 JSON e termina. Define charset.
- **authenticate($login, $senha):** consulta usuário por login/senha (senha no formato legado, se houver). Retorna linha do usuário **sem** o campo senha, ou `false`.
- **hash_password_legacy($senha):** compatibilidade com sistema legado (ex.: base64(sha1)); usar em inserção/atualização de senha.
- **require_auth():** lê token do header `Authorization` (Bearer) ou `X-Auth-Token`; decodifica JWT; se inválido ou sem `id_usuario`, envia 401 e termina. **Retorna o payload do JWT** para uso nos cases.
- **require_root():** chama `require_auth()` e verifica se o usuário tem `root = 1` no banco; senão, 403 `{ "error": "Acesso negado" }`. Usado em todas as ações administrativas.
- **get_user_by_id($id):** auxiliar para buscar usuário por ID (sem senha).

---

## 6. JWT (jwt_helper.php)

- Funções puras, sem Composer:
  - **jwt_encode($payload, $key, $alg):** gera token (ex.: HS256).
  - **jwt_decode($jwt, $key, $alg):** valida e retorna payload ou `false`.
- Chave fixa no código ou vinda de config (ex.: `redect_secret`). Em produção, usar variável de ambiente.
- Payload típico no login: `id_usuario`, `nome`, `login`, `iat`, `exp` (ex.: exp = now + 3600).

---

## 7. Padrões de ações no switch

### 7.0 Endpoint de teste — criação e funcionamento

O endpoint de teste serve para validar se o backend está no ar e se o fluxo (CORS, POST, JSON, roteamento) funciona sem depender de banco ou autenticação.

**Opção 1 — Action na API (recomendado):**

- **Action:** `halloworld` (ou `ping` / `health`).
- **Método:** POST (igual às demais ações).
- **Body:** `{ "action": "halloworld" }`.
- **Autenticação:** nenhuma (ação pública).
- **Resposta:** 200, `{ "message": "hello world" }`.

**Implementação no switch (index.php):**

```php
case 'halloworld':
    echo json_encode(['message' => 'hello world']);
    break;
```

Coloque esse `case` no início do `switch`, antes de `login`. Assim o primeiro teste pode ser: POST na URL do backend com body `{"action":"halloworld"}` e verificar se a resposta é JSON com `message: "hello world"`.

**Opção 2 — Arquivo público em texto (health check simples):**

Para checagem rápida sem enviar JSON (ex.: monitoramento ou browser direto), pode existir um segundo ponto de entrada em texto puro:

- **Arquivo:** `public/index.php`.
- **Conteúdo:** responder em `text/plain` com uma mensagem fixa (ex.: `hello world`), sem passar pelo auth nem pelo switch.

Exemplo de `public/index.php`:

```php
<?php
header('Content-Type: text/plain');
echo "hello world";
```

- **Uso:** GET (ou qualquer método) em `https://seu-dominio/backend/public/` (ou como o servidor estiver configurado) para confirmar que o PHP responde. Não substitui o teste da API; complementa (health check “está vivo” vs “API e roteamento OK”).

**Resumo:** No molde, incluir sempre a action de teste (`halloworld`) no switch; o `public/index.php` é opcional e útil para health check em texto.

---

### 7.1 Ações públicas (sem token)
- Ex.: `halloworld`, `login`.
- **login:** recebe `login` e `senha`; chama `authenticate()`; se OK, gera JWT e retorna `{ "token": "...", "user": { ... } }`; senão 401 com mensagem de erro.

### 7.2 Ações autenticadas (exigem JWT)
- Primeira linha do case: `$payload = require_auth();`
- Em seguida: obter `get_db()`, montar query a partir de `$input`, executar, responder JSON (lista ou objeto).

### 7.3 Ações administrativas (exigem root)
- Primeira linha: `require_root();` (ou `$payload = require_root();`).
- Depois: CRUD com filtros opcionais (id, nome, status, etc.) e validação de campos obrigatórios.

### 7.4 Padrão de resposta
- **Sucesso:** 200, corpo em JSON (array, objeto ou `{ "success": true, "id": ... }`).
- **Erro de validação:** 400, `{ "error": "mensagem" }`.
- **Não autenticado:** 401, `{ "error": "..." }`.
- **Sem permissão:** 403, `{ "error": "Acesso negado" }`.
- **Recurso não encontrado:** 404, `{ "error": "..." }`.
- **Erro de servidor/DB:** 500, `{ "error": "..." }` (opcionalmente `sql_error` em desenvolvimento).

---

## 8. Padrões de CRUD no switch

Para entidades administrativas (ex.: Lojas, Fornecedores, Usuários):

- **Listar (list):** `admin_entidade_list` — filtros opcionais no `$input` (id, nome, status). Montar `WHERE` dinâmico, `ORDER BY`, retornar array de linhas.
- **Buscar um (get):** `admin_entidade_get` — recebe id; se não existir, 404; senão retornar objeto (e relações se necessário, ex.: lojas do usuário).
- **Inserir/Atualizar (save):** `admin_entidade_save` — se id presente e > 0, UPDATE; senão INSERT. Validar campos obrigatórios (400), unicidade (login/nome) quando aplicável, e regras de negócio (ex.: usuário não-root deve ter ao menos uma loja). Em update, senha vazia = manter a atual.

Nomenclatura sugerida: `admin_<recurso>_list`, `admin_<recurso>_get`, `admin_<recurso>_save`, e quando necessário `admin_<recurso>_set_<relação>` (ex.: definir lojas de acesso).

---

## 9. Banco de dados

- Acesso sempre via **get_db()** (mysqli). Não manter conexão global; obter no início de cada case que precisar.
- Escapamento: usar `$mysqli->real_escape_string()` para strings vindas do usuário; inteiros com `intval()`, decimais com `floatval()` ou tratamento explícito de vírgula/ponto.
- Queries: escritas em SQL puro no index.php (sem ORM). Para projetos maiores, considerar extrair para funções em arquivos separados (ex.: `repositories/` ou `queries/`).

---

## 10. Segurança (checklist no molde)

- CORS: restringir origens em produção.
- Autenticação: todas as ações sensíveis atrás de `require_auth()` ou `require_root()`.
- Input: validar e escapar sempre; nunca concatenar input bruto em SQL.
- Senha: armazenar com hash (no molde atual, hash legado; ideal migrar para password_hash/password_verify).
- JWT: chave forte e preferencialmente em variável de ambiente; expiração curta (ex.: 1h).
- Logs: se `REQUEST_LOGS` incluir corpo da requisição, não usar em produção com dados sensíveis ou desativar.

---

## 11. Uso como prompt para gerar outro backend

Ao pedir para uma IA gerar um backend “no mesmo molde” que este, use um prompt como o abaixo (pode colar este documento inteiro ou o resumo).

---

### Texto sugerido para o prompt

```
Preciso de um backend API em PHP (sem framework) no seguinte molde:

1) **Ponto de entrada único:** um único arquivo index.php que recebe apenas POST. O corpo da requisição é JSON e deve conter o campo "action", que define a operação (roteamento por action em um switch).

2) **Estrutura de arquivos:**
   - index.php: CORS (origens permitidas, OPTIONS, headers), Content-Type JSON, leitura do body (php://input), validação de POST + action, register_shutdown_function para log opcional de request/response, switch($action) com cases para cada ação.
   - config.php: retorna array com configuração do banco (host, user, password, database, charset) e opções (ex.: REQUEST_LOGS).
   - auth.php: get_db() (mysqli a partir de config), authenticate(login, senha), require_auth() (JWT no header Authorization ou X-Auth-Token, retorna payload), require_root() (exige usuário com root=1), e se houver sistema legado, hash_password_legacy().
   - jwt_helper.php: jwt_encode e jwt_decode sem dependências externas (HS256).

3) **Endpoint de teste:** Incluir action pública "halloworld" (ou "ping") que recebe POST com body `{"action":"halloworld"}` e responde 200 com `{"message":"hello world"}`. Opcional: arquivo public/index.php com Content-Type text/plain e mensagem fixa para health check em GET.

4) **Autenticação:** Login via action "login" com login/senha; resposta com token JWT e objeto user. Demais ações (exceto as públicas) devem chamar require_auth() ou require_root() no início do case.

5) **Respostas:** Sempre JSON. Códigos: 200 sucesso, 400 validação, 401 não autenticado, 403 sem permissão, 404 não encontrado, 500 erro servidor. Corpo de erro: { "error": "mensagem" }.

6) **CRUD administrativo:** Para cada entidade de configuração, implementar actions: admin_<recurso>_list (filtros opcionais), admin_<recurso>_get (por id), admin_<recurso>_save (insert/update por id). Ações admin devem chamar require_root().

7) **Banco:** MySQL via mysqli; get_db() em auth.php; escapamento com real_escape_string e intval/floatval; sem ORM.

8) **Documentação:** Manter um ENDPOINTS.md com lista de actions, body de exemplo e headers (Authorization) e um ESTRUTURA_E_FUNCIONAMENTO.md descrevendo este esqueleto para reutilização como prompt.

Gere o backend para o domínio [DESCREVER AQUI: entidades, regras de negócio, ações públicas vs autenticadas vs admin].
```

---

Substitua a última linha pela descrição do seu domínio (entidades, tabelas, quais ações são públicas, quais exigem root, etc.). Com isso, a IA terá o “esqueleto” deste backend e poderá replicar a estrutura em outro projeto.
