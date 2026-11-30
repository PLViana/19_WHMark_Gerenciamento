import { renderStoreLinkWidget } from '../components/storeLinkWidget.js';
import { escapeHtml } from '../utils/format.js';
import { corContraste, TEMA_PADRAO } from '../utils/theme.js';

export function renderVitrinePage(store) {
  const t = store.tema || TEMA_PADRAO;
  const textoDestaque = corContraste(t.cor_destaque);

  const fields = [
    { key: 'cor_header', label: 'Header' },
    { key: 'cor_texto_header', label: 'Texto Header' },
    { key: 'cor_fundo', label: 'Fundo' },
    { key: 'cor_texto', label: 'Texto' },
    { key: 'cor_destaque', label: 'Destaque' },
  ];

  return `
    <div class="card" style="margin-bottom:20px">
      <div class="card-corpo">
        <span class="overline" style="margin-bottom:10px">Link Público e QR Code</span>
        ${renderStoreLinkWidget(store)}
      </div>
    </div>

    <div class="section-head">
      <h2>Tema Dinâmico da Loja</h2>
      <button data-action="reset-theme">Restaurar padrão</button>
    </div>

    <div class="card">
      <div class="card-corpo">
        <p style="font-size:13px;opacity:0.75">
          Personalize as cores da sua loja com prévia ao vivo. O texto sobre o botão de destaque ajusta o contraste automaticamente.
        </p>

        <div class="color-grid">
          ${fields
            .map(
              (f) => `
              <label class="color-field">
                <input type="color" value="${escapeHtml(t[f.key])}" data-theme-key="${f.key}" />
                <div>
                  <span>${f.label}</span>
                  <small data-hex-for="${f.key}">${escapeHtml(t[f.key])}</small>
                </div>
              </label>`
            )
            .join('')}
        </div>

        <div
          id="themePreview"
          class="theme-preview"
          style="--tema-header:${t.cor_header};--tema-texto-header:${t.cor_texto_header};--tema-fundo:${t.cor_fundo};--tema-texto:${t.cor_texto};--tema-destaque:${t.cor_destaque};--tema-texto-destaque:${textoDestaque}"
        >
          <div class="theme-preview-header">
            <span>${escapeHtml(store.name)}</span>
            <span class="btn-pilula" style="height:30px;padding:0 12px;font-size:11px">Compartilhar</span>
          </div>
          <div class="theme-preview-body">
            <strong style="font-size:15px">Prévia ao vivo do seu tema</strong>
            <span style="font-size:13px;opacity:0.75">Cards, textos e botões acompanham as cores escolhidas.</span>
            <span class="btn-link" style="padding:10px 16px;font-size:13px">Botão de Destaque</span>
          </div>
        </div>

        <button class="btn-link" data-action="save-theme">
          <i data-lucide="check" width="16" height="16"></i>
          <span>Salvar e Aplicar Tema</span>
        </button>
      </div>
    </div>`;
}
