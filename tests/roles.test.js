const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {destinationForRole,homeForRole,loadingForRole,canEnterDestination}=require('../src/access');

test('solo administrador recibe selector de roles después del login',()=>{
  assert.equal(destinationForRole('administrador'),'roles');
  assert.equal(homeForRole('administrador'),'/roles.html');
  assert.equal(loadingForRole('administrador'),'/loading.html?dest=roles');
  assert.equal(homeForRole('caja'),'/caja.html');
  assert.equal(loadingForRole('caja'),'/loading.html?dest=caja');
  assert.equal(homeForRole('cocina'),'/cocina.html');
  assert.equal(loadingForRole('cocina'),'/loading.html?dest=cocina');
});

test('administrador puede acceder a ambas areas',()=>{
  for(const dest of ['roles','caja','cocina'])assert.equal(canEnterDestination('administrador',dest),true);
});

test('caja y cocina no pueden entrar en roles ni en el modulo contrario',()=>{
  assert.equal(canEnterDestination('caja','caja'),true);
  assert.equal(canEnterDestination('caja','cocina'),false);
  assert.equal(canEnterDestination('caja','roles'),false);
  assert.equal(canEnterDestination('cocina','cocina'),true);
  assert.equal(canEnterDestination('cocina','caja'),false);
  assert.equal(canEnterDestination('cocina','roles'),false);
  assert.equal(canEnterDestination('invitado','roles'),false);
  assert.equal(canEnterDestination('administrador','pago'),false);
});

test('servidor restringe /roles.html en backend; no solo oculta la pantalla',()=>{
  const server=fs.readFileSync(path.join(__dirname,'../src/server.js'),'utf8');
  assert.match(server,/'roles\.html':\['administrador'\]/);
  assert.match(server,/canEnterDestination\(user\.rol,requested\)/);
  assert.match(server,/homeForRole\(req\.session\.user\.rol\)/);
});

test('login usa destino enviado desde backend y conserva pantalla de carga',()=>{
  const login=fs.readFileSync(path.join(__dirname,'../html/login.html'),'utf8');
  const routes=fs.readFileSync(path.join(__dirname,'../src/routes.js'),'utf8');
  assert.match(login,/location\.href=result\.redirect/);
  assert.match(routes,/redirect:loadingForRole\(u\.rol\)/);
});

test('setup prepara tres cuentas separadas mediante env y mantiene claves existentes',()=>{
  const seed=fs.readFileSync(path.join(__dirname,'../scripts/seed.js'),'utf8');
  const env=fs.readFileSync(path.join(__dirname,'../.env.example'),'utf8');
  for(const key of ['ADMIN_PASSWORD','CAJA_PASSWORD','COCINA_PASSWORD']){
    assert.match(seed,new RegExp('process\\.env\\.'+key));
    assert.match(env,new RegExp('^'+key+'=', 'm'));
  }
  assert.match(seed,/if\(existing\)/);
  assert.match(seed,/bcrypt\.hash\(account\.password,12\)/);
});

test('foco visible conserva colores legibles en CSS',()=>{
  const css=fs.readFileSync(path.join(__dirname,'../css/keyboard-accessibility.css'),'utf8');
  assert.match(css,/:focus-visible/);
  assert.match(css,/background-color: #623D12 !important/);
  assert.match(css,/color: #FFFFFF !important/);
});
