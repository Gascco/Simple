const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const edit=require('../js/parfait-edit');

const payload={yogurts:['Griego'],frutas:['Fresa','Kiwi'],toppings:['Miel de abeja']};

test('precarga las tres categorías de un pedido desde MySQL',()=>{
 const item={personalizacion:payload};
 const selection=edit.fromProduct(item);
 assert.deepEqual(selection,payload);
 assert.notStrictEqual(selection.yogurts,payload.yogurts);
 selection.frutas.splice(0,1);
 assert.deepEqual(payload.frutas,['Fresa','Kiwi']);
});

test('interpreta una personalización JSON almacenada como texto',()=>{
 const selection=edit.fromProduct({personalizacion:JSON.stringify(payload)});
 assert.deepEqual(selection,payload);
});

test('evita que guardar sin cambios borre ingredientes existentes',()=>{
 const current=edit.fromProduct({personalizacion:payload});
 assert.equal(edit.valid(current),true);
 assert.deepEqual(edit.copy(current),payload);
});

test('acepta quitar todos los toppings, pero exige al menos yogur y fruta',()=>{
 const original=edit.fromProduct({personalizacion:payload});
 original.toppings=[];
 assert.equal(edit.valid(original),true);
 original.frutas=[];
 assert.equal(edit.valid(original),false);
 original.frutas=['Fresa'];
 original.yogurts=[];
 assert.equal(edit.valid(original),false);
});

test('respeta máximos de 2 yogures, 2 frutas y 3 toppings',()=>{
 assert.equal(edit.valid({yogurts:['A','B','C'],frutas:['F'],toppings:[]}),false);
 assert.equal(edit.valid({yogurts:['A'],frutas:['X','Y','Z'],toppings:[]}),false);
 assert.equal(edit.valid({yogurts:['A'],frutas:['X'],toppings:['1','2','3','4']}),false);
});

test('preserva ingredientes antiguos que no aparecen en el modal, como Vainilla y Mango',()=>{
 const original={personalizacion:{yogurts:['Vainilla'],frutas:['Mango'],toppings:['Maní']}};
 assert.deepEqual(edit.fromProduct(original),original.personalizacion);
});

test('al pintar el modal marca el ingrediente existente y genera su resumen',()=>{
 class FakeNode {
  constructor(){this.children=[];this.attributes={};this.className='';this.textContent='';this.listeners={};this.dataset={};this.selected=false;this.type='';}
  setAttribute(k,v){this.attributes[k]=v;}
  appendChild(n){this.children.push(n);}
  replaceChildren(...children){this.children=[...children];}
  addEventListener(event,handler){this.listeners[event]=handler;}
  focus(){this.focused=true;}
  querySelector(sel){return sel==='.parfait-selected-chip'?this.children.flatMap(x=>x.children||[]).find(x=>x.className==='parfait-selected-chip'):null;}
 }
 const griego=new FakeNode();griego.dataset={category:'edit-yogurt',name:'Griego'};griego.classList={toggle:(name,value)=>{if(name==='selected')griego.selected=value;}};
 const fresa=new FakeNode();fresa.dataset={category:'edit-fruta',name:'Fresa'};fresa.classList={toggle:(name,value)=>{if(name==='selected')fresa.selected=value;}};
 const heading=new FakeNode(),root={
  querySelectorAll:sel=>sel==='.custom-edit-card'?[griego,fresa]:[],
  querySelector:sel=>sel==='.parfait-current-selection'?heading:null
 };
 const prev=global.document;
 global.document={createElement:()=>new FakeNode()};
 try{
  const values=edit.fromProduct({personalizacion:{yogurts:['Griego'],frutas:['Fresa'],toppings:['Miel de abeja']}});
  edit.render(root,values);
  assert.equal(griego.selected,true);
  assert.equal(griego.attributes['aria-pressed'],'true');
  assert.equal(fresa.selected,true);
  const readable=heading.children.flatMap(x=>[x.textContent,...(x.children||[]).map(z=>z.textContent)]).join(' ');
  assert.match(readable,/Griego/);
  assert.match(readable,/Fresa/);
  assert.match(readable,/Miel de abeja/);
 }finally{if(prev===undefined)delete global.document;else global.document=prev;}
});

test('ambas pantallas precargan, pintan y guardan la selección sin fallback que restaure eliminados',()=>{
 for(const name of ['pedidos_whatsapp','pedidos_pedidosya']){
  const html=fs.readFileSync(path.join(__dirname,'../html',name+'.html'),'utf8');
  assert.match(html,/ParfaitEdit\.fromProduct\(item\)/);
  assert.match(html,/ParfaitEdit\.render\(editModalElement, editSelection\)/);
  assert.match(html,/ParfaitEdit\.copy\(editSelection\)/);
  assert.match(html,/parfait-current-selection mb-3/);
  assert.doesNotMatch(html,/editSelection\.yogurts\.length\s*\?\s*editSelection/);
 }
});
