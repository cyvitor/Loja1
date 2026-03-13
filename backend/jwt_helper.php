<?php
/**
 * Helper JWT - encode/decode sem dependências externas
 * Algoritmo HS256
 */

function jwt_encode(array $payload, string $key, string $alg = 'HS256'): string {
    $header = [
        'typ' => 'JWT',
        'alg' => $alg,
    ];
    $headerEnc = base64url_encode(json_encode($header));
    $payloadEnc = base64url_encode(json_encode($payload));
    $signatureInput = $headerEnc . '.' . $payloadEnc;
    $signature = hash_hmac('sha256', $signatureInput, $key, true);
    $signatureEnc = base64url_encode($signature);
    return $signatureInput . '.' . $signatureEnc;
}

function jwt_decode(string $jwt, string $key, string $alg = 'HS256') {
    $parts = explode('.', $jwt);
    if (count($parts) !== 3) {
        return false;
    }
    [$headerEnc, $payloadEnc, $signatureEnc] = $parts;
    $signatureInput = $headerEnc . '.' . $payloadEnc;
    $expectedSig = base64url_encode(hash_hmac('sha256', $signatureInput, $key, true));
    if (!hash_equals($expectedSig, $signatureEnc)) {
        return false;
    }
    $payload = json_decode(base64url_decode($payloadEnc), true);
    if ($payload === null) {
        return false;
    }
    if (isset($payload['exp']) && $payload['exp'] < time()) {
        return false; // Token expirado
    }
    return $payload;
}

function base64url_encode(string $data): string {
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function base64url_decode(string $data): string {
    $remainder = strlen($data) % 4;
    if ($remainder) {
        $data .= str_repeat('=', 4 - $remainder);
    }
    return base64_decode(strtr($data, '-_', '+/'));
}
