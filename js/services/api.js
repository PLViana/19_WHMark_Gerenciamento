import { INITIAL_STORES } from './mockData.js';
import { normalizarTema } from '../utils/theme.js';

function gerarIniciais(nome) {
  const partes = String(nome || '').trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return 'WM';
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return (partes[0][0] + partes[1][0]).toUpperCase();
}

/**
 * Helper POST seguindo o padrão WHMark (FormData + API(rota)).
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
    const res = await postApi('api/vendedor/perfil/perfil_vendedor.php', { id_vendedor: idUser });
    if (res && res.status === 'sucesso' && res.dados) {
      return { ...res.dados, tipo: 'vendedor' };
    }
  } catch {
    // Mantém os dados salvos no localStorage pelo login.php
  }
  return null;
}

export async function fetchLojaVendedor(idVendedor) {
  if (!idVendedor) return null;
  try {
    const res = await postApi('api/vendedor/lojas/loja_vendedor.php', {
      id_vendedor: idVendedor,
    });
    if (res && res.status === 'sucesso' && res.dados) {
      return res.dados;
    }
  } catch {
    // Fallback para dados locais caso o servidor esteja indisponível
  }
  return null;
}

const URL_MARKETPLACE_LOJA = 'https://kenzobr.github.io/WHMark/loja_dados.html?id=';

export function getStorePublicUrl(store) {
  const idLoja = store?.dbData?.id ?? store?.id ?? '';
  return `${URL_MARKETPLACE_LOJA}${encodeURIComponent(String(idLoja))}`;
}

export async function fetchStores(idUser) {
  const template = JSON.parse(JSON.stringify(INITIAL_STORES[0]));
  const resultadoDb = await fetchLojaVendedor(idUser);

  if (resultadoDb) {
    const listaDb = Array.isArray(resultadoDb) ? resultadoDb : [resultadoDb];
    const lojasVendedor = listaDb
      .filter((loja) => loja && loja.id !== undefined && loja.id !== null)
      .filter((loja) => !loja.id_vendedor || Number(loja.id_vendedor) === Number(idUser))
      .map((lojaDb) => {
        const base = JSON.parse(JSON.stringify(template));
        const nomeLoja = lojaDb.nome || base.name;
        const publicUrl = `${URL_MARKETPLACE_LOJA}${encodeURIComponent(String(lojaDb.id))}`;
        return {
          ...base,
          id: String(lojaDb.id),
          idVendedor: Number(lojaDb.id_vendedor || idUser),
          name: nomeLoja,
          groupName: lojaDb.categoria || lojaDb.especialidade || base.groupName,
          initials: gerarIniciais(nomeLoja),
          slug: publicUrl,
          publicUrl,
          logo: lojaDb.logo || '',
          tema: normalizarTema(lojaDb),
          fromDb: true,
          dbData: lojaDb,
        };
      });

    if (lojasVendedor.length > 0) {
      return lojasVendedor;
    }
  }

  return [
    {
      ...template,
      idVendedor: Number(idUser || 0),
      fromDb: false,
    },
  ];
}

const STATUS_CODE_TO_KEY = {
  1: 'aguardando',
  2: 'em_andamento',
  3: 'concluido',
  4: 'cancelado',
};

function formatarDataPedido(dataStr) {
  if (!dataStr) return '';
  const normalizada = String(dataStr).replace(' ', 'T');
  const d = new Date(normalizada);
  if (Number.isNaN(d.getTime())) return String(dataStr);
  return d.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export async function fetchPedidosVendedor(idVendedor, status = 0) {
  if (!idVendedor) return null;
  try {
    const res = await postApi('api/vendedor/pedidos/listar_pedidos.php', {
      id_vendedor: idVendedor,
      status,
    });
    if (!res || res.status !== 'sucesso' || !res.dados) {
      return {
        erro: res?.mensagem || 'Não foi possível carregar os pedidos.',
      };
    }

    const dados = res.dados;
    const pedidos = (dados.pedidos || []).map((p) => {
      const itensArr = Array.isArray(p.itens) ? p.itens : [];
      const resumoItens =
        itensArr.length > 0
          ? itensArr.map((i) => `${i.quantidade}x ${i.nome}`).join(', ')
          : 'Sem itens informados';
      const statusCode = Number(p.status || 1);
      return {
        id: `#${p.id}`,
        rawId: Number(p.id),
        customer: p.cliente?.nome || 'Cliente removido',
        customerEmail: p.cliente?.email || '',
        phone: p.cliente?.telefone || '',
        items: resumoItens,
        itensDetalhados: itensArr,
        total: Number(p.total || 0),
        statusCode,
        status: STATUS_CODE_TO_KEY[statusCode] || 'aguardando',
        observacao: p.observacao || '',
        formaPagamento: p.forma_pagamento || 'Não informada',
        data: p.data || '',
        timeAgo: formatarDataPedido(p.data),
        deliveryInfo: p.forma_pagamento ? `Pagamento: ${p.forma_pagamento}` : 'Pedido WHMark',
        fromDb: true,
      };
    });

    return {
      resumo: dados.resumo || { aguardando: 0, em_andamento: 0, concluido: 0, cancelado: 0 },
      mes: {
        quantidade: Number(dados.mes?.quantidade || 0),
        total: Number(dados.mes?.total || 0),
      },
      pedidos,
    };
  } catch {
    return { erro: 'Erro ao conectar com o servidor de pedidos.' };
  }
}

export async function patchOrderStatus(idVendedor, idPedido, novoStatusCode, codigo = '') {
  if (!idVendedor || !idPedido) {
    return { status: 'erro', mensagem: 'Dados do pedido inválidos.' };
  }

  const campos = {
    id_vendedor: idVendedor,
    id_pedido: idPedido,
    status: novoStatusCode,
  };

  if (Number(novoStatusCode) === 3) {
    campos.codigo = String(codigo || '').replace(/\D/g, '');
  }

  try {
    return await postApi('api/vendedor/pedidos/atualizar_status_pedido.php', campos);
  } catch {
    return { status: 'erro', mensagem: 'Erro ao atualizar status do pedido.' };
  }
}

export async function patchStoreOpen(_idUser, _storeId, _isOpen) {
  return { status: 'sucesso' };
}

export async function fetchCategoriasProdutos() {
  try {
    const res = await postApi('api/comum/categorias_produtos.php', {});
    if (res && res.status === 'sucesso' && Array.isArray(res.dados)) {
      return res.dados.map((c) => ({
        id: Number(c.id),
        nome: c.nome || '',
      }));
    }
  } catch {
    // Sem categorias carregadas
  }
  return [];
}

function lerStatusProdutosLocal(idVendedor) {
  try {
    return JSON.parse(localStorage.getItem(`produtos_ativos_${idVendedor}`) || '{}');
  } catch {
    return {};
  }
}

function salvarStatusProdutoLocal(idVendedor, productId, available) {
  try {
    const mapa = lerStatusProdutosLocal(idVendedor);
    mapa[String(productId)] = Boolean(available);
    localStorage.setItem(`produtos_ativos_${idVendedor}`, JSON.stringify(mapa));
  } catch {
    // Sem acesso ao localStorage
  }
}

export async function fetchProdutosVendedor(idVendedor) {
  if (!idVendedor) return null;
  try {
    const res = await postApi('api/vendedor/produtos/listar_produtos.php', {
      id_vendedor: idVendedor,
    });
    if (!res || res.status !== 'sucesso' || !Array.isArray(res.dados)) {
      return {
        erro: res?.mensagem || 'Não foi possível carregar os produtos.',
      };
    }

    const statusLocal = lerStatusProdutosLocal(idVendedor);

    const produtos = res.dados.map((p) => {
      const imagemRel = p.imagem || '';
      const imageUrl =
        imagemRel && typeof window.API === 'function' ? window.API(imagemRel) : imagemRel;
      const temAtivoNoBanco = p.ativo !== undefined && p.ativo !== null && p.ativo !== '';
      const idStr = String(p.id);
      const available = temAtivoNoBanco
        ? Number(p.ativo) === 1
        : statusLocal[idStr] !== undefined
          ? Boolean(statusLocal[idStr])
          : true;

      return {
        id: idStr,
        rawId: Number(p.id),
        idCategoria: Number(p.id_categoria || 0),
        category: p.categoria || 'Sem categoria',
        name: p.nome || '',
        price: Number(p.valor || 0),
        description: p.descricao || '',
        specification: p.especificacao || '',
        image: imagemRel,
        imageUrl,
        duration:
          p.duracao !== null && p.duracao !== undefined && p.duracao !== ''
            ? Number(p.duracao)
            : null,
        stockLabel: p.descricao || '',
        available,
        fromDb: true,
      };
    });

    return { produtos };
  } catch {
    return { erro: 'Erro ao conectar com o servidor de produtos.' };
  }
}

export async function saveProdutoVendedor(formData, isEdit = false) {
  const rota = isEdit
    ? 'api/vendedor/produtos/atualizar_produto.php'
    : 'api/vendedor/produtos/criar_produto.php';
  const url = typeof window.API === 'function' ? window.API(rota) : rota;
  try {
    const resposta = await fetch(url, { method: 'POST', body: formData });
    return await resposta.json();
  } catch {
    return { status: 'erro', mensagem: 'Erro ao salvar o produto no servidor.' };
  }
}

export async function deleteProdutoVendedor(idVendedor, idProduto) {
  if (!idVendedor || !idProduto) {
    return { status: 'erro', mensagem: 'Produto inválido.' };
  }
  try {
    return await postApi('api/vendedor/produtos/excluir_produto.php', {
      id_vendedor: idVendedor,
      id_produto: idProduto,
    });
  } catch {
    return { status: 'erro', mensagem: 'Erro ao excluir o produto no servidor.' };
  }
}

export async function fetchHorariosVendedor(idVendedor) {
  if (!idVendedor) return null;
  try {
    const res = await postApi('api/vendedor/lojas/listar_horarios.php', {
      id_vendedor: idVendedor,
    });
    if (!res || res.status !== 'sucesso' || !res.dados) {
      return {
        erro: res?.mensagem || 'Não foi possível carregar os horários.',
      };
    }
    return {
      categoria: res.dados.categoria || '',
      horarios: Array.isArray(res.dados.horarios) ? res.dados.horarios : [],
    };
  } catch {
    return { erro: 'Erro ao conectar com o servidor de horários.' };
  }
}

export async function saveHorariosVendedor(idVendedor, horarios) {
  if (!idVendedor) {
    return { status: 'erro', mensagem: 'Vendedor inválido.' };
  }
  try {
    return await postApi('api/vendedor/lojas/salvar_horarios.php', {
      id_vendedor: idVendedor,
      horarios: JSON.stringify(horarios),
    });
  } catch {
    return { status: 'erro', mensagem: 'Erro ao salvar os horários no servidor.' };
  }
}

export async function fetchMovimentacoesVendedor(idVendedor) {
  if (!idVendedor) return null;
  try {
    const res = await postApi('api/vendedor/financeiro/listar_movimentacoes.php', {
      id_vendedor: idVendedor,
    });
    if (!res || res.status !== 'sucesso' || !res.dados) {
      return {
        erro: res?.mensagem || 'Não foi possível carregar as movimentações.',
      };
    }

    const dados = res.dados;
    const totais = dados.totais || {};
    const movimentacoes = (dados.movimentacoes || []).map((m) => ({
      id: Number(m.id),
      idPedido: m.id_pedido !== null && m.id_pedido !== undefined ? Number(m.id_pedido) : null,
      tipo: Number(m.tipo || 1),
      valor: Number(m.valor || 0),
      descricao: m.descricao || (m.id_pedido ? `Pedido nº ${m.id_pedido}` : 'Movimentação'),
      formaPagamento: m.forma_pagamento || '',
      data: m.data || '',
      dataFormatada: formatarDataPedido(m.data),
    }));

    return {
      totais: {
        hoje: Number(totais.hoje || 0),
        semana: Number(totais.semana || 0),
        mes: Number(totais.mes || 0),
        vendasMes: Number(totais.vendas_mes || 0),
      },
      movimentacoes,
    };
  } catch {
    return { erro: 'Erro ao conectar com o servidor financeiro.' };
  }
}

export async function fetchProdutosNoCarrinho(idVendedor) {
  if (!idVendedor) return null;
  try {
    const res = await postApi('api/vendedor/produtos/produtos_no_carrinho.php', {
      id_vendedor: idVendedor,
    });
    if (res && res.status === 'sucesso' && res.dados) {
      return {
        totalUnidades: Number(res.dados.total_unidades || 0),
        produtosDistintos: Number(res.dados.produtos_distintos || 0),
        clientes: Number(res.dados.clientes || 0),
        disponivel: true,
      };
    }
  } catch {
    // Endpoint ainda não publicado no servidor remoto
  }
  return {
    totalUnidades: 0,
    produtosDistintos: 0,
    clientes: 0,
    disponivel: false,
  };
}

export async function patchProductAvailability(idUser, _storeId, productId, available) {
  salvarStatusProdutoLocal(idUser, productId, available);

  try {
    const res = await postApi('api/vendedor/produtos/alternar_status_produto.php', {
      id_vendedor: idUser,
      id_produto: Number(String(productId).replace(/\D/g, '')) || productId,
      ativo: available ? 1 : 0,
    });
    if (res && res.status === 'sucesso') {
      return res;
    }
  } catch {
    // Endpoint opcional no servidor remoto; status já salvo no localStorage
  }

  return {
    status: 'sucesso',
    localOnly: true,
    mensagem: available ? 'Produto ativado!' : 'Produto desativado!',
  };
}

export async function patchStoreTheme(idUser, store, tema) {
  const temaSeguro = normalizarTema(tema);

  if (!idUser || !store || !store.dbData) {
    return { status: 'sucesso', localOnly: true };
  }

  const d = store.dbData;
  try {
    const res = await postApi('api/vendedor/lojas/atualizar_loja.php', {
      id_vendedor: idUser,
      nome: d.nome || store.name || 'Minha Loja',
      especialidade: d.especialidade || 'Geral',
      categoria: d.categoria || 'Geral',
      descricao: d.descricao || 'Loja WHMark',
      cidade: d.cidade || 'Não informada',
      estado: d.estado || 'PR',
      bairro: d.bairro || 'Centro',
      cor_header: temaSeguro.cor_header,
      cor_texto_header: temaSeguro.cor_texto_header,
      cor_fundo: temaSeguro.cor_fundo,
      cor_texto: temaSeguro.cor_texto,
      cor_destaque: temaSeguro.cor_destaque,
    });

    if (res && res.status === 'sucesso') {
      store.dbData = { ...d, ...temaSeguro };
    }
    return res;
  } catch {
    return { status: 'erro', mensagem: 'Não foi possível salvar o tema no servidor.' };
  }
}
