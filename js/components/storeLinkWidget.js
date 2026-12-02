import { getStorePublicUrl } from '../services/api.js';
import { escapeHtml } from '../utils/format.js';

export function renderStoreLinkWidget(store) {
  const url = getStorePublicUrl(store);

  return `
    <div class="stack-list">
      <div class="item-lista" style="cursor:default">
        <div class="item-linha">
          <i data-lucide="link-2" width="18" height="18" style="flex-shrink:0"></i>
          <div style="flex:1;min-width:0">
            <strong style="display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${escapeHtml(url)}">${escapeHtml(url)}</strong>
            <span style="font-size:12px;opacity:0.7">Vitrine pública ativa no marketplace WHMark</span>
          </div>
          <a class="btn-icon" href="${escapeHtml(url)}" target="_blank" rel="noopener" title="Abrir vitrine">
            <i data-lucide="external-link" width="15" height="15"></i>
          </a>
          <button class="btn-icon" data-action="copy-link" title="Copiar link">
            <i data-lucide="copy" width="15" height="15"></i>
          </button>
        </div>
      </div>

      <button class="btn-link" data-action="toast" data-msg="QR Code pronto para impressão em alta resolução">
        <i data-lucide="qr-code" width="18" height="18"></i>
        <span>Baixar QR Code para Balcão</span>
      </button>
    </div>`;
}
