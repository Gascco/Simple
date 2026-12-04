/* Precarga y muestra los ingredientes ya elegidos al editar un parfait. */
(function(root){
  'use strict';

  const keys = ['yogurts','frutas','toppings'];
  const labels = {yogurts:'Yogures',frutas:'Frutas',toppings:'Toppings'};
  const keyByCategory = {'edit-yogurt':'yogurts','edit-fruta':'frutas','edit-topping':'toppings'};

  function copy(selection){
    return Object.fromEntries(keys.map(key => [
      key, Array.isArray(selection?.[key]) ? [...new Set(selection[key].filter(
        name => typeof name === 'string' && name.trim()
      ))] : []
    ]));
  }

  function fromProduct(product){
    let saved=product?.personalizacion;
    if(typeof saved==='string'){
      try{saved=JSON.parse(saved);}catch{saved=null;}
    }
    if(!saved || typeof saved!=='object' || Array.isArray(saved)) saved={};
    return copy({
      yogurts:saved.yogurts ?? product?.yogurts ?? [],
      frutas:saved.frutas ?? (saved.toppings ? [] : product?.frutas) ?? [],
      toppings:saved.toppings ?? []
    });
  }

  function valid(selection){
    return Array.isArray(selection?.yogurts) && selection.yogurts.length >= 1 &&
      selection.yogurts.length <= 2 && Array.isArray(selection?.frutas) &&
      selection.frutas.length >= 1 && selection.frutas.length <= 2 &&
      Array.isArray(selection?.toppings) && selection.toppings.length <= 3;
  }

  // Actualiza las tarjetas del modal y el resumen, incluso si la opción
  // guardada (p. ej. Vainilla o Mango) no aparece en el catálogo editable.
  function render(modal,selection){
    if(!modal)return;
    const cards=Array.from(modal.querySelectorAll('.custom-edit-card'));
    for(const card of cards){
      const key=keyByCategory[card.dataset.category];
      const selected=!!key && selection[key]?.includes(card.dataset.name);
      card.classList.toggle('selected',selected);
      card.setAttribute('aria-pressed',String(selected));
    }
    const summary=modal.querySelector('.parfait-current-selection');
    if(!summary)return;
    summary.replaceChildren();
    const heading=document.createElement('div');
    heading.className='fw-bold parfait-selection-heading';
    heading.textContent='Ingredientes seleccionados en este pedido';
    summary.appendChild(heading);

    for(const key of keys){
      const line=document.createElement('div');
      line.className='parfait-selection-line';
      const label=document.createElement('span');
      label.className='parfait-selection-label';
      label.textContent=labels[key]+':';
      line.appendChild(label);
      const values=selection[key]||[];
      if(!values.length){
        const empty=document.createElement('span');
        empty.className='parfait-selection-empty';
        empty.textContent='Ninguno';
        line.appendChild(empty);
      }
      for(const name of values){
        const chip=document.createElement('button');
        chip.type='button';
        chip.className='parfait-selected-chip';
        chip.textContent=name+' ×';
        chip.title='Quitar '+name;
        chip.setAttribute('aria-label','Quitar '+name+' de '+labels[key].toLowerCase());
        chip.addEventListener('click',()=>{
          selection[key]=selection[key].filter(value=>value!==name);
          render(modal,selection);
          const corresponding=cards.find(c=>keyByCategory[c.dataset.category]===key &&
            c.dataset.name===name);
          (corresponding || summary.querySelector('.parfait-selected-chip') ||
            modal.querySelector('#btnConfirmarModificación'))?.focus();
        });
        line.appendChild(chip);
      }
      summary.appendChild(line);
    }
  }

  const api={copy,fromProduct,render,valid};
  if(typeof module!=='undefined' && module.exports)module.exports=api;
  if(root)root.ParfaitEdit=api;
})(typeof window!=='undefined' ? window : undefined);
