import { escapeHtml, formatCurrency } from '../utils/format.js';

export function renderCatalogoPage(store) {
  return `
    <div class="section-head" style="margin-top:0">
      <h2>Itens (${store.products.length})</h2>
      <button data-action="toast" data-msg="Formulário de novo produto em breve">+ Novo Produto</button>
    </div>
    <div class="stack-list">
      ${store.products
        .map(
          (p) => `
          <div class="item-lista" style="cursor:default">
            <div class="item-linha">
              <div style="flex:1;min-width:0">
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                  <strong style="font-size:15px">${escapeHtml(p.name)}</strong>
                  <span class="chip-pilula">${escapeHtml(p.category)}</span>
                </div>
                <div style="font-size:12px;opacity:0.7;margin-top:3px">${escapeHtml(p.stockLabel)}</div>
              </div>
              <div style="text-align:right;display:flex;flex-direction:column;align-items:flex-end;gap:6px">
                <strong class="tabular" style="font-size:15px">${formatCurrency(p.price)}</strong>
                <label class="switch" aria-label="Alternar disponibilidade">
                  <input type="checkbox" ${p.available ? 'checked' : ''} data-action="toggle-product" data-id="${p.id}" />
                  <span class="slider"></span>
                </label>
              </div>
            </div>
          </div>`
        )
        .join('')}
    </div>`;
}
