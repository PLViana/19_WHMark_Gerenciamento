export const COR_HEX = /^#[0-9a-fA-F]{6}$/;

export const TEMA_PADRAO = {
  cor_header: '#111111',
  cor_texto_header: '#ffffff',
  cor_fundo: '#f5f5f5',
  cor_texto: '#111111',
  cor_destaque: '#111111',
};

export function normalizarTema(dados) {
  const origem = dados || {};
  return {
    cor_header: COR_HEX.test(origem.cor_header) ? origem.cor_header : TEMA_PADRAO.cor_header,
    cor_texto_header: COR_HEX.test(origem.cor_texto_header)
      ? origem.cor_texto_header
      : TEMA_PADRAO.cor_texto_header,
    cor_fundo: COR_HEX.test(origem.cor_fundo) ? origem.cor_fundo : TEMA_PADRAO.cor_fundo,
    cor_texto: COR_HEX.test(origem.cor_texto) ? origem.cor_texto : TEMA_PADRAO.cor_texto,
    cor_destaque: COR_HEX.test(origem.cor_destaque) ? origem.cor_destaque : TEMA_PADRAO.cor_destaque,
  };
}

/* Texto preto ou branco conforme a luminância do fundo */
export function corContraste(hex) {
  const r = parseInt(hex.substring(1, 3), 16);
  const g = parseInt(hex.substring(3, 5), 16);
  const b = parseInt(hex.substring(5, 7), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? '#111111' : '#ffffff';
}

export function aplicarTema(t) {
  if (!t) return;
  const raiz = document.documentElement;
  const cores = {
    '--tema-header': t.cor_header,
    '--tema-texto-header': t.cor_texto_header,
    '--tema-fundo': t.cor_fundo,
    '--tema-texto': t.cor_texto,
    '--tema-destaque': t.cor_destaque,
  };

  for (const v in cores) {
    if (COR_HEX.test(cores[v])) {
      raiz.style.setProperty(v, cores[v]);
    }
  }

  if (COR_HEX.test(t.cor_destaque)) {
    raiz.style.setProperty('--tema-texto-destaque', corContraste(t.cor_destaque));
  }

  raiz.classList.add('tema');
}

export function salvarTema(storeId, tema) {
  try {
    localStorage.setItem(`tema_${storeId}`, JSON.stringify(tema));
    localStorage.setItem('tema_ultimo', JSON.stringify(tema));
  } catch {
    // Sem acesso ao localStorage
  }
}

export function temaSalvo(storeId) {
  try {
    return JSON.parse(localStorage.getItem(`tema_${storeId}`) || 'null');
  } catch {
    return null;
  }
}

export function limparTema() {
  const raiz = document.documentElement;
  [
    '--tema-header',
    '--tema-texto-header',
    '--tema-fundo',
    '--tema-texto',
    '--tema-destaque',
    '--tema-texto-destaque',
  ].forEach((v) => raiz.style.removeProperty(v));
  raiz.classList.remove('tema');
}
