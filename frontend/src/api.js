import { API_BASE_URL } from './config/settings.js'

export async function apiPost(action, body = {}) {
  const base = API_BASE_URL.replace(/\/$/, '')
  const url = base.endsWith('index.php') ? base : `${base}/index.php`
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, ...body }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `Erro ${res.status}`)
  return data
}

/** Requisição com token (área do cliente) */
export async function apiPostWithToken(action, body = {}, token) {
  if (!token) throw new Error('Token não informado')
  const base = API_BASE_URL.replace(/\/$/, '')
  const url = base.endsWith('index.php') ? base : `${base}/index.php`
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      'X-Auth-Token': token,
    },
    body: JSON.stringify({ action, ...body }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `Erro ${res.status}`)
  return data
}

export async function getProdutos(opts = {}) {
  return apiPost('produtos_list', opts)
}

export async function getCategorias() {
  return apiPost('categorias_list')
}

export async function getTimes() {
  return apiPost('times_list')
}

/** Menu ativo: apenas times/categorias que têm produtos disponíveis */
export async function getMenuAtivo() {
  return apiPost('menu_ativo')
}

/** Lançamentos recentes (4 produtos, ordenados por datahora desc) */
export async function getLancamentos() {
  return apiPost('produtos_list', { limit: 4, offset: 0 })
}

/** Dados da empresa para a sidebar (email, tel, end) */
export async function getDadosEmpresa() {
  return apiPost('dados_empresa')
}

// ---------- Carrinho (id_externo = identificador do carrinho, ex.: cookie no legado) ----------
export async function getCarrinho(id_externo) {
  return apiPost('carrinho_get', { id_externo })
}

export async function addCarrinho(id_externo, id_item, quant = 1) {
  return apiPost('carrinho_add', { id_externo, id_item, quant })
}

/** Remove item: use id_pedido_item (id da linha) para remover a linha exata, ou id_item (id do produto) para remover uma unidade. */
export async function removeCarrinhoItem(id_externo, id_item, id_pedido_item) {
  const body = { id_externo }
  if (id_pedido_item != null && id_pedido_item > 0) body.id_pedido_item = id_pedido_item
  else body.id_item = id_item
  return apiPost('carrinho_remove_item', body)
}

/** Atualiza quantidade de um item (id_pedido_item = pedidos_itens.id). Se quant <= 0, remove. */
export async function updateCarrinhoItem(id_externo, id_pedido_item, quant) {
  return apiPost('carrinho_update_item', { id_externo, id_pedido_item, quant })
}

export async function finalizarPedido(id_externo, { nome, cnpj, email, tel, end }) {
  return apiPost('pedido_finalizar', { id_externo, nome, cnpj, email, tel, end })
}

// ---------- Cliente (login / área logada) ----------
export async function clienteLogin(cnpj, senha) {
  return apiPost('cliente_login', { cnpj, senha })
}

export async function clienteCadastrar({ nome, cnpj, email, tel, end, senha }) {
  return apiPost('cliente_cadastrar', { nome, cnpj, email, tel, end, senha })
}

export async function clientePerfil(token) {
  return apiPostWithToken('cliente_perfil', {}, token)
}

export async function clientePedidosList(token, opts = {}) {
  return apiPostWithToken('cliente_pedidos_list', opts, token)
}

export async function clientePedidoGet(token, idPedido) {
  return apiPostWithToken('cliente_pedido_get', { id: idPedido }, token)
}

// ---------- Admin (área /ssa) ----------
export async function adminLogin(login, senha) {
  return apiPost('login', { login, senha })
}

export async function adminApi(action, body, token) {
  return apiPostWithToken(action, body, token)
}
