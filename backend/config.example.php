<?php
/**
 * Exemplo de configuração - copie para config.php e ajuste as credenciais
 * NÃO commitar config.php com credenciais em repositório público
 */

return [
    'host'     => 'localhost',
    'user'     => 'seu_usuario',
    'password' => 'sua_senha',
    'database' => 'fanatic3_bd',
    'charset'  => 'utf8',
    'REQUEST_LOGS' => false,
    'JWT_SECRET'   => getenv('JWT_SECRET') ?: 'chave_secreta_forte_em_producao',  // Em produção, use variável de ambiente
    'JWT_EXPIRY'   => 3600,
    'UPLOAD_PATH'  => __DIR__ . '/../fanaticos_frontend/public/produtos_img',  // Pasta para upload de fotos de produtos
    // CORS: origens permitidas (sem barra final)
    'CORS_ALLOWED_ORIGINS' => [
        'https://fanaticosbahia.com.br',           // Produção - frontend
        'https://vh5.xyz',                         // Backup/contingência - frontend
        'http://localhost',                        // Desenvolvimento local
        'http://localhost:5173',                  // Vite dev server
        'http://127.0.0.1',                        // Localhost alternativo
        'http://127.0.0.1:5173',                   // Vite dev server alternativo
    ],
];
