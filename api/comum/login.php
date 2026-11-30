<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/conexao.php';

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    resposta(405, 'erro', 'Método não permitido.');
}

/* 1. Entrada */
$emailBruto = trim($_POST['email'] ?? '');
$senhaBruta = $_POST['senha'] ?? '';

/* 2. Validação */
if ($emailBruto === '' || $senhaBruta === '') {
    resposta(400, 'erro', 'Preencha todos os campos obrigatórios.');
}

if (!filter_var($emailBruto, FILTER_VALIDATE_EMAIL)) {
    resposta(400, 'erro', 'Informe um e-mail válido.');
}

/* 3. Sanitização */
$email = limpar($conn, $emailBruto);

/* 4. Query (somente tabela vendedor) */
$sql = "SELECT id, nome, email, telefone, documento, senha FROM vendedor WHERE email = '$email' LIMIT 1";
$res = mysqli_query($conn, $sql);

if (!$res) {
    mysqli_close($conn);
    resposta(500, 'erro', 'Erro ao consultar o banco de dados.');
}

$vendedor = mysqli_fetch_assoc($res);
mysqli_close($conn);

if (!$vendedor || !password_verify($senhaBruta, $vendedor['senha'])) {
    resposta(401, 'erro', 'E-mail ou senha inválidos.');
}

/* 5. Resposta */
$dados = [
    'id'        => (int) $vendedor['id'],
    'tipo'      => 'vendedor',
    'nome'      => $vendedor['nome'] ?? '',
    'email'     => $vendedor['email'] ?? '',
    'telefone'  => $vendedor['telefone'] ?? '',
    'documento' => $vendedor['documento'] ?? ''
];

resposta(200, 'sucesso', 'Login realizado com sucesso!', $dados);
