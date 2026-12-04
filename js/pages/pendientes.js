/* Pendientes de revisar o aprobar: documentos del registro en los que le toca actuar a OTI.
   Lo dibuja la bandeja compartida de la API, la misma que usan los demás módulos. */
export function render() {
  const main = document.getElementById('main');
  main.innerHTML = '<div class="p-6 max-w-6xl mx-auto"><div id="ti-pendientes"><p class="text-sm opacity-70">Cargando tus pendientes…</p></div></div>';
  const c = document.getElementById('ti-pendientes');
  const dibujar = () => { if (document.body.contains(c)) window.qbBandeja.render(c, { token: () => localStorage.getItem('token') }); };
  if (window.qbBandeja) return dibujar();
  document.addEventListener('qb-bandeja-lista', dibujar, { once: true });
}
