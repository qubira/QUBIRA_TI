// Visor oficial de documentos — QUBIRA ADG / GG
// ─────────────────────────────────────────────────────────────────────────
// · Ver el documento es libre (para quien ya tiene acceso) y se muestra con el
//   membrete institucional: logo, QUBIRA S.A.C., título, áreas, código,
//   versión, fecha y clasificación.
// · Descargar o imprimir pide SIEMPRE el código de verificación en dos pasos
//   y entrega una COPIA CONTROLADA en PDF con marca de agua (documento oficial,
//   confidencial, uso interno, prohibida su divulgación) y el pie de
//   trazabilidad: código · quién · cuándo.  ISO 27001 A.5.12/A.5.13 (clasificar
//   y etiquetar), A.5.15/A.8.5 (acceso y autenticación segura), A.8.15 (registro).

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ico = (n, s = 16) => `<span class="material-icons" style="font-size:${s}px;line-height:1">${n}</span>`;
const MARCA = 'DOCUMENTO OFICIAL · CONFIDENCIAL · USO INTERNO';
const MARCA2 = 'PROHIBIDA SU DIVULGACIÓN O REPRODUCCIÓN';

const CDN = {
  pdflib: 'https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js',
  html2pdf: 'https://cdn.jsdelivr.net/npm/html2pdf.js@0.10.2/dist/html2pdf.bundle.min.js',
};
const cargado = {};
function cargarScript(src) {
  if (!cargado[src]) cargado[src] = new Promise((ok, mal) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = () => { delete cargado[src]; mal(new Error('No se pudo cargar la librería de PDF')); };
    document.head.append(s);
  });
  return cargado[src];
}

function extension(nombre, url) {
  return String(nombre || url || '').split('?')[0].split('.').pop().toLowerCase();
}
function tipoArchivo(ext) {
  if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) return 'imagen';
  if (ext === 'pdf') return 'pdf';
  if (ext === 'docx') return 'word';
  if (ext === 'xlsx' || ext === 'xls') return 'hoja';
  if (['txt', 'csv', 'md'].includes(ext)) return 'texto';
  return 'otro';
}
const fechaHora = d => new Date(d).toLocaleString('es-PE', { timeZone: 'America/Lima', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

function membreteHtml(m) {
  return `
    <header class="informe-membrete">
      <div class="informe-membrete-logo"><img src="/css/qubira-membrete.png" alt="Qubira" crossorigin="anonymous" /></div>
      <div class="informe-membrete-centro">
        <div class="informe-membrete-titulo">
          <strong>QUBIRA S.A.C.</strong>
          <div>${esc(m.titulo)}</div>
          ${m.subtitulo ? `<div style="font-weight:400;color:#64748b;font-size:11px;margin-top:2px">${esc(m.subtitulo)}</div>` : ''}
        </div>
        <p class="informe-membrete-areas">${esc(m.areas || '')}</p>
      </div>
      <div class="informe-membrete-registro">
        <dl>
          <div><dt>Código:</dt><dd style="white-space:nowrap">${esc(m.codigo || 'Sin código')}</dd></div>
          <div><dt>Versión:</dt><dd>${esc(m.version || '1.0')}</dd></div>
          <div><dt>Fecha:</dt><dd>${esc(m.fecha || '—')}</dd></div>
        </dl>
        <p class="informe-membrete-restriccion">${esc(m.restriccion || 'Uso interno')}</p>
      </div>
    </header>`;
}

/* ─── Abrir el visor ───────────────────────────────────────────────────── */
export function abrirVisorOficial(url, nombre, meta = {}) {
  const m = { titulo: meta.titulo || nombre || 'Documento', ...meta };
  const ext = extension(nombre, url);
  const tipo = tipoArchivo(ext);
  const c = document.getElementById('modal-container');
  c.innerHTML = `
    <div id="modal-overlay" class="fixed inset-0 bg-slate-900/70 backdrop-blur-[2px] flex items-center justify-center z-50 p-3 sm:p-6">
      <div class="bg-white rounded-2xl shadow-2xl w-full max-w-5xl h-[92vh] flex flex-col overflow-hidden">
        <div class="flex items-center gap-3 px-5 py-3 border-b border-gray-100 shrink-0">
          <div class="w-9 h-9 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">${ico('description', 20)}</div>
          <div class="min-w-0 flex-1">
            <p class="font-semibold text-gray-900 text-sm truncate">${esc(m.titulo)}</p>
            <p class="text-[11px] text-gray-500 truncate">
              ${m.codigo ? `<span class="font-mono font-semibold text-teal-700">${esc(m.codigo)}</span> · ` : ''}${esc(nombre || '')}
            </p>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <button id="visor-imprimir" class="btn-secondary text-xs py-1.5" title="Requiere verificación en dos pasos">${ico('print', 14)} Imprimir ${ico('lock', 12)}</button>
            <button id="visor-descargar" class="btn-primary text-xs py-1.5" title="Requiere verificación en dos pasos">${ico('download', 14)} Descargar ${ico('lock', 12)}</button>
            <button id="modal-close-btn" class="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 text-xl leading-none" aria-label="Cerrar">&times;</button>
          </div>
        </div>
        <div class="px-5 py-1.5 bg-amber-50 border-b border-amber-100 text-[11px] text-amber-800 flex items-center gap-1.5 shrink-0">
          ${ico('verified_user', 13)} Solo lectura. Para descargar o imprimir se pide tu código de verificación en dos pasos, y la copia sale con marca de agua y queda registrada.
        </div>
        <div class="flex-1 bg-slate-100 overflow-auto" id="preview-body">
          <div class="visor-hoja bg-white max-w-[52rem] mx-auto my-6 shadow-sm">
            <div class="p-6 pb-0">${membreteHtml(m)}</div>
            <div id="visor-contenido" class="p-6">
              <div class="py-16 flex justify-center"><div class="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div></div>
            </div>
          </div>
        </div>
      </div>
    </div>`;
  const cerrar = () => { c.innerHTML = ''; };
  document.getElementById('modal-overlay').addEventListener('click', e => { if (e.target.id === 'modal-overlay') cerrar(); });
  document.getElementById('modal-close-btn').addEventListener('click', cerrar);
  document.getElementById('visor-descargar').addEventListener('click', () => copiaControlada('descargar', url, nombre, m, tipo));
  document.getElementById('visor-imprimir').addEventListener('click', () => copiaControlada('imprimir', url, nombre, m, tipo));
  pintarContenido(document.getElementById('visor-contenido'), url, tipo);
}

/* El HTML que sale del Word se limpia: sin scripts, eventos ni enlaces javascript: */
function limpiarHtml(html) {
  const t = document.createElement('template');
  t.innerHTML = html;
  t.content.querySelectorAll('script,iframe,object,embed,style,link').forEach(n => n.remove());
  t.content.querySelectorAll('*').forEach(n => {
    for (const a of [...n.attributes]) {
      if (/^on/i.test(a.name) || (/^(href|src)$/i.test(a.name) && /^\s*javascript:/i.test(a.value))) n.removeAttribute(a.name);
    }
  });
  return t.innerHTML;
}

/* Contenido del documento dentro de la hoja */
async function pintarContenido(el, url, tipo) {
  try {
    if (tipo === 'imagen') { el.innerHTML = `<img src="${esc(url)}" class="max-w-full mx-auto" alt="">`; return; }
    if (tipo === 'pdf') {
      el.innerHTML = `<iframe src="${esc(url)}#toolbar=0&navpanes=0" class="w-full border border-gray-200 rounded" style="height:75vh"></iframe>`;
      return;
    }
    if (tipo === 'word') {
      const buf = await (await fetch(url)).arrayBuffer();
      const { value } = await mammoth.convertToHtml({ arrayBuffer: buf });
      el.innerHTML = `<div class="word-preview">${limpiarHtml(value)}</div>`;
      return;
    }
    if (tipo === 'hoja') {
      const buf = await (await fetch(url)).arrayBuffer();
      const wb = XLSX.read(buf, { type: 'array' });
      el.innerHTML = wb.SheetNames.map(n => `
        <h3 class="text-sm font-semibold text-gray-700 mt-4 mb-2">${esc(n)}</h3>
        <div class="overflow-auto xlsx-table">${XLSX.utils.sheet_to_html(wb.Sheets[n])}</div>`).join('');
      return;
    }
    if (tipo === 'texto') {
      const t = await (await fetch(url)).text();
      el.innerHTML = `<pre class="text-xs whitespace-pre-wrap font-mono text-gray-700">${esc(t)}</pre>`;
      return;
    }
    el.innerHTML = `<div class="text-center py-14">${ico('insert_drive_file', 48)}
      <p class="text-gray-500 mt-3">Este tipo de archivo no tiene vista previa. Puedes descargarlo con tu verificación en dos pasos.</p></div>`;
  } catch {
    el.innerHTML = '<p class="text-center text-gray-500 py-14">No se pudo generar la vista previa de este documento.</p>';
  }
}

/* ─── Verificación en dos pasos ───────────────────────────────────────── */
function pedirCodigo2fa(accion) {
  return new Promise(resolve => {
    const capa = document.createElement('div');
    capa.className = 'fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4';
    capa.innerHTML = `
      <form class="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 space-y-4">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-full bg-teal-50 text-teal-700 flex items-center justify-center">${ico('shield', 22)}</div>
          <div>
            <p class="font-semibold text-gray-900">Verificación en dos pasos</p>
            <p class="text-xs text-gray-500">Para ${accion === 'imprimir' ? 'imprimir' : 'descargar'} este documento oficial</p>
          </div>
        </div>
        <input name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" required
          class="input text-center text-2xl tracking-[0.5em] font-mono" placeholder="••••••" aria-label="Código de 6 dígitos" />
        <p class="text-[11px] text-gray-500">Escribe el código de 6 dígitos de tu app autenticadora. La copia saldrá con marca de agua y tu nombre, y quedará registrada.</p>
        <p class="text-xs text-red-600 hidden" data-error></p>
        <div class="flex justify-end gap-2">
          <button type="button" class="btn-secondary" data-cancelar>Cancelar</button>
          <button type="submit" class="btn-primary">${ico('lock_open', 15)} Verificar</button>
        </div>
      </form>`;
    document.body.append(capa);
    const form = capa.querySelector('form');
    const input = form.code;
    setTimeout(() => input.focus(), 30);
    const fin = v => { capa.remove(); resolve(v); };
    capa.querySelector('[data-cancelar]').addEventListener('click', () => fin(null));
    capa.addEventListener('click', e => { if (e.target === capa) fin(null); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      fin({ code: input.value.trim(), mostrarError: null });
    });
  });
}

/* Pide el código y obtiene la URL autorizada. Reintenta si el código falla. */
async function autorizar(accion, url, m) {
  for (let intento = 0; intento < 5; intento++) {
    const r = await pedirCodigo2fa(accion);
    if (!r) return null;
    try {
      if (m.autorizar) return await m.autorizar(accion, r.code);
      // fetch directo: /auth/totp/verify responde 401 a un código mal escrito y api.js cerraría la sesión
      const base = (location.hostname === 'localhost' || location.hostname === '127.0.0.1') ? 'http://localhost:4000' : 'https://api-qubira.onrender.com';
      const resp = await fetch(base + '/api/auth/doc-verificacion', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token') || ''}` },
        body: JSON.stringify({ code: r.code, accion, codigo: m.codigo || '', titulo: m.titulo || '', modulo: location.hostname.split('.')[0] }),
      });
      const j = await resp.json().catch(() => ({}));
      if (!resp.ok || !j.ok) throw new Error(j.error || 'Código inválido');
      return { url, usuario: j.usuario || '', emitido: j.emitido || new Date().toISOString() };
    } catch (err) {
      aviso(err.message || 'Código inválido', 'error');
      if (/no tiene activada|suspendida|bloqueada/i.test(err.message || '')) return null;
    }
  }
  return null;
}

function aviso(msg, tipo = 'success') {
  const cont = document.getElementById('toast-container');
  if (!cont) { alert(msg); return; }
  const d = document.createElement('div');
  d.className = `${tipo === 'error' ? 'bg-red-600' : tipo === 'info' ? 'bg-blue-600' : 'bg-green-600'} text-white text-sm px-4 py-3 rounded-xl shadow-lg`;
  d.textContent = msg;
  cont.append(d);
  setTimeout(() => d.remove(), 4000);
}

/* ─── Copia controlada (PDF con marca de agua) ───────────────────────── */
async function copiaControlada(accion, url, nombre, m, tipo) {
  const auth = await autorizar(accion, url, m);
  if (!auth) return;
  const btn = document.getElementById(accion === 'imprimir' ? 'visor-imprimir' : 'visor-descargar');
  const textoBtn = btn?.innerHTML;
  if (btn) { btn.disabled = true; btn.textContent = 'Preparando copia…'; }
  const traza = `Copia controlada ${m.codigo || ''} · ${accion === 'imprimir' ? 'impresa' : 'descargada'} por ${auth.usuario || 'usuario QUBIRA'} · ${fechaHora(auth.emitido || Date.now())} · QUBIRA S.A.C.`;
  try {
    let blob;
    if (tipo === 'pdf') blob = await marcarPdf(auth.url, m, traza);
    else if (tipo === 'otro') {
      // Sin forma de estampar marca de agua: se entrega el original, ya autorizado y registrado
      blob = await (await fetch(auth.url)).blob();
      guardar(blob, `${m.codigo ? m.codigo + ' - ' : ''}${nombre || 'documento'}`);
      aviso('Archivo descargado. Este formato no admite marca de agua; la descarga quedó registrada.', 'info');
      return;
    } else blob = await pdfDesdeHoja(auth.url, tipo, m, traza);

    const archivo = `${m.codigo ? m.codigo + ' - ' : ''}${(m.titulo || 'documento').replace(/[\\/:*?"<>|]+/g, ' ').slice(0, 90)} (copia controlada).pdf`;
    if (accion === 'imprimir') imprimirPdf(blob, archivo);
    else { guardar(blob, archivo); aviso('Copia controlada descargada'); }
  } catch (err) {
    aviso(err.message || 'No se pudo preparar la copia', 'error');
  } finally {
    if (btn) { btn.disabled = false; btn.innerHTML = textoBtn; }
  }
}

function guardar(blob, nombre) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = nombre;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}

function imprimirPdf(blob, nombre) {
  const u = URL.createObjectURL(blob);
  const f = document.createElement('iframe');
  f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  f.src = u;
  f.onload = () => {
    try { f.contentWindow.focus(); f.contentWindow.print(); }
    catch { window.open(u, '_blank'); }
    setTimeout(() => { f.remove(); URL.revokeObjectURL(u); }, 120000);
  };
  document.body.append(f);
  aviso('Abriendo impresión de la copia controlada', 'info');
}

/* PDF original → cada página con marca diagonal, franja superior y pie de trazabilidad */
async function marcarPdf(url, m, traza) {
  await cargarScript(CDN.pdflib);
  const { PDFDocument, StandardFonts, rgb, degrees } = window.PDFLib;
  const bytes = await (await fetch(url)).arrayBuffer();
  const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const negrita = await pdf.embedFont(StandardFonts.HelveticaBold);
  const normal = await pdf.embedFont(StandardFonts.Helvetica);
  const total = pdf.getPageCount();
  pdf.getPages().forEach((p, i) => {
    const { width, height } = p.getSize();
    const t = Math.min(width, height) / 22;
    const ang = Math.atan2(height, width);
    const cos = Math.cos(ang), sin = Math.sin(ang);
    for (const [desp, txt, tam] of [[-t * 0.9, MARCA, t], [t * 0.9, MARCA2, t * 0.75]]) {
      const w = negrita.widthOfTextAtSize(txt, tam);
      // centro de la página desplazado en perpendicular a la diagonal
      const cx = width / 2 + desp * sin, cy = height / 2 - desp * cos;
      p.drawText(txt, {
        x: cx - (w / 2) * cos + (tam / 3) * sin,
        y: cy - (w / 2) * sin - (tam / 3) * cos,
        size: tam, font: negrita, color: rgb(0.75, 0.1, 0.1), opacity: 0.16, rotate: degrees(ang * 180 / Math.PI),
      });
    }
    const cab = `QUBIRA S.A.C. · ${m.codigo || 'Sin código'} · v${m.version || '1.0'} · ${m.restriccion || 'Uso interno'}`;
    p.drawRectangle({ x: 0, y: height - 16, width, height: 16, color: rgb(0.9, 0.95, 0.95), opacity: 0.92 });
    p.drawText(cab, { x: 14, y: height - 11.5, size: 7.5, font: negrita, color: rgb(0, 0.42, 0.47) });
    p.drawText(`Página ${i + 1} de ${total}`, { x: width - 70, y: height - 11.5, size: 7.5, font: normal, color: rgb(0.35, 0.4, 0.45) });
    p.drawRectangle({ x: 0, y: 0, width, height: 15, color: rgb(1, 0.96, 0.84), opacity: 0.92 });
    p.drawText(`${traza} · Prohibida su divulgación`.slice(0, 190), { x: 14, y: 4.5, size: 6.5, font: normal, color: rgb(0.55, 0.25, 0) });
  });
  pdf.setTitle(`${m.codigo || ''} ${m.titulo || ''} (copia controlada)`.trim());
  pdf.setSubject(MARCA);
  pdf.setProducer('QUBIRA S.A.C.');
  return new Blob([await pdf.save()], { type: 'application/pdf' });
}

/* Word / Excel / imagen / texto → hoja A4 con membrete → PDF con marca de agua */
async function pdfDesdeHoja(url, tipo, m, traza) {
  await cargarScript(CDN.html2pdf);
  // html2pdf clona solo «hoja»: lo que la oculta va en el contenedor, no en ella (si no, sale en blanco)
  const caja = document.createElement('div');
  caja.style.cssText = 'position:fixed;left:-10000px;top:0;width:730px';
  const hoja = document.createElement('div');
  hoja.style.cssText = 'box-sizing:border-box;width:730px;background:#fff;color:#111;padding:20px 22px;font:13px/1.5 Arial,sans-serif;overflow-wrap:anywhere';
  hoja.innerHTML = `${membreteHtml(m)}<div class="visor-copia-cuerpo" style="margin-top:18px"></div>`;
  caja.append(hoja);
  document.body.append(caja);
  try {
    await pintarContenido(hoja.querySelector('.visor-copia-cuerpo'), url, tipo);
    hoja.querySelectorAll('img').forEach(i => { i.style.maxWidth = '100%'; });
    await Promise.all([...hoja.querySelectorAll('img')].map(i => i.complete ? null : new Promise(r => { i.onload = i.onerror = r; })));
    const worker = window.html2pdf().set({
      margin: [12, 8, 12, 8],
      image: { type: 'jpeg', quality: 0.82 },
      html2canvas: { scale: 1.6, useCORS: true, backgroundColor: '#ffffff' },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['css', 'legacy'] },
    }).from(hoja).toPdf();
    const pdf = await worker.get('pdf');
    const total = pdf.internal.getNumberOfPages();
    const W = pdf.internal.pageSize.getWidth(), H = pdf.internal.pageSize.getHeight();
    for (let i = 1; i <= total; i++) {
      pdf.setPage(i);
      pdf.saveGraphicsState();
      pdf.setGState(new pdf.GState({ opacity: 0.15 }));
      pdf.setTextColor(190, 25, 25);
      pdf.setFont('helvetica', 'bold');
      // texto diagonal centrado: jsPDF gira alrededor del punto inicial
      const ang = 55 * Math.PI / 180;
      for (const [txt, tam, desp] of [[MARCA, 24, -7], [MARCA2, 15, 7]]) {
        pdf.setFontSize(tam);
        const w = pdf.getTextWidth(txt);
        const cx = W / 2 + desp * Math.sin(ang), cy = H / 2 + desp * Math.cos(ang);
        pdf.text(txt, cx - (w / 2) * Math.cos(ang), cy + (w / 2) * Math.sin(ang), { angle: 55 });
      }
      pdf.restoreGraphicsState();
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(6.5);
      pdf.setTextColor(140, 64, 0);
      pdf.text(`${traza} · Prohibida su divulgación`.slice(0, 200), 8, H - 5);
      pdf.setTextColor(90, 100, 115);
      pdf.text(`Página ${i} de ${total}`, W - 8, H - 5, { align: 'right' });
    }
    pdf.setProperties({ title: `${m.codigo || ''} ${m.titulo || ''} (copia controlada)`.trim(), subject: MARCA, creator: 'QUBIRA S.A.C.' });
    return pdf.output('blob');
  } finally {
    caja.remove();
  }
}

/* Membrete de un documento de proyecto (ti.documents) — mismo formato en ADG, GG y OTI */
const CATS_DOC = {
  general: 'Informe general', report: 'Informe', technical: 'Informe técnico', financial: 'Informe financiero',
  legal: 'Informe legal', manual: 'Manual', other: 'Otro documento', acta: 'Acta', memorando: 'Memorando',
  solicitud: 'Solicitud', plan: 'Plan', formato: 'Formato',
};
export function metaDocumentoProyecto(d = {}, proyecto = '') {
  const origen = String(d.origen_area || 'OTI').toUpperCase();
  return {
    titulo: d.title, subtitulo: [CATS_DOC[d.category] || 'Documento', proyecto ? `Proyecto ${proyecto}` : ''].filter(Boolean).join(' – '),
    codigo: d.codigo || '', version: `${d.version || 1}.0`,
    fecha: d.created_at ? new Date(d.created_at).toLocaleDateString('es-PE', { timeZone: 'America/Lima' }) : '',
    areas: [...new Set([origen, 'OTI', 'ADG', 'GG'])].join(' · '), restriccion: 'Uso restringido',
    autorizar: async (accion, code) => {
      const base = (location.hostname === 'localhost' || location.hostname === '127.0.0.1') ? 'http://localhost:4000' : 'https://api-qubira.onrender.com';
      const r = await fetch(`${base}/api/ti/documents/${d.id}/descarga`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token') || ''}` },
        body: JSON.stringify({ accion, code }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'Código inválido');
      return j;
    },
  };
}
