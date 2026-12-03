/* Avisos accesibles para los límites de ingredientes del parfait. */
(function (root) {
  'use strict';
  const limits = Object.freeze({
    yogurt: {key:'yogurts',max:2,label:'yogures'},
    fruta: {key:'frutas',max:2,label:'frutas'},
    topping: {key:'toppings',max:3,label:'toppings'}
  });
  let dismissTimer;

  function show(message, type='info') {
    if (typeof document === 'undefined' || !document.body) return;
    let toast = document.getElementById('parfaitSelectionToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id='parfaitSelectionToast';
      toast.className='parfait-selection-toast';
      toast.setAttribute('aria-atomic','true');
      toast.innerHTML='<span class="parfait-toast-icon" aria-hidden="true"></span><span class="parfait-toast-message"></span>';
      document.body.appendChild(toast);
    }
    clearTimeout(dismissTimer);
    toast.classList.remove('show','is-warning','is-info');
    toast.classList.add(type === 'warning' ? 'is-warning' : 'is-info');
    toast.setAttribute('role',type === 'warning' ? 'alert' : 'status');
    toast.setAttribute('aria-live',type === 'warning' ? 'assertive' : 'polite');
    toast.querySelector('.parfait-toast-icon').textContent=type === 'warning' ? '!' : '✓';
    toast.querySelector('.parfait-toast-message').textContent=message;
    toast.classList.add('show');
    dismissTimer=setTimeout(()=>toast.classList.remove('show'),3500);
  }

  // Devuelve si se añadió, eliminó o rechazó el ingrediente. Nunca excede el límite.
  function toggle(selection, card) {
    const category=(card.dataset.category||'').replace(/^edit-/,'');
    const rule=limits[category];
    if(!rule) return 'invalid';
    const items=selection[rule.key];
    if(!Array.isArray(items)) return 'invalid';
    const name=card.dataset.name;
    if(!name) return 'invalid';
    const selected=card.classList.contains('selected');
    if(selected){
      selection[rule.key]=items.filter(x=>x!==name);
      card.classList.remove('selected');
      card.setAttribute('aria-pressed','false');
      return 'removed';
    }
    if(items.includes(name)){
      card.classList.add('selected');
      card.setAttribute('aria-pressed','true');
      return 'existing';
    }
    if(items.length>=rule.max){
      show('Solo puedes seleccionar hasta '+rule.max+' '+rule.label+'. Deselecciona uno para cambiarlo.','warning');
      return 'limit';
    }
    items.push(name);
    card.classList.add('selected');
    card.setAttribute('aria-pressed','true');
    if(items.length===rule.max){
      show('Límite alcanzado: '+rule.max+' '+rule.label+'. Puedes quitar uno si deseas cambiarlo.','info');
    }
    return 'added';
  }

  const api={limits,toggle,show};
  if(typeof module!=='undefined' && module.exports) module.exports=api;
  if(root)root.ParfaitAlerts=api;
})(typeof window!=='undefined' ? window : undefined);
