<?php
/**
 * Backend API Fanáticos - Ponto de entrada único
 * POST com JSON, campo "action" define a operação
 */

header('Content-Type: application/json; charset=utf-8');

// CORS: verificar origem permitida
$cfg = require __DIR__ . '/config.php';
$allowedOrigins = $cfg['CORS_ALLOWED_ORIGINS'] ?? [];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$corsOrigin = null;

// Verificar se a origem está na lista permitida
if ($origin !== '') {
    foreach ($allowedOrigins as $allowed) {
        // Permite localhost em qualquer porta (desenvolvimento)
        if (preg_match('/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/', $origin) && preg_match('/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/', $allowed)) {
            $corsOrigin = $origin;
            break;
        }
        // Para outras origens, comparação exata
        if ($origin === $allowed) {
            $corsOrigin = $origin;
            break;
        }
    }
}

// Se não encontrou na lista mas é localhost (dev), permite
if ($corsOrigin === null && preg_match('/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/', $origin)) {
    $corsOrigin = $origin;
}

// Retornar origem permitida ou null (bloqueia CORS)
if ($corsOrigin !== null) {
    header('Access-Control-Allow-Origin: ' . $corsOrigin);
} else {
    // Em desenvolvimento sem Origin (ex: Postman), permite
    if (empty($origin)) {
        header('Access-Control-Allow-Origin: *');
    }
    // Em produção com origem não permitida, não envia header (bloqueia)
}

header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Auth-Token, X-Requested-With');
header('Access-Control-Allow-Credentials: false');  // Não usa cookies, só tokens

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . '/auth.php';

$raw_input = file_get_contents('php://input');
$input = json_decode($raw_input, true) ?? [];
$action = $input['action'] ?? null;

// Sistema de logs de requisições (se habilitado)
$cfg = get_config();
if (!empty($cfg['REQUEST_LOGS']) && $cfg['REQUEST_LOGS'] === true) {
    ob_start();
    register_shutdown_function(function() use ($raw_input) {
        $response_body = ob_get_clean();
        $log_dir = __DIR__ . '/logs';
        if (!is_dir($log_dir)) {
            @mkdir($log_dir, 0755, true);
        }
        $log_file = $log_dir . '/request_' . date('Y-m-d') . '.log';
        $log_entry = sprintf(
            "[%s] %s %s\nRequest: %s\nResponse: %s\n%s\n",
            date('Y-m-d H:i:s'),
            $_SERVER['REQUEST_METHOD'] ?? 'UNKNOWN',
            $_SERVER['REQUEST_URI'] ?? 'UNKNOWN',
            $raw_input,
            $response_body,
            str_repeat('-', 80) . "\n"
        );
        @file_put_contents($log_file, $log_entry, FILE_APPEND | LOCK_EX);
        echo $response_body;
    });
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST' || empty($action)) {
    http_response_code(400);
    echo json_encode(['error' => 'Requisição deve ser POST com campo action']);
    exit;
}

switch ($action) {
    // ========== Públicas ==========
    case 'halloworld':
        echo json_encode(['message' => 'hello world']);
        break;

    case 'login':
        $login = trim($input['login'] ?? '');
        $senha = $input['senha'] ?? '';
        if (empty($login) || empty($senha)) {
            http_response_code(400);
            echo json_encode(['error' => 'Login e senha são obrigatórios']);
            break;
        }
        $user = authenticate($login, $senha);
        if (!$user) {
            http_response_code(401);
            echo json_encode(['error' => 'Usuário ou senha inválidos']);
            break;
        }
        $cfg = get_config();
        $payload = [
            'id_usuario' => (int)$user['id_usuario'],
            'login' => $user['login'],
            'iat' => time(),
            'exp' => time() + $cfg['JWT_EXPIRY'],
        ];
        $token = jwt_encode($payload, $cfg['JWT_SECRET']);
        echo json_encode(['token' => $token, 'user' => $user]);
        break;

    // ========== Produtos públicos (loja) ==========
    case 'produtos_list':
        $mysqli = get_db();
        $id_time = isset($input['id_time']) ? intval($input['id_time']) : 0;
        $id_cat = isset($input['id_cat']) ? intval($input['id_cat']) : 0;
        $busca = trim($input['busca'] ?? '');
        $limit = min(100, max(1, intval($input['limit'] ?? 50)));
        $offset = max(0, intval($input['offset'] ?? 0));

        $where = ["p.status = 1", "p.disponivel = 1", "(p.status_2 = 1 OR p.id_cat = 0)"];
        $params = [];
        if ($id_time > 0) {
            $where[] = "p.id_time = " . $id_time;
        }
        if ($id_cat > 0) {
            $where[] = "p.id_cat = " . $id_cat;
        }
        if ($busca !== '') {
            $b = $mysqli->real_escape_string($busca);
            $where[] = "(p.nome LIKE '%$b%' OR p.desc LIKE '%$b%' OR p.tags LIKE '%$b%')";
        }
        $sql = "SELECT p.id, p.nome, p.nome_file_2 as foto, p.desc, p.valor, p.disponivel, p.id_cat, p.id_time, t.nome as time_nome, c.cat_name as categoria
                FROM posts p
                INNER JOIN times t ON p.id_time = t.id_time
                LEFT JOIN cat c ON c.id_cat = p.id_cat
                WHERE " . implode(' AND ', $where) . "
                ORDER BY p.datahora DESC
                LIMIT $limit OFFSET $offset";
        $rs = $mysqli->query($sql);
        $rows = [];
        if ($rs) {
            while ($r = $rs->fetch_assoc()) {
                $rows[] = $r;
            }
        }
        echo json_encode($rows);
        break;

    case 'produtos_get':
        $id = intval($input['id'] ?? 0);
        if ($id <= 0) {
            http_response_code(400);
            echo json_encode(['error' => 'ID do produto inválido']);
            break;
        }
        $mysqli = get_db();
        $rs = $mysqli->query("SELECT p.*, t.nome as time_nome, c.cat_name as categoria
            FROM posts p INNER JOIN times t ON p.id_time = t.id_time
            LEFT JOIN cat c ON c.id_cat = p.id_cat
            WHERE p.id = $id AND p.status = 1 AND p.disponivel = 1");
        if (!$rs || !$row = $rs->fetch_assoc()) {
            http_response_code(404);
            echo json_encode(['error' => 'Produto não encontrado']);
            break;
        }
        echo json_encode($row);
        break;

    // ========== Categorias e Times públicos ==========
    case 'categorias_list':
        $mysqli = get_db();
        $rs = $mysqli->query("SELECT id_cat, cat_name FROM cat WHERE cat_pai = 0 AND (cat_name IS NOT NULL AND cat_name != '') ORDER BY cat_name");
        $rows = [];
        if ($rs) while ($r = $rs->fetch_assoc()) $rows[] = $r;
        echo json_encode($rows);
        break;

    case 'times_list':
        $mysqli = get_db();
        $rs = $mysqli->query("SELECT id_time, nome FROM times ORDER BY nome");
        $rows = [];
        if ($rs) while ($r = $rs->fetch_assoc()) $rows[] = $r;
        echo json_encode($rows);
        break;

    /**
     * Menu ativo: retorna apenas times/categorias que têm produtos disponíveis
     * (status=1, disponivel=1, status_2=1). Compatível com menu legado.
     */
    case 'menu_ativo':
        $mysqli = get_db();
        $sql = "SELECT t.id_time, t.nome FROM times t
            INNER JOIN posts p ON p.id_time = t.id_time
            WHERE p.disponivel = 1 AND p.status = 1 AND (p.status_2 = 1 OR p.id_cat = 0)
            GROUP BY t.id_time, t.nome ORDER BY t.nome";
        $rs = $mysqli->query($sql);
        $times = [];
        if ($rs) {
            while ($row = $rs->fetch_assoc()) {
                $id_time = (int)$row['id_time'];
                $rs2 = $mysqli->query("SELECT DISTINCT p.id_cat, c.cat_name FROM posts p
                    INNER JOIN cat c ON c.id_cat = p.id_cat
                    WHERE p.id_time = $id_time AND p.disponivel = 1 AND p.status = 1 AND (p.status_2 = 1 OR p.id_cat = 0)
                    AND c.cat_name IS NOT NULL AND c.cat_name != ''
                    ORDER BY c.cat_name");
                $cats = [];
                if ($rs2) while ($c = $rs2->fetch_assoc()) $cats[] = $c;
                $times[] = ['id_time' => $id_time, 'nome' => $row['nome'], 'categorias' => $cats];
            }
        }
        echo json_encode($times);
        break;

    /** Dados da empresa (contato) – público, lê tabela dados_empresa (id=1) */
    case 'dados_empresa':
        $mysqli = get_db();
        $out = ['nome' => '', 'email' => '', 'tel' => '', 'end' => ''];
        $rs = @$mysqli->query("SELECT nome, email, tel, `end` FROM dados_empresa WHERE id = 1 LIMIT 1");
        if ($rs && $row = $rs->fetch_assoc()) {
            $out['nome']  = isset($row['nome'])  ? (string) $row['nome']  : '';
            $out['email'] = isset($row['email']) ? (string) $row['email'] : '';
            $out['tel']   = isset($row['tel'])   ? (string) $row['tel']   : '';
            $out['end']   = isset($row['end'])   ? (string) $row['end']   : '';
        }
        echo json_encode($out);
        break;

    // ========== Carrinho (público, identificado por id_externo) ==========
    case 'carrinho_get':
        $mysqli = get_db();
        $id_externo = $mysqli->real_escape_string(trim($input['id_externo'] ?? ''));
        if ($id_externo === '') {
            echo json_encode(['itens' => [], 'total_itens' => 0]);
            break;
        }
        $mysqli = get_db();
        $rs = $mysqli->query("SELECT i.id, i.id_item, i.quant, n.nome, n.valor, n.nome_file_2 as foto
            FROM pedidos_itens i
            INNER JOIN pedidos p ON i.id_pedido = p.id
            INNER JOIN posts n ON n.id = i.id_item
            WHERE p.id_externo = '$id_externo' AND p.id_status = 1");
        $itens = [];
        $tot = 0;
        if ($rs) {
            while ($r = $rs->fetch_assoc()) {
                $r['subtotal'] = floatval($r['valor']) * intval($r['quant']);
                $tot += $r['subtotal'];
                $itens[] = $r;
            }
        }
        echo json_encode(['itens' => $itens, 'total_itens' => count($itens), 'total_valor' => $tot]);
        break;

    case 'carrinho_add':
        $id_externo = trim($input['id_externo'] ?? '');
        $id_item = intval($input['id_item'] ?? 0);
        $quant = max(1, intval($input['quant'] ?? 1));
        if ($id_externo === '' || $id_item <= 0) {
            http_response_code(400);
            echo json_encode(['error' => 'id_externo e id_item são obrigatórios']);
            break;
        }
        $mysqli = get_db();
        $id_ext_esc = $mysqli->real_escape_string($id_externo);
        $rs = $mysqli->query("SELECT id FROM pedidos WHERE id_externo = '$id_ext_esc' AND id_status = 1");
        if (!$rs || $rs->num_rows === 0) {
            $mysqli->query("INSERT INTO pedidos (id_externo, id_status, id_cliente, datahora) VALUES ('$id_ext_esc', 1, 0, NOW())");
        }
        $rs = $mysqli->query("SELECT id FROM pedidos WHERE id_externo = '$id_ext_esc'");
        if (!$rs || !$row = $rs->fetch_assoc()) {
            http_response_code(500);
            echo json_encode(['error' => 'Erro ao criar pedido']);
            break;
        }
        $id_pedido = (int)$row['id'];
        $mysqli->query("INSERT INTO pedidos_itens (quant, id_item, id_pedido) VALUES ($quant, $id_item, $id_pedido)");
        echo json_encode(['success' => true, 'id_pedido' => $id_pedido]);
        break;

    case 'carrinho_remove_item':
        $id_externo = trim($input['id_externo'] ?? '');
        $id_pedido_item = intval($input['id_pedido_item'] ?? 0);
        $id_item = intval($input['id_item'] ?? 0);
        if ($id_externo === '') {
            http_response_code(400);
            echo json_encode(['error' => 'id_externo é obrigatório']);
            break;
        }
        $mysqli = get_db();
        $id_ext_esc = $mysqli->real_escape_string($id_externo);
        if ($id_pedido_item > 0) {
            $mysqli->query("DELETE pi FROM pedidos_itens pi
                INNER JOIN pedidos p ON pi.id_pedido = p.id
                WHERE pi.id = $id_pedido_item AND p.id_externo = '$id_ext_esc' AND p.id_status = 1");
        } elseif ($id_item > 0) {
            $mysqli->query("DELETE pi FROM pedidos_itens pi
                INNER JOIN pedidos p ON pi.id_pedido = p.id
                WHERE pi.id_item = $id_item AND p.id_externo = '$id_ext_esc' AND p.id_status = 1
                LIMIT 1");
        } else {
            http_response_code(400);
            echo json_encode(['error' => 'Informe id_pedido_item ou id_item']);
            break;
        }
        echo json_encode(['success' => true]);
        break;

    /** Atualiza quantidade de um item do carrinho (id = pedidos_itens.id). Se quant <= 0, remove o item. */
    case 'carrinho_update_item':
        $id_externo = trim($input['id_externo'] ?? '');
        $id_pedido_item = intval($input['id_pedido_item'] ?? 0);
        $quant = intval($input['quant'] ?? 0);
        if ($id_externo === '' || $id_pedido_item <= 0) {
            http_response_code(400);
            echo json_encode(['error' => 'id_externo e id_pedido_item são obrigatórios']);
            break;
        }
        $mysqli = get_db();
        $id_ext_esc = $mysqli->real_escape_string($id_externo);
        if ($quant <= 0) {
            $mysqli->query("DELETE pi FROM pedidos_itens pi
                INNER JOIN pedidos p ON pi.id_pedido = p.id
                WHERE pi.id = $id_pedido_item AND p.id_externo = '$id_ext_esc' AND p.id_status = 1");
        } else {
            $mysqli->query("UPDATE pedidos_itens pi
                INNER JOIN pedidos p ON pi.id_pedido = p.id
                SET pi.quant = $quant
                WHERE pi.id = $id_pedido_item AND p.id_externo = '$id_ext_esc' AND p.id_status = 1");
        }
        echo json_encode(['success' => true]);
        break;

    // ========== Finalizar pedido (checkout) ==========
    case 'pedido_finalizar':
        $id_externo = trim($input['id_externo'] ?? '');
        $nome = trim($input['nome'] ?? '');
        $cnpj_raw = preg_replace('/[^0-9]/', '', $input['cnpj'] ?? '');
        $email = trim($input['email'] ?? '');
        $tel = trim($input['tel'] ?? '');
        $end = trim($input['end'] ?? '');
        if ($id_externo === '' || empty($nome) || strlen($cnpj_raw) !== 14) {
            http_response_code(400);
            echo json_encode(['error' => 'id_externo, nome e CNPJ válido são obrigatórios']);
            break;
        }
        if (!valida_cnpj_legacy($cnpj_raw)) {
            http_response_code(400);
            echo json_encode(['error' => 'CNPJ inválido']);
            break;
        }
        $mysqli = get_db();
        $id_ext_esc = $mysqli->real_escape_string($id_externo);
        $nome_esc = $mysqli->real_escape_string($nome);
        $email_esc = $mysqli->real_escape_string($email);
        $tel_esc = $mysqli->real_escape_string($tel);
        $end_esc = $mysqli->real_escape_string($end);

        $rs = $mysqli->query("SELECT id FROM clientes WHERE cnpj = '$cnpj_raw'");
        if ($rs && $rs->num_rows > 0) {
            $row = $rs->fetch_assoc();
            $id_cliente = (int)$row['id'];
            $mysqli->query("UPDATE clientes SET nome='$nome_esc', tel='$tel_esc', email='$email_esc', end='$end_esc' WHERE id=$id_cliente");
        } else {
            $mysqli->query("INSERT INTO clientes (nome, cnpj, tel, email, end) VALUES ('$nome_esc', '$cnpj_raw', '$tel_esc', '$email_esc', '$end_esc')");
            $id_cliente = (int)$mysqli->insert_id;
        }
        $mysqli->query("UPDATE pedidos SET id_status=2, id_cliente=$id_cliente WHERE id_externo='$id_ext_esc'");
        $rs = $mysqli->query("SELECT id FROM pedidos WHERE id_externo='$id_ext_esc'");
        if ($rs && $row = $rs->fetch_assoc()) {
            echo json_encode(['success' => true, 'id_pedido' => (int)$row['id']]);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Erro ao finalizar pedido']);
        }
        break;

    // ========== Cliente - Login e Cadastro (tabelas clientes + clientes_pass) ==========
    case 'cliente_login':
        $cnpj = trim($input['cnpj'] ?? '');
        $senha = $input['senha'] ?? '';
        if (empty($cnpj) || empty($senha)) {
            http_response_code(400);
            echo json_encode(['error' => 'CNPJ e senha são obrigatórios']);
            break;
        }
        $cliente = authenticate_cliente($cnpj, $senha);
        if (!$cliente) {
            http_response_code(401);
            echo json_encode(['error' => 'CNPJ ou senha inválidos']);
            break;
        }
        $cfg = get_config();
        $payload = [
            'tipo' => 'cliente',
            'id_cliente' => (int)$cliente['id'],
            'cnpj' => $cliente['cnpj'],
            'iat' => time(),
            'exp' => time() + $cfg['JWT_EXPIRY'],
        ];
        $token = jwt_encode($payload, $cfg['JWT_SECRET']);
        echo json_encode(['token' => $token, 'cliente' => $cliente]);
        break;

    case 'cliente_cadastrar':
        $nome = trim($input['nome'] ?? '');
        $cnpj_raw = preg_replace('/[^0-9]/', '', $input['cnpj'] ?? '');
        $email = trim($input['email'] ?? '');
        $tel = trim($input['tel'] ?? '');
        $end = trim($input['end'] ?? '');
        $senha = trim($input['senha'] ?? 'fanaticosbahia');
        if (empty($nome) || strlen($cnpj_raw) !== 14) {
            http_response_code(400);
            echo json_encode(['error' => 'Nome e CNPJ válido (14 dígitos) são obrigatórios']);
            break;
        }
        if (!valida_cnpj_legacy($cnpj_raw)) {
            http_response_code(400);
            echo json_encode(['error' => 'CNPJ inválido']);
            break;
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) && $email !== '') {
            http_response_code(400);
            echo json_encode(['error' => 'E-mail inválido']);
            break;
        }
        $mysqli = get_db();
        $rs = $mysqli->query("SELECT id FROM clientes WHERE cnpj = '$cnpj_raw'");
        if ($rs && $rs->num_rows > 0) {
            $row = $rs->fetch_assoc();
            $id_cliente = (int)$row['id'];
            $rs2 = $mysqli->query("SELECT id FROM clientes_pass WHERE id_cliente = $id_cliente");
            if ($rs2 && $rs2->num_rows > 0) {
                http_response_code(400);
                echo json_encode(['error' => 'Cadastro já existe. Utilize a opção de login.']);
                break;
            }
            $nome_esc = $mysqli->real_escape_string($nome);
            $email_esc = $mysqli->real_escape_string($email);
            $tel_esc = $mysqli->real_escape_string($tel);
            $end_esc = $mysqli->real_escape_string($end);
            $mysqli->query("UPDATE clientes SET nome='$nome_esc', tel='$tel_esc', email='$email_esc', end='$end_esc' WHERE id=$id_cliente");
            $enc_senha = $mysqli->real_escape_string(hash_password_legacy($senha));
            $mysqli->query("INSERT INTO clientes_pass (id_cliente, senha, status) VALUES ($id_cliente, '$enc_senha', 1)");
            echo json_encode(['success' => true, 'id_cliente' => $id_cliente, 'mensagem' => 'Senha de acesso criada. Utilize o CNPJ e a senha para entrar.']);
        } else {
            $nome_esc = $mysqli->real_escape_string($nome);
            $email_esc = $mysqli->real_escape_string($email);
            $tel_esc = $mysqli->real_escape_string($tel);
            $end_esc = $mysqli->real_escape_string($end);
            $mysqli->query("INSERT INTO clientes (nome, cnpj, tel, email, end) VALUES ('$nome_esc', '$cnpj_raw', '$tel_esc', '$email_esc', '$end_esc')");
            $id_cliente = (int)$mysqli->insert_id;
            $enc_senha = $mysqli->real_escape_string(hash_password_legacy($senha));
            $mysqli->query("INSERT INTO clientes_pass (id_cliente, senha, status) VALUES ($id_cliente, '$enc_senha', 1)");
            echo json_encode(['success' => true, 'id_cliente' => $id_cliente, 'mensagem' => 'Cadastro realizado. Utilize o CNPJ e a senha para entrar.']);
        }
        break;

    // ========== Cliente - Área logada (exige token de cliente) ==========
    case 'cliente_perfil':
        $payload = require_cliente_auth();
        $id_cliente = (int)$payload['id_cliente'];
        $mysqli = get_db();
        $rs = $mysqli->query("SELECT id, nome, cnpj, tel, email, end FROM clientes WHERE id = $id_cliente");
        if (!$rs || !$row = $rs->fetch_assoc()) {
            http_response_code(404);
            echo json_encode(['error' => 'Cliente não encontrado']);
            break;
        }
        echo json_encode($row);
        break;

    case 'cliente_pedidos_list':
        $payload = require_cliente_auth();
        $id_cliente = (int)$payload['id_cliente'];
        $mysqli = get_db();
        $limit = min(100, max(1, intval($input['limit'] ?? 50)));
        $offset = max(0, intval($input['offset'] ?? 0));
        $rs = $mysqli->query("SELECT p.id, s.st as status_nome, p.id_status, p.datahora
            FROM pedidos p
            INNER JOIN status_pedido s ON p.id_status = s.id
            WHERE p.id_cliente = $id_cliente
            ORDER BY p.id DESC
            LIMIT $limit OFFSET $offset");
        $rows = [];
        if ($rs) while ($r = $rs->fetch_assoc()) $rows[] = $r;
        echo json_encode($rows);
        break;

    case 'cliente_pedido_get':
        $payload = require_cliente_auth();
        $id_cliente = (int)$payload['id_cliente'];
        $id_pedido = intval($input['id'] ?? 0);
        if ($id_pedido <= 0) {
            http_response_code(400);
            echo json_encode(['error' => 'ID do pedido inválido']);
            break;
        }
        $mysqli = get_db();
        $rs = $mysqli->query("SELECT p.id, s.st as status_nome, p.id_status, p.datahora, c.nome, c.cnpj, c.tel, c.email, c.end
            FROM pedidos p
            LEFT JOIN clientes c ON p.id_cliente = c.id
            INNER JOIN status_pedido s ON p.id_status = s.id
            WHERE p.id = $id_pedido AND p.id_cliente = $id_cliente");
        if (!$rs || !$pedido = $rs->fetch_assoc()) {
            http_response_code(404);
            echo json_encode(['error' => 'Pedido não encontrado']);
            break;
        }
        $rs2 = $mysqli->query("SELECT i.nome, pi.quant, i.valor, (i.valor * pi.quant) as subtotal
            FROM pedidos_itens pi INNER JOIN posts i ON i.id = pi.id_item WHERE pi.id_pedido = $id_pedido");
        $itens = [];
        $tot = 0;
        if ($rs2) { while ($r = $rs2->fetch_assoc()) { $itens[] = $r; $tot += floatval($r['subtotal']); } }
        $pedido['itens'] = $itens;
        $pedido['total'] = $tot;
        echo json_encode($pedido);
        break;

    case 'cliente_alterar_senha':
        $payload = require_cliente_auth();
        $id_cliente = (int)$payload['id_cliente'];
        $senha_atual = $input['senha_atual'] ?? '';
        $senha_nova = $input['senha_nova'] ?? '';
        $senha_confirmar = $input['senha_confirmar'] ?? '';
        if (empty($senha_atual) || empty($senha_nova) || empty($senha_confirmar)) {
            http_response_code(400);
            echo json_encode(['error' => 'Todos os campos são obrigatórios']);
            break;
        }
        if ($senha_nova !== $senha_confirmar) {
            http_response_code(400);
            echo json_encode(['error' => 'Nova senha e confirmação não conferem']);
            break;
        }
        $mysqli = get_db();
        $senha_hash_atual = $mysqli->real_escape_string(hash_password_legacy($senha_atual));
        $rs = $mysqli->query("SELECT id FROM clientes_pass WHERE id_cliente = $id_cliente AND senha = '$senha_hash_atual'");
        if (!$rs || $rs->num_rows === 0) {
            http_response_code(400);
            echo json_encode(['error' => 'Senha atual incorreta']);
            break;
        }
        $senha_hash_nova = $mysqli->real_escape_string(hash_password_legacy($senha_nova));
        $mysqli->query("UPDATE clientes_pass SET senha = '$senha_hash_nova' WHERE id_cliente = $id_cliente");
        echo json_encode(['success' => true]);
        break;

    // ========== Admin - Produtos ==========
    case 'admin_produtos_list':
        require_root();
        $mysqli = get_db();
        $id = isset($input['id']) ? intval($input['id']) : 0;
        $id_time = isset($input['id_time']) ? intval($input['id_time']) : 0;
        $id_cat = isset($input['id_cat']) ? intval($input['id_cat']) : 0;
        $status = isset($input['status']) ? intval($input['status']) : -1;
        $disponivel = isset($input['disponivel']) ? intval($input['disponivel']) : -1;
        $busca = trim($input['busca'] ?? '');
        $limit = min(200, max(1, intval($input['limit'] ?? 50)));
        $offset = max(0, intval($input['offset'] ?? 0));

        $where = ["(p.status_2 = 1 OR p.id_cat = 0)"];
        if ($id > 0) $where[] = "p.id = $id";
        if ($id_time > 0) $where[] = "p.id_time = $id_time";
        if ($id_cat > 0) $where[] = "p.id_cat = $id_cat";
        if ($status >= 0) $where[] = "p.status = $status";
        if ($disponivel >= 0) $where[] = "p.disponivel = $disponivel";
        if ($busca !== '') {
            $b = $mysqli->real_escape_string($busca);
            $where[] = "(p.nome LIKE '%$b%' OR p.desc LIKE '%$b%')";
        }
        $sql = "SELECT p.id, p.nome, p.nome_file_2, p.valor, p.status, p.disponivel, p.status_2, t.nome as time, c.cat_name
                FROM posts p INNER JOIN times t ON p.id_time = t.id_time LEFT JOIN cat c ON c.id_cat = p.id_cat
                WHERE " . implode(' AND ', $where) . " ORDER BY p.nome LIMIT $limit OFFSET $offset";
        $rs = $mysqli->query($sql);
        $rows = [];
        if ($rs) while ($r = $rs->fetch_assoc()) $rows[] = $r;
        echo json_encode($rows);
        break;

    case 'admin_produtos_get':
        require_root();
        $id = intval($input['id'] ?? 0);
        if ($id <= 0) {
            http_response_code(400);
            echo json_encode(['error' => 'ID inválido']);
            break;
        }
        $mysqli = get_db();
        $rs = $mysqli->query("SELECT p.*, t.nome as time_nome, c.cat_name FROM posts p INNER JOIN times t ON p.id_time=t.id_time LEFT JOIN cat c ON c.id_cat=p.id_cat WHERE p.id=$id");
        if (!$rs || !$row = $rs->fetch_assoc()) {
            http_response_code(404);
            echo json_encode(['error' => 'Produto não encontrado']);
            break;
        }
        echo json_encode($row);
        break;

    case 'admin_produtos_save':
        require_root();
        $id = intval($input['id'] ?? 0);
        $nome = trim($input['nome'] ?? '');
        if (empty($nome)) {
            http_response_code(400);
            echo json_encode(['error' => 'Nome é obrigatório']);
            break;
        }
        $mysqli = get_db();
        $nome_esc = $mysqli->real_escape_string($nome);
        $desc_esc = $mysqli->real_escape_string(trim($input['desc'] ?? ''));
        $tags_esc = $mysqli->real_escape_string(trim($input['tags'] ?? ''));
        $valor = floatval(str_replace(',', '.', $input['valor'] ?? 0));
        $id_time = intval($input['id_time'] ?? 1);
        $id_cat = intval($input['id_cat'] ?? 0);
        $nome_file_2 = null;
        $foto_base64 = $input['foto_base64'] ?? '';
        $foto_ext = strtolower(trim($input['foto_ext'] ?? ''));
        $extensoes = ['jpg', 'jpeg', 'png', 'bmp'];
        if (!empty($foto_base64) && in_array($foto_ext, $extensoes)) {
            $cfg = get_config();
            $upload_path = $cfg['UPLOAD_PATH'] ?? (__DIR__ . '/../fanaticos_frontend/public/produtos_img');
            if (!is_dir($upload_path)) @mkdir($upload_path, 0755, true);
            $nome_final = time() . '.' . $foto_ext;
            $file_path = rtrim($upload_path, '/\\') . DIRECTORY_SEPARATOR . $nome_final;
            $decoded = base64_decode(preg_replace('/^data:image\/\w+;base64,/', '', $foto_base64), true);
            if ($decoded !== false && file_put_contents($file_path, $decoded) !== false) {
                $nome_file_2 = $nome_final;
            }
        }
        if ($id > 0) {
            if ($nome_file_2 !== null) {
                $nf_esc = $mysqli->real_escape_string($nome_file_2);
                $query = "UPDATE posts SET nome='$nome_esc', `desc`='$desc_esc', tags='$tags_esc', valor=$valor, id_cat=$id_cat, id_time=$id_time, nome_file_2='$nf_esc' WHERE id=$id";
            } else {
                $query = "UPDATE posts SET nome='$nome_esc', `desc`='$desc_esc', tags='$tags_esc', valor=$valor, id_cat=$id_cat, id_time=$id_time WHERE id=$id";
            }
            if (!$mysqli->query($query)) {
                http_response_code(500);
                echo json_encode(['error' => 'Erro ao atualizar produto: ' . $mysqli->error]);
                break;
            }
            echo json_encode(['success' => true, 'id' => $id]);
        } else {
            $nf = $nome_file_2 ? $mysqli->real_escape_string($nome_file_2) : '';
            $query = "INSERT INTO posts (nome, `desc`, tags, valor, id_cat, id_time, status, disponivel, status_2, nome_file_2) VALUES ('$nome_esc', '$desc_esc', '$tags_esc', $valor, $id_cat, $id_time, 1, 1, 1, " . ($nf ? "'$nf'" : "''") . ")";
            if (!$mysqli->query($query)) {
                http_response_code(500);
                echo json_encode(['error' => 'Erro ao inserir produto: ' . $mysqli->error]);
                break;
            }
            echo json_encode(['success' => true, 'id' => (int)$mysqli->insert_id]);
        }
        break;

    case 'admin_produtos_toggle_status':
        require_root();
        $id = intval($input['id'] ?? 0);
        if ($id <= 0) { http_response_code(400); echo json_encode(['error' => 'ID inválido']); break; }
        $mysqli = get_db();
        $rs = $mysqli->query("SELECT status FROM posts WHERE id=$id");
        if (!$rs || !$row = $rs->fetch_assoc()) { http_response_code(404); echo json_encode(['error' => 'Não encontrado']); break; }
        $current = (int) $row['status'];
        $new = $current === 1 ? 0 : 1;
        $mysqli->query("UPDATE posts SET status=$new WHERE id=$id");
        echo json_encode(['success' => true, 'status' => (int) $new]);
        break;

    case 'admin_produtos_toggle_disponivel':
        require_root();
        $id = intval($input['id'] ?? 0);
        if ($id <= 0) { http_response_code(400); echo json_encode(['error' => 'ID inválido']); break; }
        $mysqli = get_db();
        $rs = $mysqli->query("SELECT disponivel FROM posts WHERE id=$id");
        if (!$rs || !$row = $rs->fetch_assoc()) { http_response_code(404); echo json_encode(['error' => 'Não encontrado']); break; }
        $current = (int) $row['disponivel'];
        $new = $current === 1 ? 0 : 1;
        $mysqli->query("UPDATE posts SET disponivel=$new WHERE id=$id");
        echo json_encode(['success' => true, 'disponivel' => (int) $new]);
        break;

    case 'admin_produtos_delete':
        require_root();
        $id = intval($input['id'] ?? 0);
        if ($id <= 0) { http_response_code(400); echo json_encode(['error' => 'ID inválido']); break; }
        $mysqli = get_db();
        $mysqli->query("UPDATE posts SET status=0, status_2=0 WHERE id=$id");
        echo json_encode(['success' => true]);
        break;

    // ========== Admin - Pedidos ==========
    case 'admin_pedidos_list':
        require_root();
        $mysqli = get_db();
        $id_status = isset($input['id_status']) ? intval($input['id_status']) : 0;
        $limit = min(200, max(1, intval($input['limit'] ?? 50)));
        $offset = max(0, intval($input['offset'] ?? 0));
        $where = "1=1";
        if ($id_status > 0) $where .= " AND p.id_status = $id_status";
        $sql = "SELECT p.id, s.st as status_nome, p.id_status, p.datahora FROM pedidos p
            INNER JOIN status_pedido s ON p.id_status = s.id ORDER BY p.id DESC LIMIT $limit OFFSET $offset";
        $rs = $mysqli->query($sql);
        $rows = [];
        if ($rs) while ($r = $rs->fetch_assoc()) $rows[] = $r;
        echo json_encode($rows);
        break;

    case 'admin_pedidos_get':
        require_root();
        $id = intval($input['id'] ?? 0);
        if ($id <= 0) { http_response_code(400); echo json_encode(['error' => 'ID inválido']); break; }
        $mysqli = get_db();
        $rs = $mysqli->query("SELECT p.id, c.nome, c.cnpj, c.tel, c.email, c.end, s.st as status_nome, p.id_status, p.datahora
            FROM pedidos p LEFT JOIN clientes c ON p.id_cliente = c.id
            INNER JOIN status_pedido s ON p.id_status = s.id WHERE p.id=$id");
        if (!$rs || !$pedido = $rs->fetch_assoc()) { http_response_code(404); echo json_encode(['error' => 'Pedido não encontrado']); break; }
        $rs2 = $mysqli->query("SELECT i.nome, pi.quant, i.valor, (i.valor*pi.quant) as subtotal
            FROM pedidos_itens pi INNER JOIN posts i ON i.id=pi.id_item WHERE pi.id_pedido=$id");
        $itens = [];
        $tot = 0;
        if ($rs2) { while ($r = $rs2->fetch_assoc()) { $itens[] = $r; $tot += floatval($r['subtotal']); } }
        $pedido['itens'] = $itens;
        $pedido['total'] = $tot;
        echo json_encode($pedido);
        break;

    case 'admin_pedidos_finalizar':
        require_root();
        $id = intval($input['id'] ?? 0);
        if ($id <= 0) { http_response_code(400); echo json_encode(['error' => 'ID inválido']); break; }
        $mysqli = get_db();
        $mysqli->query("UPDATE pedidos SET id_status=3 WHERE id=$id");
        echo json_encode(['success' => true]);
        break;

    // ========== Admin - BI / Relatórios ==========
    // Vendas = pedidos Fechados (2) ou Finalizados (3); data usa funções MySQL para evitar problema de timezone
    case 'admin_bi_relatorios':
        require_root();
        $mysqli = get_db();
        $out = [];

        // 1) Vendas por mês – últimos 6 meses (id_status 2 ou 3); mesma lógica de admin_bi_vendas_periodo (datas em PHP)
        $di = date('Y-m-01', strtotime('-5 months'));
        $df = date('Y-m-t', strtotime('now'));
        $di_esc = $mysqli->real_escape_string($di);
        $df_esc = $mysqli->real_escape_string($df);
        $rs = $mysqli->query("SELECT YEAR(p.datahora) as ano, MONTH(p.datahora) as mes, COUNT(DISTINCT p.id) as total_pedidos, COALESCE(SUM(pi.quant * i.valor), 0) as valor_total
            FROM pedidos p
            LEFT JOIN pedidos_itens pi ON pi.id_pedido = p.id
            LEFT JOIN posts i ON i.id = pi.id_item
            WHERE p.id_status IN (2, 3) AND p.datahora IS NOT NULL AND (p.datahora >= '$di_esc 00:00:00' AND p.datahora <= '$df_esc 23:59:59')
            GROUP BY YEAR(p.datahora), MONTH(p.datahora) ORDER BY ano, mes");
        $porMes = [];
        if ($rs) while ($r = $rs->fetch_assoc()) $porMes[(int)$r['ano'] . '-' . (int)$r['mes']] = ['total_pedidos' => (int)$r['total_pedidos'], 'valor_total' => round(floatval($r['valor_total']), 2)];
        $out['vendas_por_mes'] = [];
        for ($i = 5; $i >= 0; $i--) {
            $d = strtotime("-$i months");
            $ano = (int)date('Y', $d);
            $mes = (int)date('n', $d);
            $key = $ano . '-' . $mes;
            $row = $porMes[$key] ?? ['total_pedidos' => 0, 'valor_total' => 0];
            $out['vendas_por_mes'][] = ['ano' => $ano, 'mes' => $mes, 'total_pedidos' => (int)$row['total_pedidos'], 'valor_total' => round(floatval($row['valor_total']), 2)];
        }

        // 2) Pedidos por status
        $rs2 = $mysqli->query("SELECT p.id_status, s.st as nome, COUNT(p.id) as quantidade
            FROM pedidos p INNER JOIN status_pedido s ON p.id_status = s.id GROUP BY p.id_status, s.st ORDER BY p.id_status");
        $out['pedidos_por_status'] = [];
        if ($rs2) while ($r = $rs2->fetch_assoc()) $out['pedidos_por_status'][] = ['id_status' => (int)$r['id_status'], 'nome' => $r['nome'], 'quantidade' => (int)$r['quantidade']];

        // 3) Produtos mais vendidos (últimos 6 meses no MySQL; id_status 2 ou 3)
        $rs3 = $mysqli->query("SELECT i.id, i.nome, SUM(pi.quant) as quantidade, SUM(pi.quant * i.valor) as valor_total
            FROM pedidos_itens pi INNER JOIN posts i ON i.id = pi.id_item INNER JOIN pedidos p ON p.id = pi.id_pedido
            WHERE p.id_status IN (2, 3) AND p.datahora IS NOT NULL AND p.datahora >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
            GROUP BY i.id, i.nome ORDER BY quantidade DESC LIMIT 10");
        $out['produtos_mais_vendidos'] = [];
        if ($rs3) while ($r = $rs3->fetch_assoc()) $out['produtos_mais_vendidos'][] = ['id' => (int)$r['id'], 'nome' => $r['nome'], 'quantidade' => (int)$r['quantidade'], 'valor_total' => round(floatval($r['valor_total']), 2)];

        echo json_encode($out);
        break;

    case 'admin_bi_vendas_periodo':
        require_root();
        $data_inicio = trim($input['data_inicio'] ?? '');
        $data_fim = trim($input['data_fim'] ?? '');
        if ($data_inicio === '' || $data_fim === '') {
            http_response_code(400);
            echo json_encode(['error' => 'data_inicio e data_fim são obrigatórios (YYYY-MM-DD)']);
            break;
        }
        $mysqli = get_db();
        $di = $mysqli->real_escape_string($data_inicio);
        $df = $mysqli->real_escape_string($data_fim);
        $rs = $mysqli->query("SELECT YEAR(p.datahora) as ano, MONTH(p.datahora) as mes, COUNT(DISTINCT p.id) as total_pedidos, COALESCE(SUM(pi.quant * i.valor), 0) as valor_total
            FROM pedidos p
            LEFT JOIN pedidos_itens pi ON pi.id_pedido = p.id
            LEFT JOIN posts i ON i.id = pi.id_item
            WHERE p.id_status IN (2, 3) AND p.datahora IS NOT NULL AND (p.datahora >= '$di 00:00:00' AND p.datahora <= '$df 23:59:59')
            GROUP BY YEAR(p.datahora), MONTH(p.datahora) ORDER BY ano, mes");
        $vendas = [];
        $totPedidos = 0;
        $totValor = 0.0;
        if ($rs) {
            while ($r = $rs->fetch_assoc()) {
                $vendas[] = ['ano' => (int)$r['ano'], 'mes' => (int)$r['mes'], 'total_pedidos' => (int)$r['total_pedidos'], 'valor_total' => round(floatval($r['valor_total']), 2)];
                $totPedidos += (int)$r['total_pedidos'];
                $totValor += floatval($r['valor_total']);
            }
        }
        echo json_encode(['vendas_por_mes' => $vendas, 'total_pedidos' => $totPedidos, 'valor_total' => round($totValor, 2)]);
        break;

    case 'admin_bi_produtos_periodo':
        require_root();
        $data_inicio = trim($input['data_inicio'] ?? '');
        $data_fim = trim($input['data_fim'] ?? '');
        if ($data_inicio === '' || $data_fim === '') {
            http_response_code(400);
            echo json_encode(['error' => 'data_inicio e data_fim são obrigatórios (YYYY-MM-DD)']);
            break;
        }
        $mysqli = get_db();
        $di = $mysqli->real_escape_string($data_inicio);
        $df = $mysqli->real_escape_string($data_fim);
        $rs = $mysqli->query("SELECT i.id, i.nome, SUM(pi.quant) as quantidade, SUM(pi.quant * i.valor) as valor_total
            FROM pedidos_itens pi INNER JOIN posts i ON i.id = pi.id_item INNER JOIN pedidos p ON p.id = pi.id_pedido
            WHERE p.id_status IN (2, 3) AND p.datahora IS NOT NULL AND p.datahora >= '$di 00:00:00' AND p.datahora <= '$df 23:59:59'
            GROUP BY i.id, i.nome ORDER BY quantidade DESC LIMIT 20");
        $produtos = [];
        if ($rs) while ($r = $rs->fetch_assoc()) $produtos[] = ['id' => (int)$r['id'], 'nome' => $r['nome'], 'quantidade' => (int)$r['quantidade'], 'valor_total' => round(floatval($r['valor_total']), 2)];
        echo json_encode(['produtos_mais_vendidos' => $produtos]);
        break;

    case 'admin_bi_comparativo':
        require_root();
        $di1 = trim($input['data_inicio_1'] ?? '');
        $df1 = trim($input['data_fim_1'] ?? '');
        $di2 = trim($input['data_inicio_2'] ?? '');
        $df2 = trim($input['data_fim_2'] ?? '');
        if ($di1 === '' || $df1 === '' || $di2 === '' || $df2 === '') {
            http_response_code(400);
            echo json_encode(['error' => 'Os quatro campos de data são obrigatórios (YYYY-MM-DD)']);
            break;
        }
        $mysqli = get_db();
        $esc = function ($s) use ($mysqli) { return $mysqli->real_escape_string($s); };
        $periodo = function ($di, $df) use ($mysqli, $esc) {
            $di = $esc($di);
            $df = $esc($df);
            $tot = ['total_pedidos' => 0, 'valor_total' => 0.0, 'produtos_mais_vendidos' => []];
            $rs = $mysqli->query("SELECT COUNT(DISTINCT p.id) as np, COALESCE(SUM(pi.quant * i.valor), 0) as vt FROM pedidos p LEFT JOIN pedidos_itens pi ON pi.id_pedido = p.id LEFT JOIN posts i ON i.id = pi.id_item WHERE p.id_status IN (2, 3) AND p.datahora IS NOT NULL AND p.datahora >= '$di 00:00:00' AND p.datahora <= '$df 23:59:59'");
            if ($rs && $r = $rs->fetch_assoc()) { $tot['total_pedidos'] = (int)$r['np']; $tot['valor_total'] = round(floatval($r['vt']), 2); }
            $rs2 = $mysqli->query("SELECT i.id, i.nome, SUM(pi.quant) as quantidade, SUM(pi.quant * i.valor) as valor_total FROM pedidos_itens pi INNER JOIN posts i ON i.id = pi.id_item INNER JOIN pedidos p ON p.id = pi.id_pedido WHERE p.id_status IN (2, 3) AND p.datahora IS NOT NULL AND p.datahora >= '$di 00:00:00' AND p.datahora <= '$df 23:59:59' GROUP BY i.id, i.nome ORDER BY quantidade DESC LIMIT 10");
            if ($rs2) while ($r = $rs2->fetch_assoc()) $tot['produtos_mais_vendidos'][] = ['id' => (int)$r['id'], 'nome' => $r['nome'], 'quantidade' => (int)$r['quantidade'], 'valor_total' => round(floatval($r['valor_total']), 2)];
            return $tot;
        };
        echo json_encode(['periodo_1' => $periodo($di1, $df1), 'periodo_2' => $periodo($di2, $df2)]);
        break;

    case 'admin_bi_diagnostico':
        require_root();
        $mysqli = get_db();
        $out = ['por_status' => [], 'amostra_datahora' => [], 'total_pedidos' => 0];
        $rs = $mysqli->query("SELECT p.id_status, s.st as nome, COUNT(p.id) as qtd FROM pedidos p INNER JOIN status_pedido s ON s.id = p.id_status GROUP BY p.id_status, s.st ORDER BY p.id_status");
        if ($rs) while ($r = $rs->fetch_assoc()) { $out['por_status'][] = $r; $out['total_pedidos'] += (int)$r['qtd']; }
        $rs2 = $mysqli->query("SELECT id, id_status, datahora FROM pedidos WHERE datahora IS NOT NULL ORDER BY id DESC LIMIT 5");
        if ($rs2) while ($r = $rs2->fetch_assoc()) $out['amostra_datahora'][] = $r;
        echo json_encode($out);
        break;

    // ========== Admin - Categorias ==========
    case 'admin_categorias_list':
        require_root();
        $mysqli = get_db();
        $rs = $mysqli->query("SELECT id_cat, cat_name, cat_pai FROM cat ORDER BY cat_name");
        if (!$rs) {
            http_response_code(500);
            echo json_encode(['error' => 'Erro ao buscar categorias: ' . $mysqli->error]);
            break;
        }
        $rows = [];
        while ($r = $rs->fetch_assoc()) $rows[] = $r;
        echo json_encode($rows);
        break;

    case 'admin_categorias_save':
        require_root();
        $id = intval($input['id_cat'] ?? 0);
        $cat_name = trim($input['cat_name'] ?? '');
        $cat_pai = intval($input['cat_pai'] ?? 0);
        if (empty($cat_name)) { http_response_code(400); echo json_encode(['error' => 'cat_name obrigatório']); break; }
        $mysqli = get_db();
        $name_esc = $mysqli->real_escape_string($cat_name);
        if ($id > 0) {
            $mysqli->query("UPDATE cat SET cat_name='$name_esc', cat_pai=$cat_pai WHERE id_cat=$id");
            echo json_encode(['success' => true, 'id' => $id]);
        } else {
            $mysqli->query("INSERT INTO cat (cat_name, cat_pai) VALUES ('$name_esc', $cat_pai)");
            echo json_encode(['success' => true, 'id' => (int)$mysqli->insert_id]);
        }
        break;

    // ========== Admin - Times ==========
    case 'admin_times_list':
        require_root();
        $mysqli = get_db();
        $rs = $mysqli->query("SELECT id_time, nome FROM times ORDER BY nome");
        $rows = [];
        if ($rs) while ($r = $rs->fetch_assoc()) $rows[] = $r;
        echo json_encode($rows);
        break;

    case 'admin_times_save':
        require_root();
        $id = intval($input['id_time'] ?? 0);
        $nome = trim($input['nome'] ?? '');
        if (empty($nome)) { http_response_code(400); echo json_encode(['error' => 'nome obrigatório']); break; }
        $mysqli = get_db();
        $nome_esc = $mysqli->real_escape_string($nome);
        if ($id > 0) {
            $mysqli->query("UPDATE times SET nome='$nome_esc' WHERE id_time=$id");
            echo json_encode(['success' => true, 'id' => $id]);
        } else {
            $mysqli->query("INSERT INTO times (nome) VALUES ('$nome_esc')");
            echo json_encode(['success' => true, 'id' => (int)$mysqli->insert_id]);
        }
        break;

    // ========== Admin - Clientes ==========
    case 'admin_clientes_list':
        require_root();
        $mysqli = get_db();
        $busca = trim($input['busca'] ?? '');
        $limit = min(200, max(1, intval($input['limit'] ?? 50)));
        $offset = max(0, intval($input['offset'] ?? 0));
        $where = "1=1";
        if ($busca !== '') {
            $b = $mysqli->real_escape_string($busca);
            $where .= " AND (nome LIKE '%$b%' OR cnpj LIKE '%$b%' OR email LIKE '%$b%')";
        }
        $rs = $mysqli->query("SELECT id, nome, cnpj, tel, email, end FROM clientes WHERE $where ORDER BY nome LIMIT $limit OFFSET $offset");
        $rows = [];
        if ($rs) while ($r = $rs->fetch_assoc()) $rows[] = $r;
        echo json_encode($rows);
        break;

    case 'admin_clientes_get':
        require_root();
        $id = intval($input['id'] ?? 0);
        if ($id <= 0) { http_response_code(400); echo json_encode(['error' => 'ID inválido']); break; }
        $mysqli = get_db();
        $rs = $mysqli->query("SELECT id, nome, cnpj, tel, email, end FROM clientes WHERE id=$id");
        if (!$rs || !$row = $rs->fetch_assoc()) { http_response_code(404); echo json_encode(['error' => 'Cliente não encontrado']); break; }
        echo json_encode($row);
        break;

    case 'admin_clientes_reset_senha':
        require_root();
        $id_cliente = intval($input['id_cliente'] ?? 0);
        if ($id_cliente <= 0) { http_response_code(400); echo json_encode(['error' => 'ID do cliente inválido']); break; }
        $senha_padrao = 'fanaticosbahia';
        $mysqli = get_db();
        $senha_hash = $mysqli->real_escape_string(hash_password_legacy($senha_padrao));
        $rs = $mysqli->query("UPDATE clientes_pass SET senha='$senha_hash' WHERE id_cliente=$id_cliente");
        if (!$rs || $mysqli->affected_rows === 0) {
            http_response_code(400);
            echo json_encode(['error' => 'Cliente não possui cadastro de senha']);
            break;
        }
        echo json_encode(['success' => true, 'mensagem' => 'Senha alterada para: ' . $senha_padrao]);
        break;

    // ========== Admin - Dados Empresa ==========
    case 'admin_dados_empresa_get':
        require_root();
        $mysqli = get_db();
        $rs = $mysqli->query("SELECT id, nome, email, tel, end FROM dados_empresa WHERE id=1");
        if (!$rs || !$row = $rs->fetch_assoc()) { echo json_encode([]); break; }
        echo json_encode($row);
        break;

    case 'admin_dados_empresa_save':
        require_root();
        $mysqli = get_db();
        $nome_esc  = $mysqli->real_escape_string(trim($input['nome'] ?? ''));
        $email_esc = $mysqli->real_escape_string(trim($input['email'] ?? ''));
        $tel_esc = $mysqli->real_escape_string(trim($input['tel'] ?? ''));
        $end_esc = $mysqli->real_escape_string(trim($input['end'] ?? ''));
        $rs = $mysqli->query("SELECT id FROM dados_empresa WHERE id=1");
        if ($rs && $rs->num_rows > 0) {
            $mysqli->query("UPDATE dados_empresa SET nome='$nome_esc', email='$email_esc', tel='$tel_esc', end='$end_esc' WHERE id=1");
        } else {
            $mysqli->query("INSERT INTO dados_empresa (id, nome, email, tel, end) VALUES (1, '$nome_esc', '$email_esc', '$tel_esc', '$end_esc')");
        }
        echo json_encode(['success' => true]);
        break;

    case 'admin_alterar_senha':
        $payload = require_root();
        $id_usuario = (int)$payload['id_usuario'];
        $senha_atual = $input['senha_atual'] ?? '';
        $senha_nova = $input['senha_nova'] ?? '';
        $senha_confirmar = $input['senha_confirmar'] ?? '';
        if (empty($senha_atual) || empty($senha_nova) || empty($senha_confirmar)) {
            http_response_code(400);
            echo json_encode(['error' => 'Todos os campos são obrigatórios']);
            break;
        }
        if ($senha_nova !== $senha_confirmar) {
            http_response_code(400);
            echo json_encode(['error' => 'Nova senha e confirmação não conferem']);
            break;
        }
        $mysqli = get_db();
        $senha_hash_atual = hash_password_legacy($senha_atual);
        $rs = $mysqli->query("SELECT id_usuario FROM usuario WHERE id_usuario = $id_usuario AND senha = '" . $mysqli->real_escape_string($senha_hash_atual) . "'");
        if (!$rs || $rs->num_rows === 0) {
            http_response_code(400);
            echo json_encode(['error' => 'Senha atual incorreta']);
            break;
        }
        $senha_hash_nova = $mysqli->real_escape_string(hash_password_legacy($senha_nova));
        $mysqli->query("UPDATE usuario SET senha = '$senha_hash_nova' WHERE id_usuario = $id_usuario");
        echo json_encode(['success' => true]);
        break;

    default:
        http_response_code(404);
        echo json_encode(['error' => 'Ação não encontrada']);
}

/**
 * Validação de CNPJ (compatível com legado fx.php)
 */
function valida_cnpj_legacy(string $cnpj): bool {
    $cnpj = preg_replace('/[^0-9]/', '', $cnpj);
    if (strlen($cnpj) !== 14) return false;
    $original = $cnpj;
    $primeiros12 = substr($cnpj, 0, 12);
    $calculo = 0;
    $pos = 5;
    for ($i = 0; $i < 12; $i++) {
        $calculo += (int)$cnpj[$i] * $pos;
        $pos = ($pos <= 2) ? 9 : $pos - 1;
    }
    $d1 = ($calculo % 11) < 2 ? 0 : 11 - ($calculo % 11);
    $primeiros12 .= $d1;
    $calculo = 0;
    $pos = 6;
    for ($i = 0; $i < 13; $i++) {
        $calculo += (int)$primeiros12[$i] * $pos;
        $pos = ($pos <= 2) ? 9 : $pos - 1;
    }
    $d2 = ($calculo % 11) < 2 ? 0 : 11 - ($calculo % 11);
    $cnpj = $primeiros12 . $d2;
    return $cnpj === $original;
}
