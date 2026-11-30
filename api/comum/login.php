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

/* 4. Query */
$sql = "SELECT id, tipo, nome, email, telefone, senha FROM usuarios WHERE email = '$email' LIMIT 1";
$res = mysqli_query($conn, $sql);

if (!$res) {
    mysqli_close($conn);
    resposta(500, 'erro', 'Erro ao consultar o banco de dados.');
}

$usuario = mysqli_fetch_assoc($res);
mysqli_close($conn);

if (!$usuario || !password_verify($senhaBruta, $usuario['senha'])) {
    resposta(401, 'erro', 'E-mail ou senha inválidos.');
}

/* 5. Resposta */
$dados = [
    'id'       => (int) $usuario['id'],
    'tipo'     => $usuario['tipo'] ?? '',
    'nome'     => $usuario['nome'] ?? '',
    'email'    => $usuario['email'] ?? '',
    'telefone' => $usuario['telefone'] ?? ''
];

resposta(200, 'sucesso', 'Login realizado com sucesso!', $dados);
