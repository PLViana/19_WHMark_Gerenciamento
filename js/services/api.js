import { INITIAL_STORES } from './mockData.js';

/**
 * Helper POST seguindo o padrão WHMark (FormData + API(rota)).
 * Os endpoints de gerenciamento ainda usam mock em memória; basta apontar
 * para os endpoints PHP em api/vendedor/... quando estiverem criados.
 */
export async function postApi(rota, campos = {}) {
  const form = new FormData();
  for (const [chave, valor] of Object.entries(campos)) {
    if (valor !== undefined && valor !== null) {
      form.append(chave, String(valor));
    }
  }
  const url = typeof window.API === 'function' ? window.API(rota) : rota;
  const resposta = await fetch(url, { method: 'POST', body: form });
  return resposta.json();
}

export async function fetchUsuarioSessao(idUser) {
  try {
    const res = await postApi('api/comum/usuario.php', { id_user: idUser });
    if (res && res.status === 'sucesso' && res.dados) {
      return res.dados;
    }
  } catch {
    // Mantém os dados salvos no localStorage pelo login.php
  }
  return null;
}

export async function fetchStores(_idUser) {
  return JSON.parse(JSON.stringify(INITIAL_STORES));
}

export async function patchOrderStatus(_idUser, _storeId, _orderId, _nextStatus) {
  return { status: 'sucesso' };
}

export async function patchStoreOpen(_idUser, _storeId, _isOpen) {
  return { status: 'sucesso' };
}

export async function patchProductAvailability(_idUser, _storeId, _productId, _available) {
  return { status: 'sucesso' };
}

export async function patchStoreTheme(_idUser, _storeId, _tema) {
  return { status: 'sucesso' };
}
