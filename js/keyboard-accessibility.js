/* Accesibilidad con teclado para controles personalizados de Simple.
   Los botones y enlaces HTML ya ofrecen activación con Enter de forma nativa. */
(() => {
  'use strict';
  const customSelector = [
    '.custom-select-card',
    '.custom-edit-card',
    '.order-item',
    '.banner-card-glow',
    '.user-profile[data-bs-toggle="dropdown"]',
    '#btnToggleDeliveryState'
  ].join(', ');

  function configure(control) {
    // El televisor es una vista informativa, no un panel de edición.
    if (control.matches('.banner-card-glow') &&
        document.body.dataset.displayOnly === 'true') return;

    control.setAttribute('role', 'button');

    if (control.matches('.custom-select-card, .custom-edit-card')) {
      const category = (control.dataset.category || '').replace('edit-', '');
      const name = control.dataset.name || control.textContent.trim();
      const locked = Boolean(control.closest('.step-locked'));
      control.tabIndex = locked ? -1 : 0;
      control.setAttribute('aria-disabled', String(locked));
      control.setAttribute('aria-pressed', String(control.classList.contains('selected')));
      control.setAttribute('aria-label', 'Seleccionar ' + category + ': ' + name);
    } else {
      control.tabIndex = 0;
      if (control.matches('.order-item')) {
        control.setAttribute('aria-label', 'Ver pedido ' +
          (control.dataset.id || control.textContent.trim().replace(/\s+/g, ' ').slice(0, 85)));
        if (control.classList.contains('active-order')) control.setAttribute('aria-current', 'true');
        else control.removeAttribute('aria-current');
      } else if (control.matches('.banner-card-glow')) {
        const name = control.querySelector('.product-name')?.textContent.trim() ||
          control.querySelector('img')?.getAttribute('alt') ||
          control.querySelector('.fw-bold.text-white')?.textContent.trim() || 'producto';
        const soldOut = control.classList.contains('is-agotado');
        control.setAttribute('aria-label', 'Disponibilidad de ' + name +
          ': ' + (soldOut ? 'agotado' : 'disponible') + '. Pulsar para cambiar');
        control.setAttribute('aria-pressed', String(soldOut));
      } else if (control.id === 'btnToggleDeliveryState') {
        control.setAttribute('aria-controls', 'deliveryDetailsBody');
        control.setAttribute('aria-expanded',
          String(!document.getElementById('deliveryDetailsBody')?.classList.contains('d-none')));
        control.setAttribute('aria-label', 'Mostrar u ocultar estado de delivery');
      } else if (control.matches('.user-profile[data-bs-toggle="dropdown"]')) {
        control.setAttribute('aria-label', 'Abrir menú de usuario');
        control.setAttribute('aria-haspopup', 'true');
      }
    }
  }

  function configureAll() {
    document.querySelectorAll(customSelector).forEach(configure);
  }

  // Las barras de pedidos y las tarjetas se reconstruyen al consultar MySQL.
  // Esto habilita también los elementos que aparecen después de cargar la página.
  let pending = false;
  function scheduleConfigure() {
    if (pending) return;
    pending = true;
    queueMicrotask(() => { pending = false; configureAll(); });
  }

  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.repeat) return;
    const key = event.key;
    if (key !== 'Enter' && key !== ' ' && key !== 'Spacebar') return;
    const element = event.target;
    if (!(element instanceof Element)) return;

    // Los checkbox tienen Espacio nativo; añadimos Enter para el requisito del curso.
    if (key === 'Enter' && element.matches('input[type="checkbox"], input[type="radio"]')) {
      if (!element.disabled) {
        event.preventDefault();
        element.click();
      }
      return;
    }

    if (!element.matches(customSelector) ||
        (element.matches('.banner-card-glow') && document.body.dataset.displayOnly === 'true') ||
        element.getAttribute('aria-disabled') === 'true') return;

    event.preventDefault();
    event.stopPropagation();
    element.click();
    scheduleConfigure();
  });

  document.addEventListener('click', event => {
    if (event.target.closest?.(customSelector)) scheduleConfigure();
  });

  function init() {
    configureAll();
    const observer = new MutationObserver(mutations => {
      if (mutations.some(m => m.type === 'childList' ||
          (m.type === 'attributes' && m.attributeName === 'class'))) {
        scheduleConfigure();
      }
    });
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['class']
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
