const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const feedback=require('../js/parfait-alerts');

function card(category,name){
  const selected=new Set();
  return {
    dataset:{category,name},
    classList:{
      contains:key=>selected.has(key),
      add:key=>selected.add(key),
      remove:key=>selected.delete(key)
    },
    attributes:{},
    setAttribute(key,value){this.attributes[key]=String(value);}
  };
}
const selection=()=>({yogurts:[],frutas:[],toppings:[]});

test('yogures: se avisa al máximo 2 y no se añade un tercero',()=>{
  const items=selection();
  assert.equal(feedback.toggle(items,card('yogurt','Griego')),'added');
  assert.equal(feedback.toggle(items,card('yogurt','Fresa')),'added');
  assert.equal(feedback.toggle(items,card('yogurt','Cacao')),'limit');
  assert.deepEqual(items.yogurts,['Griego','Fresa']);
});

test('frutas: se respeta el máximo de 2 tanto al agregar como al quitar',()=>{
  const items=selection(),fresa=card('fruta','Fresa');
  assert.equal(feedback.toggle(items,fresa),'added');
  assert.equal(feedback.toggle(items,card('fruta','Kiwi')),'added');
  assert.equal(feedback.toggle(items,card('fruta','Uva')),'limit');
  assert.equal(feedback.toggle(items,fresa),'removed');
  assert.equal(fresa.attributes['aria-pressed'],'false');
  assert.equal(feedback.toggle(items,card('fruta','Uva')),'added');
  assert.deepEqual(items.frutas,['Kiwi','Uva']);
});

test('toppings: máximo de 3 sin modificar selección al excederse',()=>{
  const items=selection();
  for(const topping of ['Miel','Maní','Granola'])
    assert.equal(feedback.toggle(items,card('topping',topping)),'added');
  assert.equal(feedback.toggle(items,card('topping','Almendras')),'limit');
  assert.equal(items.toppings.length,3);
});

test('también admite categorías edit-... de WhatsApp y PedidosYa',()=>{
  const items=selection();
  assert.equal(feedback.toggle(items,card('edit-yogurt','Griego')),'added');
  assert.equal(feedback.toggle(items,card('edit-fruta','Kiwi')),'added');
  assert.equal(feedback.toggle(items,card('edit-topping','Granola')),'added');
});

test('no duplica ingredientes ni altera categorías desconocidas',()=>{
  const items=selection();
  assert.equal(feedback.toggle(items,card('yogurt','Griego')),'added');
  assert.equal(feedback.toggle(items,card('yogurt','Griego')),'existing');
  assert.equal(feedback.toggle(items,card('otro','X')),'invalid');
  assert.deepEqual(items.yogurts,['Griego']);
});

test('Caja WhatsApp y PedidosYa cargan el aviso accesible',()=>{
  for(const name of ['caja','pedidos_whatsapp','pedidos_pedidosya']){
    const html=fs.readFileSync(path.join(__dirname,'../html',name+'.html'),'utf8');
    assert.ok(html.includes('/js/parfait-alerts.js'),name);
    assert.ok(html.includes('/css/parfait-alerts.css'),name);
    assert.ok(html.includes('ParfaitAlerts.toggle('),name);
  }
});
