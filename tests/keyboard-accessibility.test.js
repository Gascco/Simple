const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const pages = [
 'login.html','roles.html','caja.html','pago.html','cocina.html',
 'pedidos_caja.html','pedidos_whatsapp.html','pedidos_pedidosya.html',
 'banners_caja.html','banners_tv.html'
];

test('todas las pantallas cargan estilos de foco y script de teclado',()=>{
  for(const page of pages){
    const html=fs.readFileSync(path.join(__dirname,'../html',page),'utf8');
    assert.ok(html.includes('/css/keyboard-accessibility.css'),page);
    assert.ok(html.includes('/js/keyboard-accessibility.js'),page);
  }
});

test('contraseña y eliminación de productos tienen botones accesibles',()=>{
  const login=fs.readFileSync(path.join(__dirname,'../html/login.html'),'utf8');
  assert.match(login,/<button[^>]+id="togglePassword"[^>]+aria-label="Mostrar contraseña"/);
  const whatsapp=fs.readFileSync(path.join(__dirname,'../html/pedidos_whatsapp.html'),'utf8');
  const pya=fs.readFileSync(path.join(__dirname,'../html/pedidos_pedidosya.html'),'utf8');
  assert.match(whatsapp,/<button[^>]+btn-remove-item[^>]+aria-label="Eliminar/);
  assert.match(pya,/<button[^>]+btn-remove-pya-item[^>]+aria-label="Eliminar/);
});

function keyboardHarness({locked=false,displayOnly=false}={}){
  const callbacks={};
  class FakeElement {
    constructor(classes, data={}){
      this.classes=classes.split(' ');
      this.dataset=data;
      this.attrs={};
      this.clicks=0;
      this.tabIndex=-1;
      this.classList={contains:x=>this.classes.includes(x)};
    }
    matches(selectors){
      return selectors.split(',').some(raw=>{
        const s=raw.trim();
        if(s.startsWith('.'))return this.classes.includes(s.slice(1).split('[')[0]);
        if(s==='input[type="checkbox"]')return this.classes.includes('checkbox');
        if(s==='input[type="radio"]')return this.classes.includes('radio');
        if(s.startsWith('#'))return this.attrs.id===s.slice(1);
        return false;
      });
    }
    closest(s){return s==='.step-locked'&&locked?{}:null;}
    setAttribute(k,v){this.attrs[k]=String(v);}
    getAttribute(k){return this.attrs[k]??null;}
    querySelector(){return null;}
    click(){this.clicks++;}
  }
  const card=new FakeElement('custom-select-card',{name:'Fresa',category:'fruta'});
  const banner=new FakeElement('banner-card-glow');
  banner.querySelector=s=>s==='.product-name'?{textContent:'Parfait Clásico'}:null;
  const document={
    readyState:'complete',
    body:{dataset:{displayOnly:String(displayOnly)}},
    querySelectorAll:()=>[card,banner],
    addEventListener:(type,fn)=>callbacks[type]=fn,
    getElementById:()=>null
  };
  class MutationObserver {observe(){}}
  const script=fs.readFileSync(path.join(__dirname,'../js/keyboard-accessibility.js'),'utf8');
  new Function('document','MutationObserver','queueMicrotask','Element',
    script)(document,MutationObserver,callback=>callback(),FakeElement);
  function sendKey(target,key){
    let prevented=false;
    callbacks.keydown({
      target,key,repeat:false,defaultPrevented:false,
      preventDefault(){prevented=true;},
      stopPropagation(){}
    });
    return prevented;
  }
  return {card,banner,sendKey,FakeElement};
}

test('Tab puede enfocar ingredientes habilitados y Enter los activa',()=>{
  const {card,sendKey}=keyboardHarness();
  assert.equal(card.tabIndex,0);
  assert.equal(card.attrs.role,'button');
  assert.equal(card.attrs['aria-label'],'Seleccionar fruta: Fresa');
  assert.equal(sendKey(card,'Enter'),true);
  assert.equal(card.clicks,1);
  assert.equal(sendKey(card,' '),true);
  assert.equal(card.clicks,2);
});

test('ingredientes bloqueados no reciben Tab ni se activan con Enter',()=>{
  const {card,sendKey}=keyboardHarness({locked:true});
  assert.equal(card.tabIndex,-1);
  assert.equal(card.attrs['aria-disabled'],'true');
  assert.equal(sendKey(card,'Enter'),false);
  assert.equal(card.clicks,0);
});

test('en pantalla de TV los banners siguen siendo no interactivos',()=>{
  const {banner,sendKey}=keyboardHarness({displayOnly:true});
  assert.equal(banner.tabIndex,-1);
  assert.equal(sendKey(banner,'Enter'),false);
  assert.equal(banner.clicks,0);
});

test('en administración de banners Enter permite cambiar disponibilidad',()=>{
  const {banner,sendKey}=keyboardHarness();
  assert.equal(banner.tabIndex,0);
  assert.equal(banner.attrs.role,'button');
  assert.equal(sendKey(banner,'Enter'),true);
  assert.equal(banner.clicks,1);
});
