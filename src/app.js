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
  avioneta:  { sub: '', titulo: 'La avioneta', texto: P('Qué significa la avioneta para vosotros.') },
  puerta:    { sub: '', titulo: 'La puerta', texto: P('Qué lugar es esta puerta y por qué está aquí.') },
  paseo:     { sub: '', titulo: 'El paseo', texto: P('Qué paseo es y qué recuerdo guarda.') },
  girasoles: { sub: '', titulo: 'Los girasoles', texto: P('Por qué los girasoles.') },
  piano:     { sub: '', titulo: 'El piano', texto: P('Quién toca el piano y qué toca.') },
  bola:      { sub: '', titulo: 'La bola del mundo', texto: P('Los viajes que habéis hecho o los que queréis hacer.') },
  girasol:   { sub: '', titulo: 'El girasol', texto: P('Por qué los girasoles.') },
  tostada:   { sub: '', titulo: 'La tostada', texto: P('El desayuno de los domingos, o lo que sea para vosotros.') },
  cafe:      { sub: '', titulo: 'El café', texto: P('Qué significa el café para vosotros.') },
  postal:    { sub: 'Sri Lanka', titulo: 'La postal', texto: P('Qué pasó en Sri Lanka.') },
  cinta:     { sub: '', titulo: 'La cinta', texto: P('Qué significa la cinta dorada.') },
  pelota:    { sub: '', titulo: 'La pelota', texto: P('Qué significa la pelota.') }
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
function pon(el, v){
  if (el._v === v) return; el._v = v; el.setAttribute('aria-label', v);
  if (!el._fichas || el._fichas.length !== v.length){
    el.textContent = '';
    el._fichas = [...v].map(() => { const t = document.createElement('span'); t.className = 'flap'; t.setAttribute('aria-hidden', 'true');
      t.innerHTML = '<span class="mitad-f arriba"><i></i></span><span class="mitad-f abajo"><i></i></span>'; el.appendChild(t); return t; });
  }
  [...v].forEach((ch, k) => gira(el._fichas[k], ch));
}
function gira(t, nuevo){
  const viejo = t._v; if (viejo === nuevo) return; t._v = nuevo;
  const arr = t.querySelector('.arriba:not(.hoja-f) i'), ab = t.querySelector('.abajo:not(.hoja-f) i');
  if (viejo == null || !mueve()){ arr.textContent = nuevo; ab.textContent = nuevo; return; }
  arr.textContent = nuevo;
  const h1 = document.createElement('span'); h1.className = 'mitad-f arriba hoja-f'; h1.innerHTML = '<i>' + viejo + '</i>';
  const h2 = document.createElement('span'); h2.className = 'mitad-f abajo hoja-f'; h2.innerHTML = '<i>' + nuevo + '</i>';
  t.append(h1, h2);
  gsap.set(h2, { rotationX: 90 });
  gsap.timeline({ onComplete: () => { ab.textContent = nuevo; h1.remove(); h2.remove(); } })
    .to(h1, { rotationX: -90, duration: .2, ease: 'power1.in' })
    .to(h2, { rotationX: 0, duration: .32, ease: 'bounce.out' });
}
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

/* ---------- galería: antes y ahora, y acordeón ---------- */
const comparar = $('#comparar'), rango = $('#comparar-rango');
if (rango) rango.addEventListener('input', () => comparar.style.setProperty('--pos', rango.value + '%'));
$$('.hoja').forEach(h => h.addEventListener('click', () => $$('.hoja').forEach(o => o.setAttribute('aria-expanded', String(o === h)))));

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

    /* =========================================================
       EL VIAJE EN PROFUNDIDAD
       Un solo número, «p», dice dónde está el invitado en el viaje
       (0 = collage, 1 = invitación, 2 = cuenta atrás, 3 = historia,
       4 a 7 = los momentos del día). Cada capa calcula su profundidad,
       su opacidad y su inclinación a partir de p en cada fotograma.
       ========================================================= */
    const viaje = $('#viaje'), escenario = $('#escenario'), mundo = $('#mundo');
    const PERSP = 900, ULTIMO = 7, PMAX = ULTIMO + .38;
    const D = () => Math.max(760, innerHeight * 1.1);             // distancia entre capas
    const SVX = 1.5;                                               // tramo de scroll en el que llegan las piezas del collage
    viaje.style.height = ((PMAX + SVX) * 105 + 100) + 'svh';
    const capas = [];
    const pon = (el, i, z = 0) => {
      if (!el) return null;
      const c = { el, i, z, r: parseFloat(getComputedStyle(el).getPropertyValue('--r')) || 0, extra: 0, f: 1 };
      capas.push(c);
      for (let n = el.parentElement; n && n !== mundo; n = n.parentElement){ n.style.transformStyle = 'preserve-3d'; n.style.overflow = 'visible'; }
      return c;
    };
    // collage: cada pieza a su propia distancia (las de delante pasan antes)
    const piezasCollage = [];
    $$('#lienzo .pieza').forEach(el => {
      const zi = parseFloat(el.style.getPropertyValue('--z')) || 8;
      const z = el.classList.contains('pareja') ? 70 : el.classList.contains('reproductor') ? 190 : (zi - 9) * 30;
      piezasCollage.push(pon(el, 0, z));
    });
    const cTitulo = pon($('.collage-titulo'), 0, 140), cFecha = pon($('#fecha-final'), 0, 210), cToca = pon($('#toca'), 0, 230);
    const ordenLlegada = ['mapa','avioneta','puerta','paseo','girasoles','piano','bola','girasol','tostada','cafe','postal','cinta','pelota'];
    const lienzoEl = $('#lienzo');
    const llegan = piezasCollage.filter(c => c && !c.el.classList.contains('pareja'));
    llegan.sort((x, y) => (ordenLlegada.indexOf(x.el.dataset.nota) + 1 || 99) - (ordenLlegada.indexOf(y.el.dataset.nota) + 1 || 99));
    llegan.forEach((c, k) => { c.k = k; });
    const direcciones = () => {
      const cx = lienzoEl.offsetWidth / 2, cy = lienzoEl.offsetHeight / 2;
      llegan.forEach(c => { const dx = c.el.offsetLeft + c.el.offsetWidth / 2 - cx, dy = c.el.offsetTop + c.el.offsetHeight / 2 - cy, l = Math.hypot(dx, dy) || 1; c.dx = dx / l; c.dy = dy / l; });
    };
    direcciones(); addEventListener('resize', direcciones);
    piezasCollage.push(cTitulo, cFecha);
    pon($('#invitacion .dentro'), 1, 0);
    pon($('#cuenta .fantasma'), 2, -520); pon($('#cuenta .adorno'), 2, -280); pon($('#cuenta .dentro'), 2, 0);
    pon($('#historia .titulo'), 3, 90);
    $$('#mesa .polaroid').forEach((el, k) => pon(el, 3, [-150, 70, -40, 160][k] || 0));
    pon($('#mesa-pista'), 3, 120);
    pon($('#dia .titulo'), 4, 120);
    $$('#carril .momento').forEach((el, k) => pon(el, 4 + k, 0));

    // motas: pétalos secos suspendidos en el aire a lo largo de todo el viaje
    const motas = [];
    const capaMotas = $('#motas');
    for (let k = 0; k < 30; k++){
      const el = document.createElement('i'); el.className = 'petalo p' + (1 + k % 3) + ' mota'; capaMotas.appendChild(el);
      motas.push({ el, i: R(-.3, PMAX), x: R(-.62, .62), y: R(-.55, .55), z: R(-300, 300), rot: R(0, 360), vr: R(-25, 25), ph: R(0, 6.28), w: R(.4, .9), px: 0, py: 0, vx: 0, vy: 0, s: R(.8, 1.5) });
    }

    // del scroll a p: se para un rato en cada capa para poder leerla
    const mapa = sv => {
      const i = Math.floor(sv), t = sv - i;
      const g = t < .22 ? 0 : t > .78 ? 1 : (u => u * u * (3 - 2 * u))((t - .22) / .56);
      return Math.min(PMAX, i + g);
    };
    let pv = 0, objetivo = 0, llegada = 0, objLlegada = 0, svActual = 0;
    const stViaje = ScrollTrigger.create({ trigger: viaje, start: 'top top', end: 'bottom bottom', onUpdate: self => {
      const sv = self.progress * (PMAX + SVX); svActual = sv;
      objLlegada = Math.min(1, sv / SVX);
      objetivo = sv < SVX ? 0 : mapa(sv - SVX);
    } });

    // inclinación: dedo o ratón, y giroscopio del móvil
    let incX = 0, incY = 0, objX = 0, objY = 0, giroX = 0, giroY = 0, beta0 = null, tocando = false, punteroX = -999, punteroY = -999;
    const alMover = (x, y) => { objY = (x / innerWidth - .5) * 12; objX = -(y / innerHeight - .5) * 8; punteroX = x; punteroY = y; };
    const onPM = e => { if (e.pointerType === 'mouse' || tocando) alMover(e.clientX, e.clientY); };
    const onPD = e => { tocando = true; alMover(e.clientX, e.clientY); empuja(e.clientX, e.clientY, 2.2); };
    const onPU = () => { tocando = false; objX = 0; objY = 0; punteroX = punteroY = -999; };
    const onTM = e => { const t = e.touches[0]; if (t) { alMover(t.clientX, t.clientY); empuja(t.clientX, t.clientY, 1); } };
    const onGiro = e => {
      if (e.gamma == null) return;
      if (beta0 == null) beta0 = e.beta;
      giroY = Math.max(-10, Math.min(10, e.gamma * .35));
      giroX = Math.max(-8, Math.min(8, -(e.beta - beta0) * .3));
    };
    escenario.addEventListener('pointermove', onPM);
    escenario.addEventListener('pointerdown', onPD);
    addEventListener('pointerup', onPU); addEventListener('pointercancel', onPU);
    escenario.addEventListener('touchmove', onTM, { passive: true });
    addEventListener('deviceorientation', onGiro);

    // tocar aparta los pétalos que hay cerca
    function empuja(x, y, fuerza){
      const cx = innerWidth / 2, cy = innerHeight * .46;
      motas.forEach(m => {
        const z = -(m.i - pv) * D() + m.z; if (z > PERSP - 60) return;
        const sc = PERSP / (PERSP - z), sx = cx + (m.x * innerWidth + m.px) * sc, sy = cy + (m.y * innerHeight + m.py) * sc;
        const dx = sx - x, dy = sy - y, dist = Math.hypot(dx, dy);
        if (dist < 130){ const k = (1 - dist / 130) * 14 * fuerza / sc; m.vx += dx / (dist || 1) * k; m.vy += dy / (dist || 1) * k; m.vr += (Math.random() - .5) * 120 * fuerza; }
      });
    }

    // fondo: el escenario se oscurece al llegar a la cuenta atrás
    const claro = [243, 236, 223], oscuroRGB = [62, 42, 26];
    const mezcla = w => 'rgb(' + claro.map((c, k) => Math.round(c + (oscuroRGB[k] - c) * w)).join(',') + ')';

    // títulos que se escriben y texto que se ilumina, según p
    const porEscribir = $$('#viaje [data-escribe]').filter(el => el.id !== 'nombres').map(el => ({ el, i: +(el.closest('.estacion').dataset.paso || 0), t: escribe(el), hecho: false }));
    [['inicio', 0], ['invitacion', 1], ['cuenta', 2], ['historia', 3], ['dia', 4]].forEach(([id, i]) => { const e = $('#' + id); if (e) e.dataset.paso = i; });
    porEscribir.forEach(o => { o.i = +(o.el.closest('.estacion').dataset.paso || 0); });
    let palabras = [];
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
      const lectura = $('#lectura'); if (!lectura) return;
      const sp = new SplitText(lectura, { type: 'words', wordsClass: 'pal' }); partidos.push(sp); palabras = sp.words;
    });
    let petalosCuenta = false;

    // el fotograma
    let antes = performance.now(), ultimoMarco = 0, oscuroAntes = null;
    function marco(ahora){
      const dt = Math.min(50, ahora - antes); antes = ahora;
      const r = viaje.getBoundingClientRect();
      if (r.bottom < -50 || r.top > innerHeight + 50){ rafViaje = requestAnimationFrame(marco); return; }
      pv += (objetivo - pv) * (1 - Math.exp(-dt * .0065));
      llegada += (objLlegada - llegada) * (1 - Math.exp(-dt * .0065));
      // las piezas del collage llegan una a una desde el fondo al ritmo del dedo
      const N = llegan.length;
      llegan.forEach(c => { const tq = Math.max(0, Math.min(1, (llegada * 1.12 - c.k / N * .92) / .2)); const ez = 1 - Math.pow(1 - tq, 3); c.extra = -1500 * (1 - ez); c.f = Math.min(1, tq * 1.6); });
      if (!fechaHecha && llegada > .96 && llegoCollage){ fechaHecha = true; fechaEscrita.play(0); }
      // y al seguir, el collage se abre hacia fuera (vista explosionada)
      const ex = Math.max(0, Math.min(1, pv / .85)), exE = ex * ex * (3 - 2 * ex);
      llegan.forEach(c => { c.ox = (c.dx || 0) * innerWidth * .95 * exE; c.oy = (c.dy || 0) * innerHeight * .55 * exE; });
      if (Math.abs(objetivo - pv) < .0005) pv = objetivo;
      incX += ((objX + giroX) - incX) * (1 - Math.exp(-dt * .006));
      incY += ((objY + giroY) - incY) * (1 - Math.exp(-dt * .006));
      mundo.style.transform = 'rotateX(' + incX.toFixed(2) + 'deg) rotateY(' + incY.toFixed(2) + 'deg)';
      const d = D();
      for (const c of capas){
        const z = -(c.i - pv) * d + c.z + c.extra;
        const e = -z / d;
        let o = e < -.42 ? 0 : e < 0 ? 1 + e / .42 : e < .3 ? 1 : e < 1 ? 1 - (e - .3) / .7 * .95 : e < 1.6 ? .05 * (1.6 - e) / .6 : 0;
        if (z > PERSP - 80) o = 0;
        o = Math.max(0, Math.min(1, o)) * c.f;
        const st = c.el.style;
        st.opacity = o.toFixed(3);
        st.visibility = o < .02 ? 'hidden' : 'visible';
        st.pointerEvents = o > .6 ? 'auto' : 'none';
        st.transform = 'translate3d(' + (c.ox || 0).toFixed(1) + 'px,' + (c.oy || 0).toFixed(1) + 'px,' + z.toFixed(1) + 'px)' + (c.r ? ' rotate(' + c.r + 'deg)' : '');
      }
      const t = ahora / 1000;
      for (const m of motas){
        m.vx *= .93; m.vy *= .93; m.px += m.vx; m.py += m.vy; m.px *= .995; m.py *= .995;
        const z = -(m.i - pv) * d + m.z, e = -z / d;
        let o = e < -.4 ? 0 : e < 0 ? 1 + e / .4 : e < 2.2 ? 1 - e / 2.2 * .7 : 0;
        if (z > PERSP - 60) o = 0;
        const x = m.x * innerWidth + Math.sin(t * m.w + m.ph) * 22 + m.px, y = m.y * innerHeight + Math.cos(t * m.w * .8 + m.ph) * 16 + m.py;
        m.rot += m.vr * dt / 1000; m.vr *= .995;
        m.el.style.opacity = Math.max(0, o * .85).toFixed(3);
        m.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,' + z.toFixed(1) + 'px) rotate(' + m.rot.toFixed(1) + 'deg) rotateX(' + (Math.sin(t * 1.7 + m.ph) * 60).toFixed(1) + 'deg) scale(' + m.s + ')';
      }
      const w = (u => u * u * (3 - 2 * u))(Math.max(0, Math.min(1, 1 - Math.abs(pv - 2) * 1.6)));
      escenario.style.setProperty('--oscuro', w.toFixed(3));
      const activo = r.top <= 0 && r.bottom >= innerHeight;
      const os = activo ? w > .55 : null;
      if (os !== oscuroAntes){ if (os !== null) oscuro(os); oscuroAntes = os; }
      porEscribir.forEach(o2 => { if (!o2.hecho && pv > o2.i - .35){ o2.hecho = true; o2.t.play(0); } });
      if (palabras.length){
        const tt = Math.max(0, Math.min(1, (pv - .45) / .5)), N = palabras.length;
        palabras.forEach((wd, k) => { const a2 = k / N - .1, b2 = k / N + .05; wd.style.opacity = (.15 + .85 * Math.max(0, Math.min(1, (tt - a2) / (b2 - a2)))).toFixed(3); });
      }
      if (!petalosCuenta && pv > 1.75){ petalosCuenta = true; for (let k = 0; k < 5; k++) setTimeout(() => petalos(R(.15, .85) * innerWidth, innerHeight * R(.12, .3), 5, .7), k * 240); }
      $('#viaje-pista').style.opacity = Math.max(0, 1 - svActual / .2) * (abierto && llegoCollage ? 1 : 0);
      if (cToca) cToca.f = pv < .4 && llegada > .97 ? 1 : 0;
      rafViaje = requestAnimationFrame(marco);
    }
    let rafViaje = requestAnimationFrame(marco);

    // al abrir el sobre, el collage llega desde el fondo pieza a pieza y se escribe la fecha
    const tituloCollage = escribe($('#nombres'), 1.6);
    const fechaEscrita = escribe($('#fecha-script'), 1.1, false);
    let llegoCollage = false, fechaHecha = false;
    const cPareja = piezasCollage.find(c => c && c.el.classList.contains('pareja'));
    const primeras = [cTitulo, cPareja, cFecha].filter(Boolean);
    primeras.forEach(c => { c.f = 0; c.extra = -1500; });
    if (cToca) cToca.f = 0;
    alAbrir = () => {
      gsap.to(primeras, { extra: 0, f: 1, duration: 1.6, stagger: .18, ease: 'power3.out', onComplete: () => { llegoCollage = true; } });
      gsap.delayedCall(.25, () => tituloCollage.play(0));
    };
    if (abierto && !$('#sobre')) alAbrir();

    /* la barra cambia de color sobre las secciones oscuras (fuera del viaje) */
    const oscuro = v => html.classList.toggle('oscuro', v);
    $$('.oscura').filter(sec => !sec.closest('.viaje')).forEach(sec => {
      const antes2 = sec.previousElementSibling, despues = sec.nextElementSibling;
      ScrollTrigger.create({
        trigger: antes2 && antes2.classList.contains('marca') ? antes2 : sec, start: 'top 40px',
        endTrigger: despues && despues.classList.contains('marca') ? despues : sec, end: despues && despues.classList.contains('marca') ? 'top 40px' : 'bottom 40px',
        refreshPriority: -1, onToggle: self => oscuro(self.isActive) });
    });

    /* barrido curvo al entrar en «Qué ponerse» */
    const curva = $('.curva');
    if (curva) gsap.fromTo(curva, { scaleY: 1 }, { scaleY: 0, ease: 'none',
      scrollTrigger: { trigger: $('#vestir').previousElementSibling, start: 'top bottom', end: 'top 25%', scrub: true, refreshPriority: -1 } });
    /* el antes y ahora se mueve solo una vez para que se vea que se puede arrastrar */
    if (comparar) ScrollTrigger.create({ trigger: comparar, start: 'top 70%', once: true, onEnter: () => {
      const o = { v: 50 };
      gsap.timeline().to(o, { v: 24, duration: .9, ease: 'power2.inOut' }).to(o, { v: 76, duration: 1.1, ease: 'power2.inOut' }).to(o, { v: 50, duration: .8, ease: 'power2.inOut' })
        .eventCallback('onUpdate', () => { comparar.style.setProperty('--pos', o.v.toFixed(1) + '%'); rango.value = Math.round(o.v); });
    } });

    /* secciones que tapan a la anterior (pila de abajo) */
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

    /* ---------- 5. DÓNDE: la foto pasa de tarjeta a pantalla completa ---------- */
    gsap.timeline({ scrollTrigger: { trigger: '#lugar-foto', start: 'top top', end: '+=140%', pin: true, scrub: .6 } })
      .fromTo('#lugar-marco', { scale: .6, rotation: -5 }, { scale: 1, rotation: 0, duration: 1, ease: 'power2.inOut' }, 0)
      .fromTo('.lugar-borde', { opacity: 1 }, { opacity: 0, duration: .5 }, .45)
      .fromTo('#lugar-marco img', { scale: 1.3 }, { scale: 1, duration: 1.3, ease: 'none' }, 0)
      .fromTo('#lugar-pie', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .4 }, .9)
      .to({}, { duration: .3 });

    /* ---------- cinta de texto: misma velocidad en cualquier pantalla ---------- */
    const cinta = $('.cinta-pista');
    if (cinta && !cinta.dataset.lista){
      const g = cinta.querySelector('.cinta-grupo');
      while (g.scrollWidth < innerWidth * 1.2) [...g.children].slice(0, 6).forEach(n => g.append(n.cloneNode(true)));
      const copia = g.cloneNode(true); copia.setAttribute('aria-hidden', 'true'); cinta.append(copia);
      cinta.style.setProperty('--dur', (g.scrollWidth / 45).toFixed(1) + 's'); cinta.dataset.lista = '1';
    }

    /* ---------- adornos que flotan ---------- */
    $$('[data-paralaje]').filter(el => !el.closest('.viaje')).forEach(el => gsap.fromTo(el, { y: 90, rotation: -5 }, { y: -90, rotation: 5, ease: 'none',
      scrollTrigger: { trigger: el.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true } }));

    /* ---------- entradas: títulos, palabras, bloques ---------- */
    $$('[data-escribe]').filter(el => !el.closest('.viaje')).forEach(el => {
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
    const subenFuera = $$('[data-sube]').filter(el => !el.closest('.viaje'));
    gsap.set(subenFuera, { y: 26, opacity: 0 });
    ScrollTrigger.batch(subenFuera, { start: 'top 90%', once: true,
      onEnter: els => gsap.to(els, { y: 0, opacity: 1, duration: .9, stagger: .08, ease: 'power2.out', overwrite: true }) });

    // las que dependen de secciones fijadas más arriba se miden las últimas
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    return () => {
      cancelAnimationFrame(rafViaje);
      escenario.removeEventListener('pointermove', onPM); escenario.removeEventListener('pointerdown', onPD); escenario.removeEventListener('touchmove', onTM);
      removeEventListener('pointerup', onPU); removeEventListener('pointercancel', onPU); removeEventListener('deviceorientation', onGiro);
      viaje.style.height = ''; mundo.style.transform = ''; escenario.style.backgroundColor = '';
      capas.forEach(c => { const st = c.el.style; st.transform = st.opacity = st.visibility = st.pointerEvents = ''; });
      motas.forEach(m => m.el.remove());
      $$('#viaje [style*="preserve-3d"]').forEach(n => { n.style.transformStyle = ''; n.style.overflow = ''; });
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
