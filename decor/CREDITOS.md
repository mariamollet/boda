# De dónde sale cada cosa de la web

## Imágenes de adorno (carpeta decor/, originales en decor/originales/)

| Archivo en la web | Original | Autor | Licencia | Página |
|---|---|---|---|---|
| `grabado.png`, `grabado-flor.png`, `girasol-cabeza.png`, `forro-besler.jpg` (pasados a dorado con `preparar.py`) | Flos Solis maior, Hortus Eystettensis, 1640 | Basilius Besler | Dominio público | https://commons.wikimedia.org/wiki/File:Hortus_Eystettensis,_1640_(BHL_45339_222)_-_Classis_Aestiva_70.jpg |
| `girasol-seco.png` (recortado) | Girasol seco sobre fondo crema | Alex He | Licencia de Unsplash (uso libre, también comercial, sin atribución obligatoria) | https://unsplash.com/photos/gufPT5aPSvM |
| `petalo.png`, `petalo-2.png`, `petalo-3.png` (recortados) | Pétalos secos sobre blanco | Irene Ästhetik | Licencia de Pexels (uso libre) | https://www.pexels.com/photo/close-up-of-dried-linear-petals-on-white-36010961/ |
| `papel.jpg` (aclarado) | Papel de fibra hecho a mano | zyj850106 | Licencia de contenido de Pixabay (uso libre) | https://pixabay.com/photos/paper-specialty-paper-handmade-paper-803865/ |
| `lacre.png` (recortado) | Lacre «M&P» con girasoles (`originales/lacre-chatgpt-miel.png`) | Generado con ChatGPT en el proyecto «casament» de Maria, 19/12/2026 | Imagen generada por vosotros; según las condiciones de OpenAI, el resultado es vuestro | |
| `grabado-claro.png` | La misma lámina de Besler, en tinta marfil (para las secciones oscuras) | Basilius Besler | Dominio público | (la de arriba) |

Sin usar (de la primera versión, se pueden borrar): `forro.jpg` (lámina antigua de girasoles, dominio público,
https://commons.wikimedia.org/wiki/File:Gc4_helianthus_annuus.jpg), `girasol.png`, `girasol-flor.png` y
`girasol-grabado.png` (rawpixel, CC0).

## Vuestras imágenes

- Las piezas del collage (`img/*.png`) y el fondo de lino (`decor/lino.jpg`, pasado a mosaico y teñido) salen de
  vuestro save the date. Recortadas con un script (fondo blanco quitado), sin retocar el dibujo.

## Letras

Great Vibes, Cinzel y Cormorant Garamond (Google Fonts), licencia SIL Open Font License. Van metidas dentro de
`index.html` (solo el juego latin) para que se vean sin internet.

## Código

- GSAP 3.13 con ScrollTrigger, SplitText y MotionPathPlugin (carpeta `lib/`), licencia «Standard No Charge» de
  GSAP: gratis, también para uso comercial, desde el 30/04/2025.
- Técnicas adaptadas de la skill MotionSites Web Builder (licencia MIT, © 2026 MotionSites,
  https://motionsites.ai): texto que se ilumina palabra a palabra al bajar (la invitación), palabra fantasma
  gigante («MMXXVII» detrás de la cuenta atrás), cinta de texto infinita, grano de película, opciones con check
  que salta, línea fina en las etiquetas y subrayado del menú. Se partió de su diseño «Orvante» (manifiesto en
  blanco y negro editorial); no se ha usado ninguna imagen ni vídeo suyo.
- El resto del código (`src/`) está escrito para esta web. Las ideas (sobre que se abre, cartas que se reparten,
  carrusel guiado por el scroll, texto que entra palabra a palabra desde el desenfoque, título que se escribe con
  una máscara) son técnicas habituales de GSAP; no se ha copiado código de los repositorios estudiados.
