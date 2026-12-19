/* =========================================================
   DATOS QUE TENÉIS QUE RELLENAR
   ========================================================= */
const BODA = {
  titulo: 'Boda de Maria y Pablo',
  fecha: '2027-10-30T12:00:00+02:00',      // hora de la ceremonia (por decidir): mueve la cuenta atrás
  lugar: 'Nombre del lugar, dirección',     // para el mapa y el calendario
  iban: 'ES00 0000 0000 0000 0000 0000',
  // Confirmaciones: pega aquí la URL de vuestro Google Apps Script (ver LEEME.md).
  // Si está vacío, el formulario funciona en modo prueba.
  urlConfirmaciones: '',
  // Si el envío falla, el invitado puede mandaros la respuesta por WhatsApp (con prefijo, p. ej. 34600000000)
  whatsapp: ''
};

/* Notas que salen al tocar cada objeto del collage.
   sub: línea pequeña de arriba · titulo: en letra de mano · texto: lo que significa para vosotros */
const P = t => '<p><span class="pendiente">' + t + '</span></p>';
const NOTAS = {
  pareja:    { sub: 'Maria & Pablo', titulo: 'Nosotros', texto: P('Unas palabras sobre vosotros dos.') },
  mapa:      { sub: 'Barcelona', titulo: 'El mapa', texto: P('Qué pasó en Barcelona y en qué año.') },
  cinta:     { sub: '', titulo: 'La cinta', texto: P('Qué significa la cinta dorada.') },
  paseo:     { sub: '', titulo: 'El paseo', texto: P('Qué paseo es y qué recuerdo guarda.') },
  postal:    { sub: 'Sri Lanka', titulo: 'La postal', texto: P('Qué pasó en Sri Lanka.') },
  casa:      { sub: '', titulo: 'La casa', texto: P('Qué casa es y por qué está aquí.') },
  girasoles: { sub: '', titulo: 'Los girasoles', texto: P('Por qué los girasoles.') },
  tostada:   { sub: '', titulo: 'La tostada', texto: P('El desayuno de los domingos, o lo que sea para vosotros.') },
  piano:     { sub: '', titulo: 'El piano', texto: P('Quién toca el piano y qué toca.') },
  avion:     { sub: '', titulo: 'El avión', texto: P('El viaje que recordáis.') },
  bola:      { sub: '', titulo: 'La bola del mundo', texto: P('Los viajes que habéis hecho o los que queréis hacer.') },
  girasol:   { sub: '', titulo: 'El girasol', texto: P('Por qué los girasoles.') },
  pelota:    { sub: '', titulo: 'La pelota', texto: P('Qué significa la pelota.') },
  pesa:      { sub: '', titulo: 'La pesa', texto: P('Qué significa la pesa.') },
  cafe:      { sub: '', titulo: 'El café', texto: P('Qué significa el café para vosotros.') },
  escultura: { sub: '', titulo: 'La escultura', texto: P('De dónde es la escultura.') }
};

/* =========================================================
   A PARTIR DE AQUÍ, EL FUNCIONAMIENTO
   ========================================================= */
const html = document.documentElement;
html.classList.replace('no-js', 'js');
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const hayGsap = !!window.gsap;
const reducido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const mueve = () => hayGsap && !reducido();

function aviso(t){ const a=$('#aviso'); a.textContent=t; a.classList.add('ver'); clearTimeout(aviso._t); aviso._t=setTimeout(()=>a.classList.remove('ver'),2600); }

/* ---------- «Para» + nombre del invitado (?para=Lucía%20y%20Jorge) ---------- */
(() => {
  const para = (new URLSearchParams(location.search).get('para') || '').trim().slice(0, 70);
  if (para) { const el = $('#para-nombre'); el.textContent = para; if (para.length > 24) el.style.fontSize = 'clamp(1.9rem,8.4vw,3rem)'; }
})();

/* ---------- huecos de imagen ---------- */
$$('.slot img').forEach(img => {
  const fig = img.closest('.slot');
  fig.dataset.label = img.dataset.label || '';
  const falla = () => fig.classList.add('vacio');
  if (img.complete && img.naturalWidth === 0) falla();
  img.addEventListener('error', falla);
  img.addEventListener('load', () => { fig.classList.remove('vacio'); if (window.ScrollTrigger) ScrollTrigger.refresh(); });
});

/* ---------- música ---------- */
const audio = $('#audio'), btnMusica = $('#musica');
let sonando = false;
function pintaMusica(){
  btnMusica.classList.toggle('sonando', sonando); btnMusica.setAttribute('aria-pressed', sonando);
  $('#icono-play').innerHTML = sonando ? '<path d="M7 4h4v16H7zM13 4h4v16h-4z"/>' : '<path d="M7 4v16l13-8z"/>';
  $('#player-play').setAttribute('aria-label', sonando ? 'Parar la canción' : 'Poner la canción');
}
function playMusica(){ const p = audio.play(); if (p) p.then(()=>{sonando=true;pintaMusica()}).catch(()=>{sonando=false;pintaMusica()}); }
function toggleMusica(){
  if (audio.error) return aviso('Falta la canción: audio/cancion.mp3');
  if (sonando){ audio.pause(); sonando=false; pintaMusica(); } else playMusica();
}
audio.addEventListener('error', () => { sonando=false; pintaMusica(); });
btnMusica.addEventListener('click', toggleMusica);
$('#player-play').addEventListener('click', e => { e.stopPropagation(); toggleMusica(); });
const mmss = s => Math.floor(s/60) + ':' + String(Math.floor(s%60)).padStart(2,'0');
audio.addEventListener('timeupdate', () => { if (!audio.duration) return;
  $('#player-progreso').style.width = (audio.currentTime/audio.duration*100) + '%';
  $('#t-actual').textContent = mmss(audio.currentTime); $('#t-total').textContent = mmss(audio.duration); });

/* ---------- menú ---------- */
const menu = $('#menu');
$('#abrir-menu').addEventListener('click', () => { menu.classList.add('abierto'); $('#abrir-menu').setAttribute('aria-expanded','true'); setTimeout(()=>menu.querySelector('a').focus(),50); });
const cierraMenu = () => { menu.classList.remove('abierto'); $('#abrir-menu').setAttribute('aria-expanded','false'); };
$('#cerrar-menu').addEventListener('click', cierraMenu);
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', cierraMenu));

/* ---------- pétalos y lluvia de girasoles ---------- */
const lluvia = $('#lluvia');
const R = (a,b) => a + Math.random()*(b-a);
function petalos(x, y, n = 12, fuerza = 1){
  if (!mueve()) return;
  for (let i = 0; i < n; i++){
    const p = document.createElement('i'); p.className = 'petalo p' + (1 + (i % 3)); lluvia.appendChild(p);
    const ang = R(-170, -10) * Math.PI / 180, d = R(50, 160) * fuerza;
    gsap.set(p, { x, y, rotation: R(0,360), scale: R(.6,1.15), transformPerspective: 400 });
    gsap.timeline({ onComplete: () => p.remove() })
      .to(p, { x: x + Math.cos(ang)*d, y: y + Math.sin(ang)*d, rotation: '+=160', duration: R(.5,.8), ease: 'power2.out' })
      .to(p, { y: '+=' + (innerHeight*.55 + R(0,220)), x: '+=' + R(-70,70), rotation: '+=' + R(180,420), duration: R(1.8,2.8), ease: 'power1.in' })
      .to(p, { opacity: 0, duration: .5 }, '-=.5');
    gsap.to(p, { rotationX: 170, repeat: 7, yoyo: true, duration: R(.22,.42), ease: 'sine.inOut' });
  }
}
function lluviaGirasoles(n = 26){
  if (!mueve()) return;
  for (let i = 0; i < n; i++){
    const g = document.createElement('i'); g.className = 'girasol-cae'; lluvia.appendChild(g);
    const x = R(0, innerWidth), s = R(.55, 1.15);
    gsap.set(g, { x, y: -70, scale: s, rotation: R(0,360) });
    gsap.to(g, { y: innerHeight + 90, rotation: '+=' + R(160,520), duration: R(2.6,4.4), delay: R(0,1.8), ease: 'power1.in', onComplete: () => g.remove() });
    gsap.to(g, { x: x + R(-60,60), duration: R(.9,1.5), repeat: 3, yoyo: true, ease: 'sine.inOut', delay: R(0,1.8) });
  }
}

/* ---------- la nota que se levanta y se da la vuelta ---------- */
const capaNota = $('#capa-nota'), nota = $('#nota');
let origenNota = null, tlNota = null;
function abrirNota(origen, datos, frente){
  if (origenNota) return;
  origenNota = origen;
  $('#nota-sub').textContent = datos.sub || '';
  $('#nota-t').textContent = datos.titulo || '';
  $('#nota-texto').innerHTML = datos.texto || '';
  const caraFrente = $('#nota-frente'); caraFrente.innerHTML = ''; caraFrente.appendChild(frente);
  capaNota.hidden = false;
  const W = nota.offsetWidth, H = nota.offsetHeight;
  const L = (innerWidth - W) / 2, T = Math.max(14, (innerHeight - H) / 2 - 34);
  nota.style.left = L + 'px'; nota.style.top = T + 'px';
  if (mueve()){
    const r = origen.getBoundingClientRect();
    const fw = frente.getBoundingClientRect().width || W;
    const rot = parseFloat(getComputedStyle(origen).getPropertyValue('--r')) || 0;
    origen.style.visibility = 'hidden';
    tlNota = gsap.timeline()
      .fromTo('#capa-fondo', { opacity: 0 }, { opacity: 1, duration: .4 }, 0)
      .fromTo(nota, { x: r.left + r.width/2 - (L + W/2), y: r.top + r.height/2 - (T + H/2), scale: Math.max(.12, r.width / fw), rotation: rot, rotationY: 0, transformPerspective: 1200 },
                    { x: 0, y: 0, scale: 1, rotation: 0, duration: .6, ease: 'power3.out' }, 0)
      .to(nota, { rotationY: 180, duration: .8, ease: 'power2.inOut' }, .45)
      .fromTo('#nota-cerrar', { opacity: 0 }, { opacity: 1, duration: .3 }, .9);
  } else if (hayGsap){
    gsap.set(nota, { rotationY: 180, x: 0, y: 0, scale: 1, rotation: 0, transformPerspective: 1200 });
    gsap.set(['#capa-fondo', '#nota-cerrar'], { opacity: 1 });
  }
  $('#nota-cerrar').focus({ preventScroll: true });
}
function cerrarNota(){
  if (!origenNota) return;
  const o = origenNota;
  const fin = () => { capaNota.hidden = true; o.style.visibility = ''; origenNota = null; tlNota = null; };
  if (tlNota && mueve()){ tlNota.eventCallback('onReverseComplete', fin); tlNota.timeScale(1.5).reverse(); }
  else fin();
}
$('#nota-cerrar').addEventListener('click', cerrarNota);
$('#capa-fondo').addEventListener('click', cerrarNota);
nota.addEventListener('click', cerrarNota);
addEventListener('keydown', e => { if (e.key === 'Escape'){ cerrarNota(); cierraMenu(); } });

/* copia limpia de una pieza para la cara delantera de la nota */
function copiaFrente(el, ancho){
  const c = el.cloneNode(true);
  c.removeAttribute('style'); c.removeAttribute('data-nota'); c.removeAttribute('tabindex'); c.removeAttribute('role');
  c.classList.remove('pieza', 'pareja');
  c.querySelectorAll('[style]').forEach(n => { if (!n.classList.contains('slot')) n.removeAttribute('style'); });
  const img = c.querySelector('img');
  const ar = (img && img.naturalWidth) ? img.naturalWidth / img.naturalHeight : parseFloat(el.style.getPropertyValue('--ar')) || 1;
  c.style.setProperty('--ar', ar);
  const W = Math.min(innerWidth * .8, 340), H = W / .78;
  c.style.width = Math.min(ancho || W, H * ar) + 'px';
  c.style.transform = 'none';
  return c;
}

/* objetos del collage */
$$('#lienzo .pieza[data-nota]').forEach(p => {
  const datos = NOTAS[p.dataset.nota]; if (!datos) return;
  p.setAttribute('role', 'button'); p.tabIndex = 0;
  p.setAttribute('aria-label', datos.titulo + ': leer la nota');
  const abre = () => {
    if (hayGsap && +gsap.getProperty(p, 'opacity') < .6) return; // aún no ha entrado
    abrirNota(p, datos, copiaFrente(p));
  };
  p.addEventListener('click', abre);
  p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); abre(); } });
});

/* polaroids de la historia */
$$('.polaroid').forEach(b => {
  b.addEventListener('click', () => {
    const marco = b.querySelector('.polaroid-marco');
    const datos = { sub: b.querySelector('.polaroid-pie .caps').textContent, titulo: b.querySelector('.polaroid-pie .script').textContent, texto: '<p>' + $('#cap-' + b.dataset.capitulo).innerHTML + '</p>' };
    const W = Math.min(innerWidth * .8, 340) * .86;
    const c = marco.cloneNode(true); c.style.transform = 'none'; c.style.width = W + 'px';
    abrirNota(b, datos, c);
  });
});

/* ---------- cuenta atrás ---------- */
const objetivo = new Date(BODA.fecha).getTime();
const celdas = { d: $('#c-dias'), h: $('#c-horas'), m: $('#c-min'), s: $('#c-seg') };
function pon(el, v){ if (el.textContent === v) return; el.textContent = v; if (mueve()) gsap.fromTo(el, { yPercent: -70, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .45, ease: 'power2.out' }); }
function cuenta(){
  let r = Math.max(0, objetivo - Date.now()) / 1000;
  const d = Math.floor(r/86400); r -= d*86400; const h = Math.floor(r/3600); r -= h*3600; const m = Math.floor(r/60); const s = Math.floor(r - m*60);
  pon(celdas.d, String(d)); pon(celdas.h, String(h).padStart(2,'0')); pon(celdas.m, String(m).padStart(2,'0')); pon(celdas.s, String(s).padStart(2,'0'));
}
cuenta(); setInterval(cuenta, 1000);
$('#cuenta').addEventListener('pointerdown', e => { if (e.target.closest('a,button')) return; petalos(e.clientX, e.clientY, 9, .9); });

/* ---------- mapa y calendario ---------- */
const q = encodeURIComponent(BODA.lugar);
$('#btn-mapa').href = 'https://www.google.com/maps/search/?api=1&query=' + q;
$('#btn-gcal').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(BODA.titulo) + '&dates=20271030/20271031&location=' + q;
const ics = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Boda//ES','BEGIN:VEVENT','UID:boda-20271030@maria-pablo','DTSTAMP:20261219T000000Z','DTSTART;VALUE=DATE:20271030','DTEND;VALUE=DATE:20271031','SUMMARY:' + BODA.titulo,'LOCATION:' + BODA.lugar.replace(/,/g,'\\,'),'END:VEVENT','END:VCALENDAR'].join('\r\n');
$('#btn-ics').href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);

/* ---------- tarjeta para rascar ---------- */
(() => {
  const caja = $('#rasca'), cv = $('#rasca-canvas'), ctx = cv.getContext('2d', { willReadFrequently: true }), saltar = $('#saltar');
  let hecho = false, rascando = false, ultimo = null, cuentaTrazos = 0, w = 0, h = 0;
  function pinta(){
    if (hecho) return;
    const r = caja.getBoundingClientRect(); if (!r.width) return;
    const dpr = Math.min(2, devicePixelRatio || 1); w = r.width; h = r.height;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    const g = ctx.createLinearGradient(0, 0, w, h);
    [[0,'#59624b'],[.35,'#66705a'],[.65,'#5d6650'],[1,'#525a45']].forEach(([o,c]) => g.addColorStop(o, c));
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < w*h/40; i++){ ctx.fillStyle = Math.random() < .5 ? 'rgba(255,250,236,' + Math.random()*.09 + ')' : 'rgba(30,26,18,' + Math.random()*.1 + ')'; ctx.fillRect(Math.random()*w, Math.random()*h, 1.3, 1.3); }
    ctx.strokeStyle = 'rgba(239,232,218,.55)'; ctx.lineWidth = 1; ctx.strokeRect(10.5, 10.5, w - 21, h - 21); ctx.strokeRect(14.5, 14.5, w - 29, h - 29);
    ctx.fillStyle = 'rgba(244,239,228,.92)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '400 ' + Math.round(w*.11) + 'px "Great Vibes"'; ctx.fillText('Rasca aquí', w/2, h/2 - 6);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '4px';
    ctx.font = '400 11px Cinzel'; ctx.fillText('CON EL DEDO', w/2, h/2 + w*.11);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    saltar.hidden = false;
  }
  function descubre(){
    if (hecho) return; hecho = true; saltar.hidden = true;
    const r = caja.getBoundingClientRect();
    petalos(r.left + r.width/2, r.top + r.height/2, 16, 1.2);
    if (hayGsap) gsap.to(cv, { opacity: 0, duration: .7, ease: 'power1.out', onComplete: () => cv.remove() }); else cv.remove();
  }
  function punto(e){ const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  function traza(a, b){
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(30, w*.11);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x + .01, b.y); ctx.stroke();
  }
  function cuantoRascado(){
    const d = ctx.getImageData(0, 0, cv.width, cv.height).data; let vacio = 0, total = 0;
    for (let i = 3; i < d.length; i += 4*24){ total++; if (d[i] < 40) vacio++; }
    return vacio / total;
  }
  cv.addEventListener('pointerdown', e => { if (hecho) return; rascando = true; ultimo = punto(e); traza(ultimo, ultimo); cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (!rascando || hecho) return; const p = punto(e); traza(ultimo, p); ultimo = p; if (++cuentaTrazos % 12 === 0 && cuantoRascado() > .5) descubre(); });
  const suelta = () => { if (!rascando) return; rascando = false; if (!hecho && cuantoRascado() > .45) descubre(); };
  cv.addEventListener('pointerup', suelta); cv.addEventListener('pointercancel', suelta);
  saltar.addEventListener('click', descubre);
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(pinta);
  addEventListener('resize', () => { if (!hecho && Math.abs(caja.getBoundingClientRect().width - w) > 2) pinta(); });
})();

/* ---------- IBAN ---------- */
$('#iban-num').textContent = BODA.iban;
$('#copiar-iban').addEventListener('click', async () => {
  const caja = $('#iban'); caja.classList.remove('brilla'); void caja.offsetWidth; caja.classList.add('brilla');
  const b = $('#copiar-iban');
  try { await navigator.clipboard.writeText(BODA.iban.replace(/\s/g,'')); b.textContent = 'Copiado'; aviso('Número de cuenta copiado'); }
  catch { const r = document.createRange(); r.selectNodeContents($('#iban-num')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); aviso('Selecciónalo y cópialo'); }
  setTimeout(() => { b.textContent = 'Copiar número'; }, 2200);
});

/* ---------- confirmación ---------- */
const form = $('#form-rsvp');
form.addEventListener('change', e => {
  if (e.target.name !== 'asistencia') return;
  const si = e.target.value === 'si'; $('#solo-si').hidden = !si;
  if (si){ const r = e.target.parentElement.getBoundingClientRect(); petalos(r.left + r.width/2, r.top + r.height/2, 10, .8); }
  if (window.ScrollTrigger) ScrollTrigger.refresh();
});
form.addEventListener('submit', async e => {
  e.preventDefault();
  if (!form.nombre.value.trim()){ form.nombre.focus(); return aviso('Escribe tu nombre'); }
  if (!form.asistencia.value) return aviso('Dinos si vendrás');
  const datos = new URLSearchParams(new FormData(form)); datos.append('fecha_envio', new Date().toISOString());
  const btn = $('#enviar'); btn.disabled = true; btn.textContent = 'Enviando…';
  const prueba = !BODA.urlConfirmaciones;
  // Solo damos las gracias si la hoja de Google contesta «ok»: así ninguna confirmación se pierde en silencio
  if (!prueba){
    let ok = false;
    try { const r = await fetch(BODA.urlConfirmaciones, { method: 'POST', body: datos, redirect: 'follow' }); ok = r.ok && (await r.text()).trim() === 'ok'; }
    catch { ok = false; }
    if (!ok){
      btn.disabled = false; btn.textContent = 'Enviar confirmación';
      const err = $('#error-envio'); err.hidden = false;
      const texto = 'Confirmación boda Maria y Pablo%0A' + [...datos].filter(([k]) => k !== 'fecha_envio').map(([k,v]) => encodeURIComponent(k + ': ' + v)).join('%0A');
      $('#error-whatsapp').href = BODA.whatsapp ? 'https://wa.me/' + BODA.whatsapp.replace(/\D/g,'') + '?text=' + texto : '#dudas';
      return aviso('No se ha podido enviar');
    }
  }
  const vienen = form.asistencia.value === 'si';
  $('#gracias-texto').textContent = vienen ? 'Qué ilusión. Nos vemos el 30 de octubre.' : 'Os echaremos de menos. Gracias por decírnoslo.';
  $('#nota-prueba').hidden = !prueba;
  form.hidden = true; const g = $('#gracias'); g.hidden = false; g.focus({ preventScroll: true });
  if (mueve()) gsap.from(g.children, { y: 24, opacity: 0, stagger: .12, duration: .8, ease: 'power2.out' });
  if (vienen) lluviaGirasoles();
  if (window.ScrollTrigger) ScrollTrigger.refresh();
});

/* =========================================================
   EL SOBRE
   ========================================================= */
const sobre = $('#sobre');
html.classList.add('bloqueado');
let abierto = false, tlSobre = null;
let alAbrir = () => {};
function abrirSobre(){
  if (abierto) return; abierto = true;
  playMusica(); // el toque del invitado permite que suene (también en iPhone)
  const fin = () => {
    sobre.remove(); html.classList.remove('bloqueado'); btnMusica.classList.add('visible');
    window.scrollTo(0, 0); if (window.ScrollTrigger) ScrollTrigger.refresh(); alAbrir();
  };
  if (!mueve()){
    if (hayGsap) gsap.to(sobre, { autoAlpha: 0, duration: .6, onComplete: fin }); else fin();
    return;
  }
  const carta = $('#carta'), env = $('#env');
  gsap.killTweensOf(['#env', '.para', '#pista']);
  tlSobre = gsap.timeline({ onComplete: fin });
  tlSobre.to(['.para', '#pista'], { opacity: 0, y: -12, duration: .45, stagger: .05 }, 0)
    .to('.brillo', { opacity: 0, duration: .1 }, 0)
    .to('#lacre', { scale: .9, duration: .1, ease: 'power1.out' }, 0)
    .to('#lacre', { scale: 1, duration: .14, ease: 'power1.out' })
    .to('.mitad.a', { xPercent: -9, rotation: -9, duration: .22, ease: 'power2.out' })
    .to('.mitad.b', { xPercent: 9, rotation: 8, duration: .22, ease: 'power2.out' }, '<')
    .to('.mitad.a', { y: () => innerHeight * .9, x: -50, rotation: -85, duration: 1, ease: 'power2.in' })
    .to('.mitad.b', { y: () => innerHeight * .95, x: 60, rotation: 100, duration: 1.08, ease: 'power2.in' }, '<')
    .to('#seco', { y: () => innerHeight * .9, x: 40, rotation: '+=70', duration: 1.15, ease: 'power2.in' }, '<+.06')
    .to('#solapa-sombra', { opacity: 0, duration: .3 }, '<')
    .to('#solapa', { rotationX: 180, duration: 1, ease: 'power2.inOut' }, '<+.08')
    .set('#solapa', { zIndex: 1 }, '<+.5')
    .add(() => { const r = env.getBoundingClientRect(); petalos(r.left + r.width/2, r.top + r.height*.25, 22, 1.4); }, '<+.35')
    .to(carta, { yPercent: -64, duration: 1.05, ease: 'power3.out' }, '>-.3')
    .set(carta, { zIndex: 7 })
    .to(['.env-fondo', '#solapa'], { opacity: 0, duration: .3, ease: 'power1.out' }, '>-.05')
    .to(['.env-fondo', '.bolsillo', '#solapa', '.env-sombra'], { y: () => innerHeight * .7, duration: .9, ease: 'power2.in' }, '<')
    .to(['.bolsillo', '.env-sombra'], { opacity: 0, duration: .9, ease: 'power2.in' }, '<')
    .to(carta, { yPercent: 0, y: () => innerHeight/2 - (env.getBoundingClientRect().top + env.offsetHeight/2), scale: () => Math.min(1.3, innerWidth * .94 / carta.offsetWidth), boxShadow: '0 30px 60px -30px rgba(62,42,26,.6)', duration: 1.05, ease: 'power2.inOut' }, '<')
    .addLabel('leer')
    .to({}, { duration: 2.2 })
    .to(carta, { scale: () => gsap.getProperty(carta, 'scale') * 2.6, opacity: 0, duration: .9, ease: 'power2.in' })
    .to(sobre, { autoAlpha: 0, duration: .7, ease: 'power1.inOut' }, '<+.25');
}
$('#lacre').addEventListener('click', e => { e.stopPropagation(); abrirSobre(); });
$('#env').addEventListener('click', abrirSobre);
sobre.addEventListener('click', () => { if (tlSobre && tlSobre.time() > tlSobre.labels.leer + .3) tlSobre.progress(1); });

/* =========================================================
   MOVIMIENTO AL BAJAR (solo si el móvil no pide «reducir movimiento»)
   ========================================================= */
if (hayGsap){
  gsap.registerPlugin(ScrollTrigger, SplitText, MotionPathPlugin);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    html.classList.add('mov');
    const partidos = [];
    const vw = () => innerWidth, vh = () => innerHeight;

    /* el sobre llega y se posa */
    if (!abierto){
      gsap.from('#env', { y: -60, rotation: -4, opacity: 0, duration: 1.2, ease: 'power3.out', delay: .15 });
      gsap.from(['.para', '#pista'], { opacity: 0, y: 12, duration: 1, stagger: .2, ease: 'power2.out', delay: .5 });
    }

    /* barra de progreso */
    gsap.to('#progreso-pagina', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });

    /* títulos en letra de mano que se escriben solos */
    function escribe(el, dur = 1.7, limpia = true){
      el.style.setProperty('--p', '-15%');
      const m = 'linear-gradient(90deg,#000 calc(var(--p) - 14%),transparent calc(var(--p) + 6%))';
      el.style.webkitMaskImage = m; el.style.maskImage = m;
      return gsap.to(el, { '--p': '120%', duration: dur, ease: 'power1.inOut', paused: true,
        onComplete: () => { if (limpia){ el.style.webkitMaskImage = ''; el.style.maskImage = ''; } } });
    }

    /* ---------- 1. COLLAGE ---------- */
    const lienzo = $('#lienzo');
    const orden = ['mapa','cinta','paseo','postal','casa','girasoles','tostada','piano','avion','bola','girasol','pelota','pesa','cafe','escultura'];
    const piezas = $$('#lienzo .pieza[data-from]').sort((a, b) => {
      const ia = orden.indexOf(a.dataset.nota), ib = orden.indexOf(b.dataset.nota);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    const desde = {
      izq: () => ({ x: -vw() * .75, rotation: -24 }), der: () => ({ x: vw() * .75, rotation: 24 }),
      arriba: () => ({ y: -vh() * .6, rotation: -10 }), abajo: () => ({ y: vh() * .6, rotation: 12 })
    };
    const tituloCollage = escribe($('#nombres'), 1.6);
    const fechaEscrita = escribe($('#fecha-script'), 1, false);
    gsap.set('#fecha-anio', { opacity: 0, letterSpacing: '1.4em' });
    gsap.set('#collage-caps', { opacity: 0 });

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' },
      scrollTrigger: { trigger: '#inicio', start: 'top top', end: '+=520%', pin: true, scrub: .8, invalidateOnRefresh: true } });
    tl.fromTo('.pareja', { scale: 1.4, yPercent: 6 }, { scale: 1, yPercent: 0, duration: 1.4, ease: 'power2.out' }, 0)
      .to('#collage-pista', { opacity: 0, duration: .3 }, 0);
    piezas.forEach((p, i) => {
      const d = desde[p.dataset.from] || desde.abajo;
      tl.from(p, { x: () => d().x || 0, y: () => d().y || 0, rotation: () => d().rotation, scale: 1.5, opacity: 0, duration: 1 }, .45 + i * .34);
    });
    const tFecha = tl.duration() + .1;
    tl.to(fechaEscrita, { progress: 1, duration: 1.1, ease: 'none' }, tFecha)
      .to('#fecha-anio', { opacity: 1, letterSpacing: '.6em', duration: .8, ease: 'power2.out' }, tFecha + .7)
      .to('#toca', { opacity: 1, duration: .4 }, tFecha + .9)
      .to({}, { duration: 1.2 });
    /* y estalla: cada pieza sale hacia fuera y hacia el que mira */
    const tExp = tl.duration();
    const vector = p => {
      const cx = lienzo.offsetWidth / 2, cy = lienzo.offsetHeight / 2;
      const dx = p.offsetLeft + p.offsetWidth/2 - cx, dy = p.offsetTop + p.offsetHeight/2 - cy, l = Math.hypot(dx, dy) || 1;
      return { x: dx / l * vw() * .85 + dx * .6, y: dy / l * vh() * .55 + dy * .6 };
    };
    tl.to('#toca', { opacity: 0, duration: .3 }, tExp);
    piezas.forEach(p => {
      tl.to(p, { x: () => vector(p).x, y: () => vector(p).y, scale: R(2, 2.8), rotation: '+=' + R(-30, 30), opacity: 0, duration: 1.8, ease: 'power2.in' }, tExp + R(0, .35));
    });
    tl.to(['.collage-titulo', '#fecha-final'], { y: -50, opacity: 0, duration: .9, ease: 'power2.in' }, tExp)
      .to('.pareja', { scale: 3.4, duration: 2.3, ease: 'power2.in' }, tExp + .2)
      .to('.pareja', { opacity: 0, duration: .6, ease: 'none' }, tExp + 1.9)
      .to('#velo', { scale: 1, duration: 1.3, ease: 'power2.in' }, tExp + 1.3);

    alAbrir = () => {
      gsap.to('#collage-caps', { opacity: 1, duration: 1, ease: 'power2.out' });
      tituloCollage.play(0);
    };
    if (abierto && !$('#sobre')) alAbrir();

    /* la barra cambia de color sobre las secciones oscuras */
    // (las secciones de la pila son sticky: se miden con las marcas que hay entre ellas, que no se mueven)
    const oscuro = v => html.classList.toggle('oscuro', v);
    $$('.oscura').forEach(sec => {
      const antes = sec.previousElementSibling, despues = sec.nextElementSibling;
      ScrollTrigger.create({
        trigger: antes && antes.classList.contains('marca') ? antes : sec, start: 'top 40px',
        endTrigger: despues && despues.classList.contains('marca') ? despues : sec, end: despues && despues.classList.contains('marca') ? 'top 40px' : 'bottom 40px',
        refreshPriority: -1, onToggle: self => oscuro(self.isActive) });
    });
    tl.eventCallback('onUpdate', () => { if (tl.scrollTrigger && tl.scrollTrigger.isActive) oscuro(tl.time() > tExp + 2.45); });

    /* ---------- 2. CUENTA ATRÁS: tapada por la historia ---------- */
    const pilas = [];
    $$('.pila').forEach(pila => {
      $$('#' + pila.id + ' > .capa').forEach(capa => {
        const marca = capa.nextElementSibling;
        if (!marca || !marca.classList.contains('marca')) return;
        pilas.push(capa);
        gsap.timeline({ scrollTrigger: { trigger: marca, start: 'top bottom', end: 'top top', scrub: true, refreshPriority: -1 } })
          .to(capa.querySelector('.capa-dentro'), { scale: .9, yPercent: 2, ease: 'none' }, 0)
          .to(capa.querySelector('.capa-sombra'), { opacity: .2, ease: 'none' }, 0);
      });
    });
    const fijaPilas = () => pilas.forEach(c => { c.style.position = 'sticky'; c.style.top = Math.min(0, innerHeight - c.offsetHeight) + 'px'; });
    fijaPilas();
    ScrollTrigger.addEventListener('refreshInit', fijaPilas);
    ScrollTrigger.create({ trigger: '#cuenta', start: 'top 60%', once: true, onEnter: () => {
      for (let i = 0; i < 5; i++) setTimeout(() => petalos(R(.15, .85) * innerWidth, innerHeight * R(.15, .35), 5, .7), i * 260);
    } });

    /* ---------- 3. HISTORIA: polaroids repartidas como cartas ---------- */
    const mesa = $('#mesa');
    const pols = $$('#mesa .polaroid');
    const giros = [-16, 12, -9, 14];
    const tlH = gsap.timeline({ scrollTrigger: { trigger: '#historia', start: 'top top', end: '+=230%', pin: true, scrub: .7, invalidateOnRefresh: true } });
    const reparte = (p, i) => ({ x: () => mesa.offsetWidth/2 - (p.offsetLeft + p.offsetWidth/2), y: () => vh() * .85 - p.offsetTop, rotation: giros[i], scale: 1.12 });
    pols.slice(0, 2).forEach((p, i) => gsap.from(p, { ...reparte(p, i), ease: 'power2.out',
      scrollTrigger: { trigger: '#historia', start: 'top ' + (85 - i * 25) + '%', end: 'top top', scrub: .7, invalidateOnRefresh: true } }));
    pols.slice(2).forEach((p, i) => tlH.from(p, { ...reparte(p, i + 2), duration: 1, ease: 'power3.out' }, i * .7));
    gsap.set('#hilo-path', { attr: { pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 } });
    const tHilo = (pols.length - 2) * .7 + .4;
    tlH.to('#hilo-path', { attr: { 'stroke-dashoffset': 0 }, duration: 1.6, ease: 'none' }, tHilo)
      .fromTo('#avion', { opacity: 0 }, { opacity: 1, duration: .2 }, tHilo)
      .to('#avion', { motionPath: { path: '#hilo-path', align: '#hilo-path', alignOrigin: [.5, .5], autoRotate: true }, duration: 1.6, ease: 'none' }, tHilo)
      .to('#avion', { opacity: 0, duration: .2 }, tHilo + 1.5)
      .to('#mesa-pista', { opacity: 1, duration: .4 }, tHilo + .6)
      .to({}, { duration: .5 });

    /* ---------- 4. EL DÍA: carrusel horizontal y girasol que rueda ---------- */
    const carril = $('#carril'), momentos = $$('#carril .momento'), rueda = $('#rueda');
    const recorrido = () => { const a = momentos[0], b = momentos[momentos.length - 1]; return (b.offsetLeft + b.offsetWidth/2) - (a.offsetLeft + a.offsetWidth/2); };
    const pista = () => rueda.parentElement.offsetWidth - rueda.offsetWidth - 2 * rueda.offsetLeft;
    const movCarril = gsap.to(carril, { x: () => -recorrido(), ease: 'none',
      scrollTrigger: { trigger: '#dia', start: 'top top', end: () => '+=' + recorrido() * 1.25, pin: true, scrub: .6, invalidateOnRefresh: true,
        onUpdate: self => { const d = self.progress * pista(); gsap.set(rueda, { x: d, rotation: d / (Math.PI * rueda.offsetWidth) * 360 }); } } });
    momentos.forEach(m => {
      gsap.fromTo(m, { scale: .86, rotation: 4, opacity: .55 }, { scale: 1, rotation: 0, opacity: 1, ease: 'none',
        scrollTrigger: { trigger: m, containerAnimation: movCarril, start: 'left right', end: 'center center', scrub: true } });
    });

    /* ---------- 5. DÓNDE: la foto pasa de tarjeta a pantalla completa ---------- */
    gsap.timeline({ scrollTrigger: { trigger: '#lugar-foto', start: 'top top', end: '+=140%', pin: true, scrub: .6 } })
      .fromTo('#lugar-marco', { scale: .6, rotation: -5 }, { scale: 1, rotation: 0, duration: 1, ease: 'power2.inOut' }, 0)
      .fromTo('.lugar-borde', { opacity: 1 }, { opacity: 0, duration: .5 }, .45)
      .fromTo('#lugar-marco img', { scale: 1.3 }, { scale: 1, duration: 1.3, ease: 'none' }, 0)
      .fromTo('#lugar-pie', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .4 }, .9)
      .to({}, { duration: .3 });

    /* ---------- la invitación se ilumina palabra a palabra (MotionSites: scroll-linked word reveal) ---------- */
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
      const lectura = $('#lectura'); if (!lectura) return;
      const sp = new SplitText(lectura, { type: 'words', wordsClass: 'pal' }); partidos.push(sp);
      const N = sp.words.length;
      ScrollTrigger.create({ trigger: lectura, start: 'top 80%', end: 'bottom 35%', scrub: true,
        onUpdate: self => sp.words.forEach((w, i) => {
          const a = i / N - .1, b = i / N + .05, t = Math.min(1, Math.max(0, (self.progress - a) / (b - a)));
          w.style.opacity = (.15 + .85 * t).toFixed(3);
        }) });
      ScrollTrigger.refresh();
    });

    /* ---------- cinta de texto: misma velocidad en cualquier pantalla ---------- */
    const cinta = $('.cinta-pista');
    if (cinta && !cinta.dataset.lista){
      const g = cinta.querySelector('.cinta-grupo');
      while (g.scrollWidth < innerWidth * 1.2) [...g.children].slice(0, 6).forEach(n => g.append(n.cloneNode(true)));
      const copia = g.cloneNode(true); copia.setAttribute('aria-hidden', 'true'); cinta.append(copia);
      cinta.style.setProperty('--dur', (g.scrollWidth / 45).toFixed(1) + 's'); cinta.dataset.lista = '1';
    }

    /* ---------- adornos que flotan ---------- */
    $$('.fantasma').forEach(el => gsap.fromTo(el, { xPercent: 0 }, { xPercent: -22, ease: 'none', scrollTrigger: { trigger: el.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true } }));
    $$('[data-paralaje]:not(.fantasma)').forEach(el => gsap.fromTo(el, { y: 90, rotation: -5 }, { y: -90, rotation: 5, ease: 'none',
      scrollTrigger: { trigger: el.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true } }));

    /* ---------- entradas: títulos, palabras, bloques ---------- */
    $$('[data-escribe]').forEach(el => {
      if (el.id === 'nombres') return;
      const t = escribe(el);
      ScrollTrigger.create({ trigger: el, start: 'top 86%', once: true, onEnter: () => t.play(0) });
    });
    $$('[data-palabras]').forEach(el => {
      gsap.set(el, { opacity: 0 });
      (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
        const sp = new SplitText(el, { type: 'words', wordsClass: 'palabra' }); partidos.push(sp);
        gsap.set(el, { opacity: 1 });
        gsap.from(sp.words, { opacity: 0, filter: 'blur(8px)', y: 10, duration: .9, stagger: .045, ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 86%', once: true } });
      });
    });
    gsap.set('[data-sube]', { y: 26, opacity: 0 });
    ScrollTrigger.batch('[data-sube]', { start: 'top 90%', once: true,
      onEnter: els => gsap.to(els, { y: 0, opacity: 1, duration: .9, stagger: .08, ease: 'power2.out', overwrite: true }) });

    // las que dependen de secciones fijadas más arriba se miden las últimas
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    return () => {
      html.classList.remove('mov');
      partidos.forEach(sp => sp.revert());
      ScrollTrigger.removeEventListener('refreshInit', fijaPilas);
      pilas.forEach(c => { c.style.position = ''; c.style.top = ''; });
      $$('[data-escribe]').forEach(el => { el.style.webkitMaskImage = ''; el.style.maskImage = ''; });
    };
  });

  addEventListener('load', () => ScrollTrigger.refresh());
} else {
  // sin GSAP: el sobre se abre con un toque y no bloquea nada
  alAbrir = () => {};
}
