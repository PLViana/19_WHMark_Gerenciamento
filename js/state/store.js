import { INITIAL_STORES } from '../services/mockData.js';

export const NAV_ITEMS = [
  { id: 'visao-geral', label: 'Visão Geral', icon: 'layout-dashboard' },
  { id: 'pedidos', label: 'Pedidos', icon: 'shopping-bag', badge: true },
  { id: 'catalogo', label: 'Catálogo', icon: 'package' },
  { id: 'agenda', label: 'Agenda', icon: 'calendar' },
  { id: 'financeiro', label: 'Financeiro', icon: 'wallet' },
  { id: 'vitrine', label: 'Minha Vitrine', icon: 'palette' },
  { id: 'configuracoes', label: 'Configurações', icon: 'settings' },
];

export const STATUS_META = {
  aguardando: { label: 'Aguardando', cls: 'status-aguardando', code: 1 },
  em_andamento: { label: 'Em andamento', cls: 'status-preparo', code: 2 },
  concluido: { label: 'Concluído', cls: 'status-concluido', code: 3 },
  cancelado: { label: 'Cancelado', cls: 'status-cancelado', code: 4 },
  preparo: { label: 'Em andamento', cls: 'status-preparo', code: 2 },
  enviado: { label: 'Enviado', cls: 'status-enviado', code: 2 },
};

export function getUsuarioLogado() {
  if (typeof window.GET_USUARIO === 'function') {
    return window.GET_USUARIO();
  }
  try {
    return JSON.parse(localStorage.getItem('usuario') || 'null');
  } catch {
    return null;
  }
}

export const state = {
  usuario: null,
  stores: JSON.parse(JSON.stringify(INITIAL_STORES)),
  activeStoreId: INITIAL_STORES[0].id,
  route: 'visao-geral',
  orderFilter: 'todos',
  orderFilters: {
    dataInicio: '',
    dataFim: '',
    codigo: '',
    cliente: '',
    produto: '',
  },
  orderFiltersOpen: true,
  expandedOrderId: null,
  autoAccept: false,
  soundAlerts: true,
  storeModalOpen: false,
  moreSheetOpen: false,
  logoutModalOpen: false,
  concludeModalOrderId: null,
  ordersLoading: false,
  ordersError: '',
  productsLoading: false,
  productsError: '',
  productCategories: [],
  productModalMode: null,
  editingProductId: null,
  deleteProductModalId: null,
  expandedProductId: null,
  scheduleLoading: false,
  scheduleError: '',
  scheduleEditing: false,
  financeLoading: false,
  financeError: '',
  deferredInstallPrompt: null,
  installDismissed: false,
};

export function parseRouteFromHash() {
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  const valid = NAV_ITEMS.map((i) => i.id);
  return valid.includes(hash) ? hash : 'visao-geral';
}

export function getActiveStore() {
  return state.stores.find((s) => s.id === state.activeStoreId) || state.stores[0];
}

export function getPendingCount(store = getActiveStore()) {
  return store.orders.filter((o) => o.status === 'aguardando').length;
}

export function getHeaderMeta(route, store) {
  const map = {
    'visao-geral': ['Visão Geral', `Acompanhe as vendas e operações de ${store.name} hoje.`],
    pedidos: ['Pedidos', 'Aceite, acompanhe e despache pedidos em tempo real.'],
    catalogo: ['Catálogo', 'Gerencie preços, disponibilidade e categorias da sua vitrine.'],
    agenda: ['Agenda', 'Compromissos, retiradas agendadas e entregas programadas para hoje.'],
    financeiro: ['Financeiro', 'Resumo de entradas, meios de pagamento e repasses da sua loja.'],
    vitrine: ['Minha Vitrine', 'Personalize o link público e a apresentação da sua loja.'],
    configuracoes: ['Configurações', 'Ajuste horários, alertas sonoros e operação da loja.'],
  };
  return map[route] || map['visao-geral'];
}
