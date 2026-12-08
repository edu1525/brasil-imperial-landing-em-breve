#!/usr/bin/env python3
"""Carimba ?v=<hash> nos links de site.css e site.js de todas as páginas.

Rode antes de cada commit que mexer no CSS ou no JS: o navegador passa a
baixar o arquivo novo em vez de usar o que ficou em cache.
"""
import hashlib, pathlib, re

raiz = pathlib.Path(__file__).resolve().parent.parent
for asset in ("assets/css/site.css", "assets/js/site.js"):
    h = hashlib.md5((raiz / asset).read_bytes()).hexdigest()[:8]
    padrao = re.compile(re.escape(asset) + r'(\?v=[0-9a-f]+)?"')
    for pagina in raiz.glob("*.html"):
        texto = pagina.read_text()
        novo = padrao.sub(f'{asset}?v={h}"', texto)
        if novo != texto:
            pagina.write_text(novo)
    print(asset, h)
