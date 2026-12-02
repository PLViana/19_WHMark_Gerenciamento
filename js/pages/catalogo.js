import { state } from '../state/store.js';
import { escapeHtml, formatCurrency } from '../utils/format.js';

export function renderCatalogoPage(store) {
  const products = Array.isArray(store.products) ? store.products : [];

  const listHtml = products
    .map((p) => {
      const isOpen = state.expandedProductId === p.id;
      const thumbHtml = p.imageUrl
        ? `<img class="item-img" src="${escapeHtml(p.imageUrl)}" alt="${escapeHtml(p.name)}" loading="lazy" />`
        : `<div class="item-img" style="display:flex;align-items:center;justify-content:center;opacity:0.55">
             <i data-lucide="package" width="24" height="24"></i>
           </div>`;

      const ativo = p.available !== false;
      return `
        <article class="item-lista ${isOpen ? 'aberto' : ''}" style="${ativo ? '' : 'opacity:0.68'}">
          <div class="item-linha expandivel" data-action="toggle-product-detail" data-id="${escapeHtml(p.id)}">
            ${thumbHtml}
            <div style="flex:1;min-width:0">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                <strong style="font-size:15px">${escapeHtml(p.name)}</strong>
                <span class="chip-pilula">${escapeHtml(p.category)}</span>
                <span class="chip-pilula" style="${ativo ? '' : 'color:var(--cor-perigo)'}">${ativo ? 'Ativo' : 'Inativo'}</span>
                ${p.duration ? `<span class="chip-pilula">${p.duration} min</span>` : ''}
              </div>
              <div style="font-size:12px;opacity:0.72;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">
                ${escapeHtml(p.description || p.stockLabel || '')}
              </div>
            </div>
            <div style="text-align:right;flex-shrink:0;display:flex;flex-direction:column;align-items:flex-end;gap:6px" data-no-expand="true">
              <strong class="tabular" style="font-size:15px">${formatCurrency(p.price)}</strong>
              <label class="switch" aria-label="${ativo ? 'Desativar' : 'Ativar'} ${escapeHtml(p.name)}" title="${ativo ? 'Produto ativo (clique para desativar)' : 'Produto inativo (clique para ativar)'}">
                <input type="checkbox" ${ativo ? 'checked' : ''} data-action="toggle-product" data-id="${escapeHtml(p.id)}" />
                <span class="slider"></span>
              </label>
            </div>
          </div>

          <div class="item-detalhe">
            ${
              p.description
                ? `<div style="margin-bottom:8px;opacity:0.88">
                     <strong>Descrição:</strong> ${escapeHtml(p.description)}
                   </div>`
                : ''
            }
            ${
              p.specification
                ? `<div style="margin-bottom:10px;opacity:0.88">
                     <strong>Especificação:</strong> ${escapeHtml(p.specification)}
                   </div>`
                : ''
            }
            <div class="row-actions">
              <button class="btn btn-sm" data-action="open-edit-product" data-id="${escapeHtml(String(p.rawId || p.id))}">
                <i data-lucide="pencil" width="14" height="14"></i> Editar
              </button>
              <button class="btn btn-sm btn-perigo" data-action="open-delete-product" data-id="${escapeHtml(String(p.rawId || p.id))}">
                <i data-lucide="trash-2" width="14" height="14"></i> Excluir
              </button>
            </div>
          </div>
        </article>`;
    })
    .join('');

  return `
    <div class="section-head" style="margin-top:0">
      <h2>Itens (${products.length})</h2>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button data-action="refresh-products">Atualizar</button>
        <button data-action="open-create-product">+ Novo Produto</button>
      </div>
    </div>
    <div class="stack-list">
      ${
        state.productsLoading
          ? `<div class="vazio">Carregando catálogo...</div>`
          : state.productsError
            ? `<div class="vazio">${escapeHtml(state.productsError)}</div>`
            : products.length === 0
              ? `<div class="vazio">Nenhum produto cadastrado nesta loja ainda.<br>Clique em "+ Novo Produto" para adicionar o primeiro item.</div>`
              : listHtml
      }
    </div>`;
}
