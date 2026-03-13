# Endpoints da API Fanáticos

A API utiliza **POST** com corpo **JSON**. O campo `action` define a operação.

**URL base:** `https://seu-dominio/backend/index.php`

**Headers:**
- `Content-Type: application/json`
- `Authorization: Bearer {token}` (ações autenticadas)
- `X-Auth-Token: {token}` (alternativa ao Bearer)

---

## Ações Públicas (sem autenticação)

### halloworld
Teste de conectividade.

**Body:**
```json
{"action": "halloworld"}
```

**Resposta:** `200` - `{"message": "hello world"}`

---

### login
Login de administrador.

**Body:**
```json
{
  "action": "login",
  "login": "admin",
  "senha": "sua_senha"
}
```

**Resposta:** `200` - `{"token": "...", "user": {"id_usuario": 1, "login": "admin", ...}}`

**Erro:** `401` - `{"error": "Usuário ou senha inválidos"}`

---

### produtos_list
Lista produtos disponíveis na loja (status=1, disponivel=1).

**Body:**
```json
{
  "action": "produtos_list",
  "id_time": 0,
  "id_cat": 0,
  "busca": "",
  "limit": 50,
  "offset": 0
}
```

**Resposta:** `200` - Array de produtos

---

### produtos_get
Busca produto por ID.

**Body:**
```json
{"action": "produtos_get", "id": 37}
```

---

### categorias_list
Lista categorias de produtos.

**Body:**
```json
{"action": "categorias_list"}
```

---

### times_list
Lista times (Bahia, Vitória, etc.).

**Body:**
```json
{"action": "times_list"}
```

---

### menu_ativo
Retorna apenas times/categorias que têm produtos disponíveis (status=1, disponivel=1). Usado no menu lateral para exibir somente opções ativas.

**Body:**
```json
{"action": "menu_ativo"}
```

**Resposta:** `200` - Array `[{ id_time, nome, categorias: [{ id_cat, cat_name }] }, ...]`

---

### dados_empresa
Retorna dados da empresa (nome, email, telefone, endereço) para exibir na sidebar/rodapé da loja. **Público (sem autenticação).**

**Body:**
```json
{"action": "dados_empresa"}
```

**Resposta:** `200` - `{"nome": "...", "email": "...", "tel": "...", "end": "..."}` (campos vazios se não houver registro em `dados_empresa` id=1)

**Teste com curl (Linux):**
```bash
curl -s -X POST 'http://SEU_SERVIDOR/fanaticos_backend/index.php' \
  -H 'Content-Type: application/json' \
  -d '{"action":"dados_empresa"}'
```

---

### carrinho_get
Obtém itens do carrinho identificado por `id_externo`.

**Body:**
```json
{"action": "carrinho_get", "id_externo": "06022026143000"}
```

**Resposta:** `200` - `{"itens": [...], "total_itens": N, "total_valor": X}`

---

### carrinho_add
Adiciona item ao carrinho.

**Body:**
```json
{
  "action": "carrinho_add",
  "id_externo": "06022026143000",
  "id_item": 37,
  "quant": 2
}
```

---

### carrinho_remove_item
Remove item do carrinho. Use **id_pedido_item** (id da linha em `pedidos_itens`, retornado em `carrinho_get` como `id`) para remover a linha exata, ou **id_item** (id do produto) para remover uma unidade.

**Body (por linha):**
```json
{
  "action": "carrinho_remove_item",
  "id_externo": "06022026143000",
  "id_pedido_item": 123
}
```

**Body (por produto):**
```json
{
  "action": "carrinho_remove_item",
  "id_externo": "06022026143000",
  "id_item": 37
}
```

---

### carrinho_update_item
Atualiza a quantidade de um item do carrinho. `id_pedido_item` é o id da linha em `pedidos_itens` (retornado em `carrinho_get` como `id`). Se `quant` for 0 ou menos, o item é removido.

**Body:**
```json
{
  "action": "carrinho_update_item",
  "id_externo": "06022026143000",
  "id_pedido_item": 123,
  "quant": 3
}
```

**Resposta:** `200` - `{"success": true}`

---

### pedido_finalizar
Finaliza o pedido (checkout). Cria/atualiza cliente e fecha o pedido.

**Body:**
```json
{
  "action": "pedido_finalizar",
  "id_externo": "06022026143000",
  "nome": "Empresa XYZ",
  "cnpj": "12345678000199",
  "email": "email@empresa.com",
  "tel": "7133334444",
  "end": "Endereço completo"
}
```

**Resposta:** `200` - `{"success": true, "id_pedido": 123}`

---

## Ações de Cliente (área do cliente)

O login de **cliente** usa tabelas diferentes do login de **administrador**:
- **Admin:** tabela `usuario` (login/senha) — painel em `ssa/`
- **Cliente:** tabelas `clientes` + `clientes_pass` (CNPJ/senha) — área em `ac_login.php`, `ac_area_logada.php`

### cliente_login
Login do cliente (CNPJ + senha). Retorna token JWT com `tipo: "cliente"`.

**Body:**
```json
{
  "action": "cliente_login",
  "cnpj": "12345678000199",
  "senha": "sua_senha"
}
```

**Resposta:** `200` - `{"token": "...", "cliente": {"id": 10, "nome": "...", "cnpj": "...", ...}}`

**Erro:** `401` - `{"error": "CNPJ ou senha inválidos"}`

---

### cliente_cadastrar
Cadastra novo cliente e cria senha de acesso. Se o CNPJ já existir em `clientes` mas não tiver registro em `clientes_pass`, cria a senha. Senha padrão se não informada: `fanaticosbahia`.

**Body:**
```json
{
  "action": "cliente_cadastrar",
  "nome": "Empresa XYZ Ltda",
  "cnpj": "12345678000199",
  "email": "contato@empresa.com",
  "tel": "7133334444",
  "end": "Endereço completo",
  "senha": "fanaticosbahia"
}
```

**Resposta:** `200` - `{"success": true, "id_cliente": 10, "mensagem": "Cadastro realizado..."}`

**Erro:** `400` - CNPJ inválido, e-mail inválido, ou cadastro já existe

---

## Ações de Cliente (exigem token JWT de cliente)

Todas as ações abaixo exigem header `Authorization: Bearer {token}` com JWT retornado por `cliente_login` (payload contém `tipo: "cliente"` e `id_cliente`).

### cliente_perfil
Obtém dados do cliente logado.

**Body:**
```json
{"action": "cliente_perfil"}
```

**Resposta:** `200` - `{"id": 10, "nome": "...", "cnpj": "...", "tel": "...", "email": "...", "end": "..."}`

---

### cliente_pedidos_list
Lista pedidos do cliente logado.

**Body:**
```json
{
  "action": "cliente_pedidos_list",
  "limit": 50,
  "offset": 0
}
```

**Resposta:** `200` - Array de pedidos `[{"id": 123, "status_nome": "Fechado", "datahora": "..."}, ...]`

---

### cliente_pedido_get
Obtém detalhes de um pedido do cliente (apenas pedidos pertencentes ao cliente logado).

**Body:**
```json
{"action": "cliente_pedido_get", "id": 123}
```

**Resposta:** `200` - Objeto com dados do pedido, cliente e itens `{"id": 123, "itens": [...], "total": 150.00, ...}`

**Erro:** `404` - Pedido não encontrado ou não pertence ao cliente

---

### cliente_alterar_senha
Altera a senha do cliente logado.

**Body:**
```json
{
  "action": "cliente_alterar_senha",
  "senha_atual": "senha_atual",
  "senha_nova": "nova_senha",
  "senha_confirmar": "nova_senha"
}
```

**Resposta:** `200` - `{"success": true}`

**Erro:** `400` - Campos vazios, senhas não conferem ou senha atual incorreta

---

## Ações Administrativas (exigem token JWT de admin)

Todas as ações abaixo exigem header `Authorization: Bearer {token}` com JWT válido de usuário com `acesslvl=1`.

### admin_produtos_list
Lista produtos (admin) com filtros.

**Body:**
```json
{
  "action": "admin_produtos_list",
  "id_time": 0,
  "id_cat": 0,
  "status": -1,
  "disponivel": -1,
  "busca": "",
  "limit": 50,
  "offset": 0
}
```

---

### admin_produtos_get
Busca produto por ID (admin).

**Body:**
```json
{"action": "admin_produtos_get", "id": 37}
```

---

### admin_produtos_save
Insere ou atualiza produto. Aceita upload de foto via `foto_base64` (data URL ou base64 puro) e `foto_ext` (jpg, jpeg, png, bmp). A foto é salva em `produtos_img/` conforme `UPLOAD_PATH` em config.

**Body (novo):**
```json
{
  "action": "admin_produtos_save",
  "nome": "Nome do Produto",
  "desc": "Descrição",
  "tags": "",
  "valor": 25.90,
  "id_time": 1,
  "id_cat": 2,
  "foto_base64": "data:image/jpeg;base64,...",
  "foto_ext": "jpg"
}
```

**Body (atualizar):** incluir `"id": 37`

---

### admin_produtos_toggle_status
Alterna o **status** do produto (visível/oculto). Equivalente ao legado `lista_produtos.php?a=mo&id=X`.  
- `status=1`: produto **visível** na listagem admin e, se disponível, na loja.  
- `status=0`: produto **oculto**.

**Body:**
```json
{"action": "admin_produtos_toggle_status", "id": 37}
```

**Resposta:** `200` - `{"success": true, "status": 0}` ou `{"status": 1}`

---

### admin_produtos_toggle_disponivel
Alterna a **disponibilidade** do produto para venda. Equivalente ao legado `lista_produtos.php?a=disp&id=X`.  
- `disponivel=1`: **sim** – pode ser vendido (desde que status=1 e status_2=1 ou id_cat=0).  
- `disponivel=0`: **não** – não aparece na loja.

**Body:**
```json
{"action": "admin_produtos_toggle_disponivel", "id": 37}
```

**Resposta:** `200` - `{"success": true, "disponivel": 0}` ou `{"disponivel": 1}`

---

### admin_produtos_delete
Soft delete (status=0, status_2=0).

**Body:**
```json
{"action": "admin_produtos_delete", "id": 37}
```

---

### admin_pedidos_list
Lista pedidos.

**Body:**
```json
{
  "action": "admin_pedidos_list",
  "id_status": 0,
  "limit": 50,
  "offset": 0
}
```

---

### admin_pedidos_get
Obtém detalhes do pedido (cliente + itens).

**Body:**
```json
{"action": "admin_pedidos_get", "id": 123}
```

---

### admin_pedidos_finalizar
Muda status do pedido para Finalizado (3).

**Body:**
```json
{"action": "admin_pedidos_finalizar", "id": 123}
```

---

### admin_bi_relatorios
Retorna dados agregados para o dashboard de BI: vendas por mês (últimos **6 meses**), pedidos por status e produtos mais vendidos nos últimos 6 meses.  
**Vendas** = pedidos com **id_status 2 (Fechado)** ou **3 (Finalizado)**.

**Body:**
```json
{"action": "admin_bi_relatorios"}
```

**Resposta:** `200` - Objeto com três listas:
- **vendas_por_mes**: `[{ ano, mes, total_pedidos, valor_total }, ...]` — sempre 6 entradas (um por mês); valor 0 quando não houver vendas.
- **pedidos_por_status**: `[{ id_status, nome, quantidade }, ...]`.
- **produtos_mais_vendidos**: `[{ id, nome, quantidade, valor_total }, ...]` — top 10 nos últimos 6 meses (id_status 2 ou 3).

---

### admin_bi_diagnostico
*(Opcional)* Retorna contagem de pedidos por status e uma amostra de datas (últimos 5 pedidos) para conferência no banco. Não recebe parâmetros.

**Body:** `{"action": "admin_bi_diagnostico"}`

**Resposta:** `200` - `{ por_status: [{ id_status, nome, qtd }], amostra_datahora: [{ id, id_status, datahora }], total_pedidos: N }`

---

### admin_bi_vendas_periodo
Vendas por mês e totais em um período definido (filtro por data). Considera **id_status 2 ou 3** (Fechado/Finalizado).

**Body:**
```json
{
  "action": "admin_bi_vendas_periodo",
  "data_inicio": "2025-01-01",
  "data_fim": "2025-12-31"
}
```

**Resposta:** `200` - `{ vendas_por_mes: [...], total_pedidos: N, valor_total: X }`

---

### admin_bi_produtos_periodo
Produtos mais vendidos em um período (filtro por data). Até 20 produtos. Considera **id_status 2 ou 3**.

**Body:**
```json
{
  "action": "admin_bi_produtos_periodo",
  "data_inicio": "2025-01-01",
  "data_fim": "2025-12-31"
}
```

**Resposta:** `200` - `{ produtos_mais_vendidos: [...] }`

---

### admin_bi_comparativo
Comparativo entre dois períodos: totais de pedidos, faturamento e top 10 produtos de cada período. Considera **id_status 2 ou 3** em cada período.

**Body:**
```json
{
  "action": "admin_bi_comparativo",
  "data_inicio_1": "2025-01-01",
  "data_fim_1": "2025-01-31",
  "data_inicio_2": "2025-02-01",
  "data_fim_2": "2025-02-28"
}
```

**Resposta:** `200` - `{ periodo_1: { total_pedidos, valor_total, produtos_mais_vendidos }, periodo_2: { ... } }`

---

### admin_categorias_list
Lista categorias.

**Body:**
```json
{"action": "admin_categorias_list"}
```

---

### admin_categorias_save
Insere ou atualiza categoria.

**Body:**
```json
{
  "action": "admin_categorias_save",
  "id_cat": 0,
  "cat_name": "Camisas",
  "cat_pai": 0
}
```

---

### admin_times_list
Lista times.

**Body:**
```json
{"action": "admin_times_list"}
```

---

### admin_times_save
Insere ou atualiza time.

**Body:**
```json
{
  "action": "admin_times_save",
  "id_time": 0,
  "nome": "Bahia"
}
```

---

### admin_clientes_list
Lista clientes com filtro opcional.

**Body:**
```json
{
  "action": "admin_clientes_list",
  "busca": "",
  "limit": 50,
  "offset": 0
}
```

---

### admin_clientes_get
Busca cliente por ID.

**Body:**
```json
{"action": "admin_clientes_get", "id": 10}
```

---

### admin_clientes_reset_senha
Altera a senha do cliente para a senha padrão `fanaticosbahia`. Usado pelo admin para resetar acesso do cliente.

**Body:**
```json
{"action": "admin_clientes_reset_senha", "id_cliente": 10}
```

**Resposta:** `200` - `{"success": true, "mensagem": "Senha alterada para: fanaticosbahia"}`

**Erro:** `400` - Cliente não possui cadastro de senha em `clientes_pass`

---

### admin_dados_empresa_get
Obtém dados da empresa (nome, email, tel, end).

**Body:**
```json
{"action": "admin_dados_empresa_get"}
```

---

### admin_dados_empresa_save
Atualiza dados da empresa, incluindo `nome` (marca/razão social exibida no frontend).

**Body:**
```json
{
  "action": "admin_dados_empresa_save",
  "nome": "Fanaticos Licenciados",
  "email": "contato@empresa.com",
  "tel": "7133334444",
  "end": "Endereço"
}
```

---

### admin_alterar_senha
Altera a senha do usuário admin logado. Exige token JWT de admin.

**Body:**
```json
{
  "action": "admin_alterar_senha",
  "senha_atual": "senha_atual",
  "senha_nova": "nova_senha",
  "senha_confirmar": "nova_senha"
}
```

**Resposta:** `200` - `{"success": true}`

---

## Códigos HTTP

| Código | Significado |
|--------|-------------|
| 200 | Sucesso |
| 400 | Erro de validação |
| 401 | Não autenticado (token inválido ou ausente) |
| 403 | Acesso negado (usuário sem permissão admin) |
| 404 | Recurso não encontrado |
| 500 | Erro interno do servidor |
