import { state, STATUS_META } from '../state/store.js';
import { escapeHtml, formatCurrency } from '../utils/format.js';

const DIAS_SEMANA = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
];

function renderHorariosVisualizacao(horarios) {
  const mapa = new Map();
  (horarios || []).forEach((h) => mapa.set(Number(h.dia), h));
  const hoje = new Date().getDay();

  return `
    <div class="stack-list">
      ${DIAS_SEMANA.map((nomeDia, idx) => {
        const h = mapa.get(idx);
        const ehHoje = idx === hoje;
        return `
          <div class="item-lista" style="cursor:default">
            <div class="item-linha">
              <div style="flex:1;min-width:0">
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                  <strong style="font-size:15px">${nomeDia}</strong>
                  ${ehHoje ? `<span class="chip-pilula">Hoje</span>` : ''}
                </div>
                ${
                  h && h.pausa_inicio && h.pausa_fim
                    ? `<span style="font-size:12px;opacity:0.72;display:block;margin-top:2px">Pausa: ${escapeHtml(h.pausa_inicio)} às ${escapeHtml(h.pausa_fim)}</span>`
                    : ''
                }
              </div>
              <div style="text-align:right;flex-shrink:0">
                ${
                  h
                    ? `<span class="chip tabular" style="font-size:13px">${escapeHtml(h.abre)} – ${escapeHtml(h.fecha)}</span>`
                    : `<span class="chip-pilula" style="opacity:0.65">Fechado</span>`
                }
              </div>
            </div>
          </div>`;
      }).join('')}
    </div>`;
}

function renderHorariosEdicao(horarios) {
  const mapa = new Map();
  (horarios || []).forEach((h) => mapa.set(Number(h.dia), h));

  return `
    <form id="formHorarios" class="card">
      <div class="card-corpo">
        <p style="font-size:13px;opacity:0.75;margin-bottom:14px">
          Marque os dias em que sua loja atende e defina abertura, fechamento e pausa opcional.
        </p>
        <div class="stack-list">
          ${DIAS_SEMANA.map((nomeDia, idx) => {
            const h = mapa.get(idx);
            const ativo = Boolean(h);
            return `
              <div class="item-lista" style="cursor:default;padding:12px 14px">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px">
                  <strong style="font-size:14px">${nomeDia}</strong>
                  <label class="switch" aria-label="Atender ${nomeDia}">
                    <input type="checkbox" name="dia_ativo_${idx}" ${ativo ? 'checked' : ''} />
                    <span class="slider"></span>
                  </label>
                </div>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px">
                  <div class="input-group" style="margin-bottom:0">
                    <label style="font-size:12px;margin-bottom:4px">Abre</label>
                    <input type="time" name="abre_${idx}" value="${escapeHtml(h?.abre || '08:00')}" style="height:40px;font-size:13px" />
                  </div>
                  <div class="input-group" style="margin-bottom:0">
                    <label style="font-size:12px;margin-bottom:4px">Fecha</label>
                    <input type="time" name="fecha_${idx}" value="${escapeHtml(h?.fecha || '18:00')}" style="height:40px;font-size:13px" />
                  </div>
                  <div class="input-group" style="margin-bottom:0">
                    <label style="font-size:12px;margin-bottom:4px">Pausa início</label>
                    <input type="time" name="pausa_inicio_${idx}" value="${escapeHtml(h?.pausa_inicio || '')}" style="height:40px;font-size:13px" />
                  </div>
                  <div class="input-group" style="margin-bottom:0">
                    <label style="font-size:12px;margin-bottom:4px">Pausa fim</label>
                    <input type="time" name="pausa_fim_${idx}" value="${escapeHtml(h?.pausa_fim || '')}" style="height:40px;font-size:13px" />
                  </div>
                </div>
              </div>`;
          }).join('')}
        </div>
        <div style="display:flex;gap:10px;margin-top:16px">
          <button type="button" class="btn btn-neutro" data-action="toggle-edit-schedule">Cancelar</button>
          <button type="submit" class="btn" id="btnSalvarHorarios">Salvar Horários</button>
        </div>
      </div>
    </form>`;
}

export function renderAgendaPage(store) {
  const horarios = Array.isArray(store.horarios) ? store.horarios : [];
  const categoria = store.scheduleCategory || store.dbData?.categoria || '';
  const ehServicos = categoria === 'servicos';

  const pedidosEmAberto = (store.orders || []).filter(
    (o) => o.status === 'aguardando' || o.status === 'em_andamento'
  );

  return `
    <div class="section-head" style="margin-top:0">
      <h2>Horários de Atendimento</h2>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button data-action="refresh-schedule">Atualizar</button>
        ${
          ehServicos
            ? `<button data-action="toggle-edit-schedule">${state.scheduleEditing ? 'Fechar edição' : 'Editar horários'}</button>`
            : ''
        }
      </div>
    </div>

    ${
      !ehServicos && categoria
        ? `<div class="banner-box" style="margin-bottom:14px">
             <i data-lucide="info" width="18" height="18"></i>
             <div class="banner-body">
               <div class="banner-title">Loja na categoria "${escapeHtml(categoria)}"</div>
               <div class="banner-desc">A edição de horários semanais de atendimento é habilitada para lojas da categoria Serviços.</div>
             </div>
           </div>`
        : ''
    }

    ${
      state.scheduleLoading
        ? `<div class="vazio">Carregando horários...</div>`
        : state.scheduleError
          ? `<div class="vazio">${escapeHtml(state.scheduleError)}</div>`
          : state.scheduleEditing && ehServicos
            ? renderHorariosEdicao(horarios)
            : renderHorariosVisualizacao(horarios)
    }

    <div class="section-head">
      <h2>Pedidos em Aberto (${pedidosEmAberto.length})</h2>
      <button data-nav="pedidos">Abrir fila</button>
    </div>

    <div class="stack-list">
      ${
        pedidosEmAberto.length === 0
          ? `<div class="vazio">Nenhum pedido em aberto no momento.<br>Pedidos aguardando ou em andamento aparecerão aqui.</div>`
          : pedidosEmAberto
              .map((o) => {
                const meta = STATUS_META[o.status] || { label: o.status };
                return `
                  <div class="item-lista" style="cursor:default">
                    <div class="item-linha">
                      <span class="chip tabular" style="font-size:12px">${escapeHtml(o.timeAgo || o.id)}</span>
                      <div style="flex:1;min-width:0">
                        <strong style="display:block;font-size:15px">${escapeHtml(o.id)} · ${escapeHtml(o.customer)}</strong>
                        <span style="font-size:13px;opacity:0.72">${escapeHtml(o.items)}</span>
                      </div>
                      <div style="text-align:right;flex-shrink:0">
                        <strong class="tabular" style="display:block;font-size:14px">${formatCurrency(o.total)}</strong>
                        <span class="chip-pilula">${escapeHtml(meta.label)}</span>
                      </div>
                    </div>
                  </div>`;
              })
              .join('')
      }
    </div>`;
}
