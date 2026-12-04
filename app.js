const $ = (id) => document.getElementById(id);
let map, marker, watchId;

function estado(texto, tipo) {
  $('estado').dataset.state = tipo;
  $('estado-texto').textContent = texto;
}

function mostrar(pos) {
  const { latitude, longitude, accuracy } = pos.coords;
  $('lat').textContent = latitude.toFixed(6);
  $('lng').textContent = longitude.toFixed(6);
  $('precision').textContent = `±${Math.round(accuracy)} m`;
  estado('Ubicación obtenida', 'ok');
  const punto = [latitude, longitude];
  if (!map) {
    // Leaflet falla si se crea el mapa dos veces: se crea una sola vez
    map = L.map('mapa').setView(punto, 16);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);
    const icon = L.divIcon({ className: 'pin', html: '<span></span>', iconSize: [18, 18], iconAnchor: [9, 9], popupAnchor: [0, -12] });
    marker = L.marker(punto, { icon }).addTo(map).bindPopup('Ubicación actual').openPopup();
  } else {
    map.setView(punto);
    marker.setLatLng(punto);
  }
}

function error(err) {
  const msgs = {
    1: 'Permiso denegado: activa la ubicación para este sitio.',
    2: 'Posición no disponible: sin señal GPS o red.',
    3: 'Tiempo de espera agotado.'
  };
  estado(msgs[err.code] || err.message, 'err');
}

const opciones = { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 };

function soportado() {
  if ('geolocation' in navigator) return true;
  estado('Geolocalización no soportada.', 'err');
  return false;
}

$('btn-ubicar').addEventListener('click', () => {
  if (!soportado()) return;
  estado('Buscando señal...', 'busy');
  navigator.geolocation.getCurrentPosition(mostrar, error, opciones);
});

// Reto: watchPosition + vibración
$('btn-seguir').addEventListener('click', () => {
  if (watchId != null) {
    navigator.geolocation.clearWatch(watchId);
    watchId = null;
    $('btn-seguir').textContent = 'Seguir movimiento';
    return;
  }
  if (!soportado()) return;
  estado('Siguiendo movimiento...', 'busy');
  watchId = navigator.geolocation.watchPosition(mostrar, error, opciones);
  $('btn-seguir').textContent = 'Detener seguimiento';
  $('btn-vibrar').hidden = false;
});

$('btn-vibrar').addEventListener('click', () => {
  if ('vibrate' in navigator) navigator.vibrate([200, 100, 200]);
  else alert('Vibración no soportada en este dispositivo.');
});

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
