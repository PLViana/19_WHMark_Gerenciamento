import { getHeaderMeta, getPendingCount, NAV_ITEMS, state } from '../state/store.js';
import { escapeHtml } from '../utils/format.js';

function getUserInitials(nome) {
  const partes = String(nome || '').trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return 'US';
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
}

function formatUserRole(usuario) {
  if (!usuario) return '';
  if (usuario.tipo) {
    const tipo = String(usuario.tipo).trim();
    return tipo.charAt(0).toUpperCase() + tipo.slice(1).toLowerCase();
  }
  return usuario.email || '';
}

export function renderAppShell(store, pageContentHtml, modalsHtml) {
  const pending = getPendingCount(store);
  const badgeLabel = pending > 99 ? '99+' : String(pending);
  const [title, subtitle] = getHeaderMeta(state.route, store);
  const isMoreActive = ['agenda', 'vitrine', 'configuracoes'].includes(state.route);
  const usuario = state.usuario || {};
  const userName = usuario.nome || usuario.email || 'Usuário';
  const userInitials = getUserInitials(userName);
  const userSub = formatUserRole(usuario);

  return `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="sidebar-top">
          <div class="brand-wordmark">WHMark</div>
          <button class="store-trigger" data-action="open-store-modal">
            <div class="store-avatar">${escapeHtml(store.initials)}</div>
            <div class="store-trigger-info">
              <span class="overline">${escapeHtml(store.groupName)}</span>
              <span class="store-trigger-name">${escapeHtml(store.name)}</span>
            </div>
            <i data-lucide="chevrons-up-down" width="16" height="16"></i>
          </button>
        </div>

        <nav class="sidebar-nav">
          <span class="overline" style="padding:4px 12px 6px">Gerenciamento</span>
          ${NAV_ITEMS.map(
            (item) => `
            <button class="nav-item ${state.route === item.id ? 'active' : ''}" data-nav="${item.id}">
              <i data-lucide="${item.icon}" width="18" height="18"></i>
              <span class="nav-item-label">${item.label}</span>
              ${item.badge && pending > 0 ? `<span class="nav-badge">${badgeLabel}</span>` : ''}
            </button>`
          ).join('')}

          <button class="nav-item logout-item" data-action="request-logout">
            <i data-lucide="log-out" width="18" height="18"></i>
            <span class="nav-item-label">Logoff</span>
          </button>
        </nav>

        <div class="sidebar-footer">
          <div class="store-avatar" id="sidebarUserAvatar">${escapeHtml(userInitials)}</div>
          <div class="store-trigger-info">
            <span class="store-trigger-name" id="sidebarUserName">${escapeHtml(userName)}</span>
            <span class="overline" id="sidebarUserRole" style="text-transform:none">${escapeHtml(userSub)}</span>
          </div>
        </div>
      </aside>

      <div class="main-column">
        <header class="header-tema">
          <div class="header-left">
            <div class="header-desktop-title">
              <h1>${escapeHtml(title)}</h1>
              <span class="header-sub">${escapeHtml(subtitle)}</span>
            </div>

            <div class="mobile-store-group">
              <button class="compact-store-btn" data-action="open-store-modal" aria-label="Alternar loja">
                <span class="compact-store-avatar">${escapeHtml(store.initials)}</span>
                <span class="compact-store-name">${escapeHtml(store.name)}</span>
                <i data-lucide="chevrons-up-down" width="14" height="14"></i>
              </button>
              <button class="mobile-logout-btn" data-action="request-logout" aria-label="Fazer logoff">
                <i data-lucide="log-out" width="14" height="14"></i>
                <span>Logoff</span>
              </button>
            </div>
          </div>

          <div class="header-right">
            <button class="btn-pilula" data-action="copy-link">
              <i data-lucide="share-2" width="15" height="15"></i>
              <span class="desktop-only">Compartilhar</span>
            </button>
          </div>
        </header>

        <main class="main-content aparecer">
          ${
            state.deferredInstallPrompt && !state.installDismissed
              ? `<div class="banner-box destaque">
                   <i data-lucide="smartphone" width="20" height="20"></i>
                   <div class="banner-body">
                     <div class="banner-title">Instalar WHMark na tela inicial</div>
                     <div class="banner-desc">Use em tela cheia como aplicativo, sem passar pelas lojas.</div>
                   </div>
                   <button class="btn-pilula" data-action="install-pwa">Instalar</button>
                   <button class="btn-icon" style="color:inherit;border-color:rgba(255,255,255,0.28)" data-action="dismiss-install" aria-label="Fechar">
                     <i data-lucide="x" width="15" height="15"></i>
                   </button>
                 </div>`
              : ''
          }

          <div class="status-bar">
            <div class="status-info">
              <span class="status-dot ${store.isOpen ? 'online' : 'offline'}"></span>
              <div>
                <strong style="display:block;font-size:14px">${store.isOpen ? 'Loja Aberta' : 'Loja Fechada'}</strong>
                <span style="font-size:12px;opacity:0.7">${store.isOpen ? 'Recebendo pedidos normalmente' : 'Pedidos pausados na vitrine'}</span>
              </div>
            </div>
            <label class="switch" aria-label="Alternar loja aberta ou fechada">
              <input type="checkbox" ${store.isOpen ? 'checked' : ''} data-action="toggle-store" />
              <span class="slider"></span>
            </label>
          </div>

          ${pageContentHtml}
        </main>
      </div>

      <nav class="bottom-menu" aria-label="Navegação principal">
        <button class="menu-item ${state.route === 'visao-geral' ? 'active' : ''}" data-nav="visao-geral">
          <span class="menu-icon"><i data-lucide="layout-dashboard"></i></span>
          <span>Início</span>
        </button>
        <button class="menu-item ${state.route === 'pedidos' ? 'active' : ''}" data-nav="pedidos">
          <span class="menu-icon"><i data-lucide="shopping-bag"></i></span>
          <span class="badge ${pending > 0 ? 'visivel' : ''}">${badgeLabel}</span>
          <span>Pedidos</span>
        </button>
        <button class="menu-item ${state.route === 'catalogo' ? 'active' : ''}" data-nav="catalogo">
          <span class="menu-icon"><i data-lucide="package"></i></span>
          <span>Catálogo</span>
        </button>
        <button class="menu-item ${state.route === 'financeiro' ? 'active' : ''}" data-nav="financeiro">
          <span class="menu-icon"><i data-lucide="wallet"></i></span>
          <span>Financeiro</span>
        </button>
        <button class="menu-item ${isMoreActive ? 'active' : ''}" data-action="open-more-sheet">
          <span class="menu-icon"><i data-lucide="menu"></i></span>
          <span>Mais</span>
        </button>
      </nav>

      ${modalsHtml}
    </div>`;
}
