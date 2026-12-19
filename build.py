"""Genera boda/index.html, un solo archivo que funciona sin internet.

Uso (desde cualquier carpeta):  python boda/build.py

Junta src/index.html + src/estilos.css + src/app.js y mete dentro:
- las tres letras (woff2 en base64, solo el juego latin, que ya incluye á é í ó ú ñ ü),
- GSAP y sus plugins (lib/*.js),
- las imágenes de adorno de decor/ (reducidas y en webp).
Las fotos vuestras (img/) y la canción (audio/) NO se meten: se leen de sus carpetas.
"""
import base64
import hashlib
import io
import re
from pathlib import Path

from PIL import Image

AQUI = Path(__file__).resolve().parent
SRC = AQUI / "src"

# ---------- letras ----------
LETRAS = [
    # familia, estilo, peso (o rango), archivo
    ("Great Vibes", "normal", "400", "GreatVibes-400-latin.woff2"),
    ("Cinzel", "normal", "400 600", "Cinzel-400-latin.woff2"),
    ("Cormorant Garamond", "normal", "400 600", "CormorantGaramond-400-latin.woff2"),
    ("Cormorant Garamond", "italic", "400", "CormorantGaramond-400i-latin.woff2"),
]


def css_letras() -> str:
    partes = []
    for familia, estilo, peso, archivo in LETRAS:
        datos = base64.b64encode((AQUI / "fonts" / archivo).read_bytes()).decode()
        partes.append(
            "@font-face{font-family:'%s';font-style:%s;font-weight:%s;font-display:block;"
            "src:url(data:font/woff2;base64,%s) format('woff2')}" % (familia, estilo, peso, datos)
        )
    return "\n".join(partes)


# ---------- imágenes de adorno ----------
# nombre en el CSS -> (archivo en decor/, ancho máximo, calidad)
DECOR = {
    "forro": ("forro-besler.jpg", 600, 66),
    "lino": ("lino.jpg", 1040, 70),
    "papel": ("papel.jpg", 900, 70),
    "lacre": ("lacre.png", 360, 84),
    "seco": ("girasol-seco.png", 400, 80),
    "cabeza": ("girasol-cabeza.png", 150, 80),
    "grabado": ("grabado.png", 440, 72),
    "grabado-flor": ("grabado-flor.png", 260, 76),
    "grabado-claro": ("grabado-claro.png", 380, 70),
    "petalo": ("petalo.png", 70, 82),
    "petalo-2": ("petalo-2.png", 70, 82),
    "petalo-3": ("petalo-3.png", 70, 82),
}


def data_uri_decor(nombre: str) -> str:
    archivo, ancho, calidad = DECOR[nombre]
    ruta = AQUI / "decor" / archivo
    if not ruta.exists():
        return ""
    im = Image.open(ruta)
    im = im.convert("RGBA") if im.mode in ("RGBA", "LA", "P") else im.convert("RGB")
    if im.width > ancho:
        im = im.resize((ancho, round(im.height * ancho / im.width)), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, "WEBP", quality=calidad, method=4)
    return "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode()


def css_decor() -> str:
    lineas = []
    for nombre in DECOR:
        uri = data_uri_decor(nombre)
        lineas.append("--img-%s:%s;" % (nombre, 'url("%s")' % uri if uri else "none"))
    return ":root{" + "".join(lineas) + "}"


# ---------- librerías ----------
LIBS = ["gsap.min.js", "ScrollTrigger.min.js", "SplitText.min.js", "MotionPathPlugin.min.js"]


def scripts_libs() -> str:
    trozos = []
    for nombre in LIBS:
        js = (AQUI / "lib" / nombre).read_text(encoding="utf-8")
        js = js.replace("</script", "<\\/script")
        trozos.append("<script>/* %s */\n%s\n</script>" % (nombre, js))
    return "\n".join(trozos)


def main() -> None:
    html = (SRC / "index.html").read_text(encoding="utf-8")
    css = (SRC / "estilos.css").read_text(encoding="utf-8")
    js = (SRC / "app.js").read_text(encoding="utf-8")
    for texto, nombre in ((html, "index.html"), (css, "estilos.css"), (js, "app.js")):
        if "\u2014" in texto:
            raise SystemExit("Hay una raya larga en src/%s: quítala." % nombre)
        if re.search(r"font-family:[^;]*cursive", texto):
            raise SystemExit("No uses cursive como letra de reserva (en Windows es Comic Sans).")
    estilo = css_letras() + "\n" + css_decor() + "\n" + css
    html = html.replace("/*ESTILOS*/", estilo)
    html = html.replace("<!--LIBS-->", scripts_libs())
    html = html.replace("/*APP*/", js.replace("</script", "<\\/script"))
    salida = AQUI / "index.html"
    salida.write_text(html, encoding="utf-8")
    print("index.html: %d KB (md5 %s)" % (len(html.encode()) // 1024, hashlib.md5(html.encode()).hexdigest()[:8]))
    faltan = [d[0] for n, d in DECOR.items() if not (AQUI / "decor" / d[0]).exists()]
    if faltan:
        print("Aviso: faltan en decor/:", ", ".join(faltan))


if __name__ == "__main__":
    main()
