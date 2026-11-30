import { state } from '../state/store.js';
import { escapeHtml } from '../utils/format.js';

export function renderModals(store) {
  let html = '';

  if (state.storeModalOpen) {
    html += `
      <div class="modal-backdrop" data-backdrop="true">
        <div class="modal-card aparecer">
          <div class="modal-header">Alternar Empresa</div>
          <div style="padding:8px;display:flex;flex-direction:column;gap:4px">
            ${state.stores
              .map((s) => {
                const selected = s.id === store.id;
                return `
                  <button class="store-option ${selected ? 'active' : ''}" data-action="select-store" data-id="${s.id}">
                    <span class="compact-store-avatar" style="background:${selected ? '#fff' : '#111'};color:${selected ? '#111' : '#fff'}">
                      ${escapeHtml(s.initials)}
                    </span>
                    <div style="flex:1;min-width:0">
                      <strong style="display:block;font-size:14px">${escapeHtml(s.name)}</strong>
                      <span style="font-size:12px;opacity:0.7">${escapeHtml(s.slug)}</span>
                    </div>
                    ${selected ? `<i data-lucide="check" width="16" height="16"></i>` : ''}
                  </button>`;
              })
              .join('')}
          </div>
          <div style="border-top:1px solid var(--cor-divisor);padding:8px">
            <button class="store-option" data-action="toast" data-msg="Cadastro de nova loja em breve">
              <i data-lucide="plus" width="15" height="15"></i>
              <span style="font-size:13px;font-weight:600">Adicionar Nova Loja</span>
            </button>
            <button class="store-option" data-action="toast" data-msg="Gerenciamento de grupo em breve">
              <i data-lucide="settings-2" width="15" height="15"></i>
              <span style="font-size:13px;font-weight:600">Gerenciar Grupo</span>
            </button>
          </div>
        </div>
      </div>`;
  }

  if (state.moreSheetOpen) {
    const moreItems = [
      { id: 'agenda', label: 'Agenda', desc: 'Encomendas e horários agendados', icon: 'calendar' },
      { id: 'vitrine', label: 'Minha Vitrine', desc: 'Link público, QR Code e tema', icon: 'palette' },
      { id: 'configuracoes', label: 'Configurações', desc: 'Horários e preferências da loja', icon: 'settings' },
    ];
    html += `
      <div class="modal-backdrop sheet-backdrop" data-backdrop="true">
        <div class="sheet-card aparecer">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">
            <strong style="font-size:18px">Mais opções</strong>
            <button class="btn-icon" data-action="close-modals" aria-label="Fechar">
              <i data-lucide="x" width="17" height="17"></i>
            </button>
          </div>
          <div class="stack-list">
            ${moreItems
              .map(
                (item) => `
                <button class="item-lista" style="width:100%;text-align:left" data-nav="${item.id}">
                  <div class="item-linha">
                    <i data-lucide="${item.icon}" width="20" height="20"></i>
                    <div style="flex:1">
                      <strong style="display:block;font-size:15px">${item.label}</strong>
                      <span style="font-size:12px;opacity:0.7">${item.desc}</span>
                    </div>
                  </div>
                </button>`
              )
              .join('')}
          </div>
        </div>
      </div>`;
  }

  if (state.logoutModalOpen) {
    html += `
      <div class="modal-backdrop" data-backdrop="true">
        <div class="modal-card aparecer" style="padding:24px;text-align:center">
          <div style="width:48px;height:48px;border-radius:50%;background:var(--cor-perigo-suave);border:1px solid var(--cor-perigo-borda);color:var(--cor-perigo);display:inline-flex;align-items:center;justify-content:center;margin-bottom:12px">
            <i data-lucide="log-out" width="22" height="22"></i>
          </div>
          <h3 style="font-size:18px;font-weight:700">Fazer logoff?</h3>
          <p style="font-size:13px;color:var(--cor-texto-suave);margin-top:6px">
            Você será desconectado do painel e redirecionado para a tela de acesso.
          </p>
          <div style="display:flex;gap:10px;margin-top:20px">
            <button class="btn btn-neutro" style="height:44px;font-size:14px" data-action="close-modals">Cancelar</button>
            <button class="btn btn-perigo" style="height:44px;font-size:14px" data-action="confirm-logout">Sair da conta</button>
          </div>
        </div>
      </div>`;
  }

  return html;
}
