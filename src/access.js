// Destinos permitidos por rol. Se usa tanto para el login como para proteger páginas.
const ROLE_DESTINATIONS = Object.freeze({
  administrador: 'roles',
  caja: 'caja',
  cocina: 'cocina'
});

function destinationForRole(role) {
  return ROLE_DESTINATIONS[role] || null;
}

function homeForRole(role) {
  const dest = destinationForRole(role);
  return dest ? '/' + dest + '.html' : '/login.html';
}

function loadingForRole(role) {
  const dest = destinationForRole(role);
  return dest ? '/loading.html?dest=' + dest : '/login.html';
}

function canEnterDestination(role, destination) {
  if (!['roles', 'caja', 'cocina'].includes(destination)) return false;
  if (role === 'administrador') return true;
  return destination === ROLE_DESTINATIONS[role] && destination !== 'roles';
}

module.exports = {
  ROLE_DESTINATIONS,
  destinationForRole,
  homeForRole,
  loadingForRole,
  canEnterDestination
};
