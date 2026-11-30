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
$idUser = (int) ($_POST['id_user'] ?? 0);

/* 2. Validação */
if ($idUser <= 0) {
    resposta(400, 'erro', 'ID do usuário inválido.');
}

/* 3. Query (somente tabela vendedor) */
$sql = "SELECT id, nome, email, telefone, documento FROM vendedor WHERE id = $idUser LIMIT 1";
$res = mysqli_query($conn, $sql);

if (!$res) {
    mysqli_close($conn);
    resposta(500, 'erro', 'Erro ao consultar o banco de dados.');
}

$vendedor = mysqli_fetch_assoc($res);
mysqli_close($conn);

if (!$vendedor) {
    resposta(404, 'erro', 'Vendedor não encontrado.');
}

/* 4. Resposta */
$dados = [
    'id'        => (int) $vendedor['id'],
    'tipo'      => 'vendedor',
    'nome'      => $vendedor['nome'] ?? '',
    'email'     => $vendedor['email'] ?? '',
    'telefone'  => $vendedor['telefone'] ?? '',
    'documento' => $vendedor['documento'] ?? ''
];

resposta(200, 'sucesso', 'Usuário carregado com sucesso!', $dados);
