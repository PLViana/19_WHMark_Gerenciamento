<?php

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../../comum/conexao.php';

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    resposta(405, 'erro', 'Método não permitido.');
}

/* ===================== DADOS ===================== */
$idVendedor = (int) ($_POST['id_vendedor'] ?? 0);
$idProduto  = (int) ($_POST['id_produto']  ?? 0);
$ativoRaw   = $_POST['ativo'] ?? null;

if ($idVendedor <= 0) {
    resposta(400, 'erro', 'Vendedor inválido.');
}

if ($idProduto <= 0) {
    resposta(400, 'erro', 'Produto inválido.');
}

if ($ativoRaw === null || ($ativoRaw !== '0' && $ativoRaw !== '1' && $ativoRaw !== 0 && $ativoRaw !== 1)) {
    resposta(400, 'erro', 'Status do produto inválido.');
}

$ativo = (int) $ativoRaw;

/* ===================== LOJA DO VENDEDOR ===================== */
$sqlLoja = "SELECT id FROM lojas WHERE id_vendedor = $idVendedor LIMIT 1";
$resLoja = mysqli_query($conn, $sqlLoja);

if (!$resLoja) {
    resposta(500, 'erro', 'Erro ao consultar a loja.');
}

if (mysqli_num_rows($resLoja) === 0) {
    resposta(404, 'erro', 'Você ainda não tem uma loja.');
}

$loja   = mysqli_fetch_assoc($resLoja);
$idLoja = (int) $loja['id'];

/* ===================== ATUALIZA STATUS ===================== */
$sql = "UPDATE produtos
        SET ativo = $ativo
        WHERE id = $idProduto
        AND id_loja = $idLoja
        LIMIT 1";

if (!mysqli_query($conn, $sql)) {
    error_log('Erro ao alternar status do produto: ' . mysqli_error($conn));
    resposta(500, 'erro', 'Não foi possível atualizar o status do produto.');
}

mysqli_close($conn);

resposta(200, 'sucesso', $ativo === 1 ? 'Produto ativado!' : 'Produto desativado!', [
    'id'    => $idProduto,
    'ativo' => $ativo
]);
