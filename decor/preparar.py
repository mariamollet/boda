"""Prepara las imágenes de adorno a partir de los originales de decor/originales/.

Uso: python boda/decor/preparar.py   (después, python boda/build.py)

- Grabado de Besler (1640): se quita el papel y se pasa la tinta a dorado.
  grabado.png = la lámina entera; grabado-flor.png = solo la flor (redonda),
  que se usa también para el girasol que rueda y la lluvia de girasoles.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

AQUI = Path(__file__).resolve().parent
ORIG = AQUI / "originales"


def a_dorado(im: Image.Image, oro=(70, 52, 36), fondo=None, tinta=None) -> Image.Image:
    """Quita el papel de un grabado y deja la tinta (marrón oscuro, o el color que se pida) sobre transparente."""
    import cv2
    g = np.asarray(im.convert("L"), dtype=np.float32)
    # el papel cambia de tono de una zona a otra: se estima el papel en cada sitio
    # (cierre morfológico grande, que borra las líneas de tinta) y se resta
    k = max(15, int(min(g.shape) * 0.03)) | 1
    papel = cv2.morphologyEx(g, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)))
    papel = cv2.GaussianBlur(papel, (0, 0), k / 2)
    tinta = tinta if tinta is not None else np.percentile(g, 2)
    a = np.clip((papel - g - 10) / np.maximum(20.0, papel - tinta), 0, 1) ** 0.8
    a[a < 0.07] = 0
    # bordes de la lámina fundidos, para que no se vea el recorte
    h0, w0 = a.shape
    yy = np.minimum(np.arange(h0), np.arange(h0)[::-1])[:, None] / (0.06 * h0)
    xx = np.minimum(np.arange(w0), np.arange(w0)[::-1])[None, :] / (0.06 * w0)
    a = a * np.clip(np.minimum(yy, xx), 0, 1)
    h, w = g.shape
    rgb = np.zeros((h, w, 4), dtype=np.uint8)
    # un poco de variación: lo más denso, algo más oscuro (como tinta dorada real)
    k = 1 - 0.22 * a
    rgb[..., 0] = np.clip(oro[0] * k, 0, 255)
    rgb[..., 1] = np.clip(oro[1] * k, 0, 255)
    rgb[..., 2] = np.clip(oro[2] * k, 0, 255)
    rgb[..., 3] = (a * 255).astype(np.uint8)
    return Image.fromarray(rgb, "RGBA")


def main() -> None:
    besler = Image.open(ORIG / "besler-1640-flos-solis-maior.jpg").convert("RGB")
    s = besler.width / 700  # medidas tomadas sobre una miniatura de 700 px
    lamina = besler.crop((int(40 * s), int(28 * s), int(692 * s), int(760 * s)))
    a_dorado(lamina).save(AQUI / "grabado.png")
    a_dorado(lamina, oro=(239, 232, 218)).save(AQUI / "grabado-claro.png")
    # la flor sola, recortada en círculo con borde suave
    cx, cy, r = 372 * s, 336 * s, 318 * s
    flor = besler.crop((int(cx - r), int(cy - r), int(cx + r), int(cy + r)))
    flor_d = a_dorado(flor)
    m = Image.new("L", flor_d.size, 0)
    from PIL import ImageDraw
    ImageDraw.Draw(m).ellipse((0, 0, flor_d.width - 1, flor_d.height - 1), fill=255)
    m = m.filter(ImageFilter.GaussianBlur(flor_d.width * 0.01))
    al = np.asarray(flor_d.getchannel("A"), dtype=np.float32) * (np.asarray(m, dtype=np.float32) / 255)
    flor_d.putalpha(Image.fromarray(al.astype(np.uint8)))
    flor_d.save(AQUI / "grabado-flor.png")
    flor_d.save(AQUI / "girasol-cabeza.png")
    forro()
    recorta_foto(ORIG / "girasol-seco-alex-he-unsplash.jpg", AQUI / "girasol-seco.png", umbral=38)
    petalos()
    papel()
    print("listo")


def recorta_foto(origen, destino, umbral=30, caja=None):
    """Recorta un objeto fotografiado sobre un fondo liso (aunque tenga degradado)."""
    import cv2
    im = np.asarray(Image.open(origen).convert("RGB"))
    if caja:
        im = im[caja[1]:caja[3], caja[0]:caja[2]]
    lab = cv2.cvtColor(im, cv2.COLOR_RGB2LAB).astype(np.float32)
    # fondo: se estima a partir del borde de la foto y se suaviza mucho
    peq = cv2.resize(lab, (64, 64), interpolation=cv2.INTER_AREA)
    m = np.zeros((64, 64), np.uint8); m[3:-3, 3:-3] = 255
    fondo = cv2.inpaint(peq.astype(np.uint8), m, 20, cv2.INPAINT_TELEA).astype(np.float32)
    fondo = cv2.resize(cv2.GaussianBlur(fondo, (0, 0), 6), (im.shape[1], im.shape[0]), interpolation=cv2.INTER_CUBIC)
    d = np.sqrt(((lab - fondo) ** 2 * np.array([0.6, 1.4, 1.4])).sum(2))
    a = np.clip((d - umbral * 0.45) / (umbral * 0.55), 0, 1)
    a = cv2.GaussianBlur(a, (0, 0), 0.8)
    # quedarnos con la mancha grande
    n, labs, st, _ = cv2.connectedComponentsWithStats((a > 0.3).astype(np.uint8), 8)
    keep = np.zeros(a.shape, np.uint8)
    for k in range(1, n):
        if st[k, cv2.CC_STAT_AREA] > a.size * 0.002:
            keep[labs == k] = 1
    keep = cv2.dilate(keep, np.ones((5, 5), np.uint8))
    a = a * keep
    rgba = np.dstack([im, (a * 255).astype(np.uint8)])
    ys, xs = np.where(a > 0.05)
    out = Image.fromarray(rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1], "RGBA")
    return out.save(destino) if destino else out


def petalos():
    """Los tres pétalos secos, cada uno por separado (petalo.png, petalo-2.png, petalo-3.png)."""
    import cv2
    todo = recorta_foto(ORIG / "petalos-irene-asthetik-pexels.jpg", None, umbral=34)
    a = np.asarray(todo.getchannel("A"))
    n, labs, st, _ = cv2.connectedComponentsWithStats((a > 60).astype(np.uint8), 8)
    grandes = sorted(range(1, n), key=lambda k: -st[k, cv2.CC_STAT_AREA])[:3]
    for i, k in enumerate(sorted(grandes, key=lambda k: st[k, cv2.CC_STAT_LEFT])):
        x, y, w, h = st[k, 0], st[k, 1], st[k, 2], st[k, 3]
        trozo = np.asarray(todo).copy()[y:y + h, x:x + w]
        trozo[..., 3] = trozo[..., 3] * cv2.dilate((labs[y:y + h, x:x + w] == k).astype(np.uint8), np.ones((5, 5), np.uint8))
        Image.fromarray(trozo, "RGBA").save(AQUI / ("petalo.png" if i == 0 else f"petalo-{i + 1}.png"))


def papel():
    """Papel de fibra, aclarado, para el sobre y la carta."""
    im = Image.open(ORIG / "papel-zyj850106-pixabay.jpg").convert("RGB")
    a = np.asarray(im).astype(np.float32)
    media = a.reshape(-1, 3).mean(0)
    objetivo = np.array([240, 231, 212], np.float32)
    a = (a - media) * 0.75 + objetivo
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(AQUI / "papel.jpg", quality=86)


def forro() -> None:
    """Forro del sobre: la lámina en dorado sobre papel crema tostado."""
    W, H = 900, 1226
    rng = np.random.default_rng(3)
    arr = np.zeros((H, W, 4), np.int16); arr[...] = (226, 218, 202, 255)
    arr[..., :3] = np.clip(arr[..., :3] + rng.normal(0, 6, (H, W))[..., None], 0, 255)
    base = Image.fromarray(arr.astype(np.uint8), "RGBA")
    g = Image.open(AQUI / "grabado.png"); g.thumbnail((int(W * 1.1), int(H * 1.1)))
    base.alpha_composite(g, ((W - g.width) // 2, (H - g.height) // 2))
    base.convert("RGB").save(AQUI / "forro-besler.jpg", quality=88)


if __name__ == "__main__":
    main()
