import { state } from '../state/store.js';

export function renderConfiguracoesPage(store) {
  return `
    <div class="section-head" style="margin-top:0">
      <h2>Operação da Loja</h2>
    </div>
    <div class="card">
      <div class="card-corpo">
        <div class="settings-row">
          <div>
            <strong style="display:block;font-size:14px">Loja Aberta para Pedidos</strong>
            <span style="font-size:12px;opacity:0.7">Controla imediatamente se clientes podem finalizar pedidos.</span>
          </div>
          <label class="switch">
            <input type="checkbox" ${store.isOpen ? 'checked' : ''} data-action="toggle-store" />
            <span class="slider"></span>
          </label>
        </div>

        <div class="settings-row">
          <div>
            <strong style="display:block;font-size:14px">Aceite Automático de Pedidos</strong>
            <span style="font-size:12px;opacity:0.7">Move novos pedidos diretamente para "Em Preparo".</span>
          </div>
          <label class="switch">
            <input type="checkbox" ${state.autoAccept ? 'checked' : ''} data-action="toggle-auto-accept" />
            <span class="slider"></span>
          </label>
        </div>

        <div class="settings-row">
          <div>
            <strong style="display:block;font-size:14px">Alertas Sonoros</strong>
            <span style="font-size:12px;opacity:0.7">Emitir aviso sonoro no navegador ao receber novos pedidos.</span>
          </div>
          <label class="switch">
            <input type="checkbox" ${state.soundAlerts ? 'checked' : ''} data-action="toggle-sound" />
            <span class="slider"></span>
          </label>
        </div>
      </div>
    </div>`;
}
