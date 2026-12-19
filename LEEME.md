# Web de la boda de Maria y Pablo: qué tenéis que poner

Todo está en `index.html`. Donde falta un dato, la web lo marca con un subrayado amarillo
(«Hora por decidir», «Nombre del lugar»…). Donde falta una imagen, se ve un hueco con el nombre del archivo.

## 1. Imágenes (carpeta `img/`)

Basta con guardar cada archivo con este nombre exacto: la web lo coge sola.

**Collage (PNG recortados, sin fondo, los mismos del save the date):**

| Archivo | Qué es | Cuándo entra al bajar |
|---|---|---|
| `pareja.png` | Vosotros dos, sin fondo | Está desde el principio |
| `mapa.png` | Mapa de Barcelona 2022 | 1.º |
| `avioneta.png` | Avioneta con la cinta (también cruza la sección «Nuestra historia») | 2.º |
| `puerta.png` | La puerta de ladrillo con la reja | 3.º |
| `paseo.png` | Farola y paseo marítimo | 4.º |
| `girasoles-1.png` | Ramo de girasoles de la izquierda | 5.º |
| `piano.png` | Piano | 6.º |
| `bola-mundo.png` | Bola del mundo | 7.º |
| `girasoles-2.png` | Girasol grande de la derecha | 8.º |
| `tostada.png` | Tostada con aguacate y huevo | 9.º |
| `cafe.png` | Saco de café | 10.º |
| `postal.png` | Postal / sello | 11.º |

Después entra el reproductor de «Friday I'm in Love» y, al final, la fecha escrita.
Si alguna pieza queda mal colocada con vuestra imagen real, se mueve cambiando `--x`, `--y` (posición)
y `--w` (ancho) de esa línea en `index.html`.

**Fotos (JPG, mejor en vertical 4:5 y de menos de 400 KB):**
`historia-1.jpg` … `historia-4.jpg` (vuestra historia), `lugar.jpg` (el sitio, en horizontal 4:3)
y `compartir.jpg` (1200 × 630, la imagen que sale al mandar el enlace por WhatsApp).

## 2. La canción

Guardad el mp3 como `audio/cancion.mp3`. Empieza a sonar cuando el invitado toca el lacre
(los móviles no dejan que suene antes) y se para con el botón redondo de abajo a la derecha.
Ojo: poner una canción comercial en una web pública es, en rigor, comunicarla sin licencia. Para
una web privada de boda es habitual, pero si preferís no arriesgar, usad una versión instrumental
con licencia libre.

## 3. Datos (arriba del todo del `<script>`, objeto `BODA`)

- `fecha`: hora de la ceremonia (ahora 12:00, por decidir). Mueve la cuenta atrás.
- `lugar`: nombre y dirección. Sirve para el botón del mapa y el del calendario.
- `iban`: número de cuenta.
- `urlConfirmaciones`: ver punto 4.

El resto de textos (horarios, autobús, dress code, dudas, vuestra historia) se cambian
directamente en el HTML: buscad la clase `pendiente`.

## 4. Confirmaciones de asistencia en un Google Sheets (gratis)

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

3. Implementar → Nueva implementación → tipo «Aplicación web». Ejecutar como: vosotros.
   Quién tiene acceso: cualquier usuario. Copiad la URL que termina en `/exec`.
4. Pegadla en `urlConfirmaciones`.
5. **Antes de mandar el enlace a nadie**, confirmad vosotros con un nombre de prueba desde el móvil y
   comprobad que aparece la fila en la hoja. Repetidlo cada vez que cambiéis el formulario o el script.
6. Poned también un número en `whatsapp` (con prefijo, p. ej. `34600000000`).

La web solo da las gracias al invitado si la hoja contesta «ok». Si la conexión falla, el invitado ve
un aviso y un botón para mandaros la respuesta por WhatsApp, así que ninguna confirmación se pierde
en silencio. Mientras `urlConfirmaciones` esté vacío, el formulario funciona en modo prueba y lo dice.

## 5. Publicarla

Opciones gratis con HTTPS: GitHub Pages, Cloudflare Pages o Netlify (arrastrar la carpeta `boda`).
Con dominio propio (por ejemplo `mariaypablo.com`, unos 10–15 € al año). Si el repositorio es
público, el número de cuenta queda a la vista de cualquiera que lo busque: valoradlo.

## 6. Probarla en vuestro ordenador

Abrir `index.html` con doble clic funciona. Para ver la canción y las imágenes igual que en el
móvil, mejor desde un servidor local: en esta carpeta, `python -m http.server 8000` y abrir
`http://localhost:8000`.
