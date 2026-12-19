# Web de la boda de Maria y Pablo: qué tenéis que poner

La web es **un solo archivo, `index.html`**, que funciona sin internet: lleva dentro las letras, las animaciones
y los adornos. Solo lee de fuera vuestras fotos (`img/`) y la canción (`audio/`).

Donde falta un dato, la web lo marca con un subrayado dorado («--:--», «Nombre del lugar»…). Donde falta una
imagen, se ve un hueco con el nombre del archivo que tenéis que poner.

## Cómo se cambia

Los textos y el diseño están en `src/` (más fácil de leer). Después de cambiar algo, se rehace `index.html` con:

```
python build.py
```

(desde esta carpeta; necesita Python con Pillow, `pip install pillow`). Si solo cambiáis fotos o la canción, no
hace falta: basta con guardar el archivo con su nombre en `img/` o `audio/`.

- **Datos** (fecha y hora, lugar, IBAN, confirmaciones, WhatsApp): arriba del todo de `src/app.js`, objeto `BODA`.
- **Las notas de cada objeto del collage** (lo que sale al tocarlo): `src/app.js`, objeto `NOTAS`.
- **El resto de textos** (horario, autobús, qué ponerse, dudas, historia): `src/index.html`, buscad `pendiente`.

## El enlace personal de cada invitado

El sobre dice «Para» y el nombre que va en el enlace:

```
https://vuestra-web/?para=Lucía y Jorge
```

(WhatsApp lo convierte solo en `?para=Luc%C3%ADa%20y%20Jorge`). Sin `?para=`, pone «nuestra familia y amigos».

## 1. Imágenes (carpeta `img/`)

**Collage (PNG recortados, sin fondo).** Las posiciones están medidas sobre vuestro save the date, así que si
exportáis cada objeto recortado, cae en su sitio. Entran en este orden al bajar:

| Archivo | Qué es |
|---|---|
| `pareja.png` | Vosotros dos, sin fondo (está desde el principio) |
| `mapa.png` | El mapa de Barcelona con su título |
| `cinta.png` | La cinta dorada vertical |
| `paseo.png` | La farola y el paseo junto al mar |
| `postal.png` | La postal de Sri Lanka |
| `casa.png` | La casa con los cipreses y la guirnalda de luces |
| `girasoles-1.png` | El ramo de girasoles de la izquierda |
| `tostada.png` | La tostada con aguacate y huevo |
| `piano.png` | El piano |
| `avion.png` | El avión (también cruza la sección «Nuestra historia») |
| `bola-mundo.png` | La bola del mundo |
| `girasoles-2.png` | El girasol grande de la derecha |
| `pelota.png`, `pesa.png` | La pelota y la pesa |
| `cafe.png` | El saco de café |
| `escultura.png` | La escultura blanca |

El reproductor de «Friday I'm in Love» ya está hecho en la web (y su botón pone la canción). Al final se escribe
«30 de octubre / 2027». Si alguna pieza queda descolocada, se mueve con `--x`, `--y` (posición) y `--w` (ancho)
en su línea de `src/index.html`.

**Fotos (JPG, de menos de 400 KB):** `historia-1.jpg` … `historia-4.jpg` (vertical, 4:5), `lugar.jpg` (vertical,
3:4: crece hasta ocupar la pantalla) y `compartir.jpg` (1200 × 630, la que sale al mandar el enlace por WhatsApp).

## 2. La canción

Guardad el mp3 como `audio/cancion.mp3`. Empieza a sonar cuando el invitado toca el lacre (los móviles no dejan
que suene antes) y se para con el botón redondo de abajo a la derecha o con el del reproductor del collage.
Ojo: poner una canción comercial en una web pública es, en rigor, comunicarla sin licencia. Para una web privada
de boda es habitual, pero si preferís no arriesgar, usad una versión instrumental con licencia libre.

## 3. Confirmaciones de asistencia en un Google Sheets (gratis)

1. Cread una hoja de cálculo nueva en Google Sheets.
2. Extensiones → Apps Script, borrad lo que haya y pegad:

```js
function doPost(e) {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  const hoja = libro.getSheetByName('Respuestas') || libro.insertSheet('Respuestas');
  const cols = ['fecha_envio','nombre','asistencia','acompanantes','alergias','autobus','cancion','mensaje'];
  if (hoja.getLastRow() === 0) hoja.appendRow(cols);
  hoja.appendRow(cols.map(c => e.parameter[c] || ''));
  return ContentService.createTextOutput('ok');
}
```

3. Implementar → Nueva implementación → tipo «Aplicación web». Ejecutar como: vosotros. Quién tiene acceso:
   cualquier usuario. Copiad la URL que termina en `/exec`.
4. Pegadla en `urlConfirmaciones` (en `src/app.js`) y haced `python build.py`.
5. **Antes de mandar el enlace a nadie**, confirmad vosotros con un nombre de prueba desde el móvil y comprobad
   que aparece la fila en la hoja. Repetidlo cada vez que cambiéis el formulario o el script.
6. Poned también un número en `whatsapp` (con prefijo, p. ej. `34600000000`).

La web solo da las gracias si la hoja contesta «ok». Si falla, el invitado ve un aviso y un enlace para mandaros
la respuesta por WhatsApp, así que ninguna confirmación se pierde en silencio. Con `urlConfirmaciones` vacío, el
formulario funciona en modo prueba y lo dice.

## 4. Publicarla

Gratis y con HTTPS: GitHub Pages, Cloudflare Pages o Netlify (arrastrar la carpeta `boda` entera, con `img/` y
`audio/`). Con dominio propio (por ejemplo `mariaypablo.com`, unos 10–15 € al año). Si el repositorio es público,
el número de cuenta queda a la vista de cualquiera: valoradlo.

## 5. Probarla en el ordenador

Abrir `index.html` con doble clic funciona. Para que carguen igual las fotos y la canción, mejor desde un servidor
local: en esta carpeta, `python -m http.server 8000` y abrir `http://localhost:8000`. En el móvil se ve mejor que
en el ordenador: está pensada para el móvil.

Si el móvil tiene activado «Reducir movimiento», la web se ve entera pero sin los viajes (es a propósito).
