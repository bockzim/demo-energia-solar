#!/usr/bin/env python3
"""Gera js/fallback.js a partir de data/content.json.
O fallback só é usado quando o site é aberto direto do arquivo (file://) ou se o JSON não carregar.
Rode depois de editar data/content.json à mão:  python3 tools/sync-fallback.py"""
import json,pathlib
r=pathlib.Path(__file__).resolve().parent.parent
d=json.loads((r/"data/content.json").read_text(encoding="utf8"))
(r/"js/fallback.js").write_text("/* Gerado por tools/sync-fallback.py. Cópia de data/content.json para uso offline. */\nwindow.__CONTENT__="+json.dumps(d,ensure_ascii=False)+";\n",encoding="utf8")
print("js/fallback.js atualizado")
