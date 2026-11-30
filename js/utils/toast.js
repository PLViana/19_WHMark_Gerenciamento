import { escapeHtml } from './format.js';

let toastTimer = null;

export function showToast(message) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  if (!message) return;

  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<span class="toast-dot"></span><span>${escapeHtml(message)}</span>`;
  document.body.appendChild(el);

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.remove();
  }, 2600);
}
