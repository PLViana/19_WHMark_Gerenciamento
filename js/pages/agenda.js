import { escapeHtml } from '../utils/format.js';

export function renderAgendaPage(store) {
  return `
    <div class="section-head" style="margin-top:0">
      <h2>Compromissos de Hoje</h2>
    </div>
    <div class="stack-list">
      ${
        store.schedule.length === 0
          ? `<div class="vazio">Agenda livre hoje.<br>Encomendas com horário marcado aparecerão aqui.</div>`
          : store.schedule
              .map(
                (item) => `
                <div class="item-lista" style="cursor:default">
                  <div class="item-linha">
                    <span class="chip tabular" style="font-size:13px">${escapeHtml(item.time)}</span>
                    <div style="flex:1;min-width:0">
                      <strong style="display:block;font-size:15px">${escapeHtml(item.title)}</strong>
                      <span style="font-size:13px;opacity:0.72">${escapeHtml(item.customer)} · ${escapeHtml(item.type)}</span>
                    </div>
                    <span class="chip-pilula">${escapeHtml(item.status)}</span>
                  </div>
                </div>`
              )
              .join('')
      }
    </div>`;
}
