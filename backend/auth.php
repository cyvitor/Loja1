<?php
/**
 * Autenticação e autorização
 * get_db, authenticate, require_auth, require_root
 */

$cfg = require __DIR__ . '/config.php';
require_once __DIR__ . '/jwt_helper.php';

function get_config(): array {
    global $cfg;
    return $cfg;
}

function get_db(): mysqli {
    global $cfg;
    $mysqli = @new mysqli($cfg['host'], $cfg['user'], $cfg['password'], $cfg['database']);
    if ($mysqli->connect_error) {
        http_response_code(500);
        header('Content-Type: application/json');
        echo json_encode(['error' => 'Erro de conexão com o banco de dados']);
        exit;
    }
    $mysqli->set_charset($cfg['charset']);
    return $mysqli;
}

/**
 * Hash legado: base64(sha1($senha)) - compatível com sistema legado (ecript em fx.php)
 */
function hash_password_legacy(string $senha): string {
    return base64_encode(pack('H*', sha1($senha)));
}

/**
 * Autentica admin (usuario) por login e senha
 * Retorna linha do usuário sem senha ou false
 */
function authenticate(string $login, string $senha) {
    $mysqli = get_db();
    $login_esc = $mysqli->real_escape_string($login);
    $senha_hash = hash_password_legacy($senha);
    $senha_esc = $mysqli->real_escape_string($senha_hash);
    $sql = "SELECT id_usuario, login, status, acesslvl FROM usuario WHERE login = '$login_esc' AND senha = '$senha_esc' AND status = 1";
    $rs = $mysqli->query($sql);
    if ($rs && $row = $rs->fetch_assoc()) {
        return $row;
    }
    return false;
}

/**
 * Obtém o token JWT do header Authorization (Bearer) ou X-Auth-Token
 */
function get_token_from_request(): ?string {
    $auth = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    if (preg_match('/Bearer\s+(.+)$/i', $auth, $m)) {
        return trim($m[1]);
    }
    return $_SERVER['HTTP_X_AUTH_TOKEN'] ?? null;
}

/**
 * Exige autenticação JWT. Retorna o payload do token ou envia 401 e termina.
 */
function require_auth(): array {
    global $cfg;
    $token = get_token_from_request();
    if (!$token) {
        http_response_code(401);
        header('Content-Type: application/json');
        echo json_encode(['error' => 'Token não informado']);
        exit;
    }
    $payload = jwt_decode($token, $cfg['JWT_SECRET']);
    if (!$payload || empty($payload['id_usuario'])) {
        http_response_code(401);
        header('Content-Type: application/json');
        echo json_encode(['error' => 'Token inválido ou expirado']);
        exit;
    }
    return $payload;
}

/**
 * Exige usuário admin (acesslvl=1 ou root). Usado em ações administrativas.
 */
function require_root(): array {
    $payload = require_auth();
    $mysqli = get_db();
    $id = intval($payload['id_usuario']);
    $rs = $mysqli->query("SELECT acesslvl FROM usuario WHERE id_usuario = $id");
    if (!$rs || !$row = $rs->fetch_assoc()) {
        http_response_code(403);
        header('Content-Type: application/json');
        echo json_encode(['error' => 'Acesso negado']);
        exit;
    }
    // acesslvl=1 significa admin/root no legado
    if (empty($row['acesslvl']) || intval($row['acesslvl']) < 1) {
        http_response_code(403);
        header('Content-Type: application/json');
        echo json_encode(['error' => 'Acesso negado']);
        exit;
    }
    return $payload;
}

/**
 * Busca usuário por ID (sem senha)
 */
function get_user_by_id(int $id): ?array {
    $mysqli = get_db();
    $id = intval($id);
    $rs = $mysqli->query("SELECT id_usuario, login, status, acesslvl FROM usuario WHERE id_usuario = $id");
    if ($rs && $row = $rs->fetch_assoc()) {
        return $row;
    }
    return null;
}

/**
 * Autentica cliente por CNPJ e senha (tabelas clientes + clientes_pass)
 * Retorna dados do cliente (sem senha) ou false
 * Compatível com legado ac_login.php
 */
function authenticate_cliente(string $cnpj, string $senha) {
    $mysqli = get_db();
    $cnpj_limpo = preg_replace('/[^0-9]/', '', $cnpj);
    if (strlen($cnpj_limpo) !== 14) {
        return false;
    }
    $cnpj_esc = $mysqli->real_escape_string($cnpj_limpo);
    $senha_hash = hash_password_legacy($senha);
    $senha_esc = $mysqli->real_escape_string($senha_hash);
    $sql = "SELECT c.id, c.nome, c.cnpj, c.tel, c.email, c.end, p.status as pass_status
            FROM clientes c
            INNER JOIN clientes_pass p ON c.id = p.id_cliente
            WHERE c.cnpj = '$cnpj_esc' AND p.senha = '$senha_esc' AND p.status = 1";
    $rs = $mysqli->query($sql);
    if ($rs && $row = $rs->fetch_assoc()) {
        unset($row['pass_status']);
        return $row;
    }
    return false;
}

/**
 * Exige autenticação JWT de cliente (tipo=cliente, id_cliente no payload)
 * Usado em ações da área do cliente
 */
function require_cliente_auth(): array {
    global $cfg;
    $token = get_token_from_request();
    if (!$token) {
        http_response_code(401);
        header('Content-Type: application/json');
        echo json_encode(['error' => 'Token não informado']);
        exit;
    }
    $payload = jwt_decode($token, $cfg['JWT_SECRET']);
    if (!$payload || empty($payload['id_cliente']) || ($payload['tipo'] ?? '') !== 'cliente') {
        http_response_code(401);
        header('Content-Type: application/json');
        echo json_encode(['error' => 'Token inválido ou expirado']);
        exit;
    }
    return $payload;
}
