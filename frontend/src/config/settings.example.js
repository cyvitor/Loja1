/**
 * Exemplo de configuração do frontend Fanáticos.
 * Copie para settings.js e ajuste BACKEND_URL e demais valores conforme seu ambiente.
 * O arquivo settings.js não deve ser versionado (contém URLs/ambientes específicos).
 */

// Base path da aplicação (usado para caminhos de assets)
// Em produção em subdiretório: definir VITE_BASE_PATH=/fanaticos/fanaticos_frontend/ no build
export const BASE_PATH = import.meta.env.VITE_BASE_PATH || '/'

/**
 * Retorna um caminho de asset relativo ao base path da aplicação.
 * Exemplo: getAssetPath('/images/logo.png') retorna '/images/logo.png' em raiz ou '/fanaticos/fanaticos_frontend/images/logo.png' em subdiretório
 */
export function getAssetPath(path) {
  // Remove barra inicial se existir para evitar duplicação
  const cleanPath = path.startsWith('/') ? path.slice(1) : path
  // Remove barra final do base path se existir
  const cleanBase = BASE_PATH.endsWith('/') ? BASE_PATH.slice(0, -1) : BASE_PATH
  // Retorna base + path (sempre com barra inicial)
  return cleanBase === '/' ? `/${cleanPath}` : `${cleanBase}/${cleanPath}`
}

// URL do backend — altere para a URL da sua API (ex.: https://seu-dominio.com/backend ou http://localhost/loja1/backend)
export const BACKEND_URL = 'https://seu-dominio.com/backend'

// Em desenvolvimento, usar proxy do Vite para evitar CORS (requisições vão para /api e o Vite encaminha ao backend).
// Coloque false se quiser que o app aponte direto para BACKEND_URL (ex.: se o backend já enviar headers CORS).
export const USE_PROXY_IN_DEV = true

// URL que o app usa nas requisições: em dev com proxy = '/api'; caso contrário = BACKEND_URL
export const API_BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.DEV && USE_PROXY_IN_DEV)
    ? '/api'
    : BACKEND_URL

// Chaves de armazenamento (token e usuário)
export const TOKEN_STORAGE_KEY = 'fanaticos_token'
export const USER_STORAGE_KEY = 'fanaticos_user'

// Carrinho: id_externo (como cookie no legado)
export const CART_ID_KEY = 'fanaticos_id_externo'
// Cliente logado (área do cliente)
export const CLIENTE_TOKEN_KEY = 'fanaticos_cliente_token'
export const CLIENTE_STORAGE_KEY = 'fanaticos_cliente'

// Admin (área /ssa)
export const ADMIN_TOKEN_KEY = 'fanaticos_admin_token'
export const ADMIN_USER_KEY = 'fanaticos_admin_user'
