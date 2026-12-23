#!/usr/bin/env python3
"""Genera jugar-local.html: todo el JS en un solo <script> clásico, para jugar con doble clic (file://),
donde el navegador bloquea los módulos ES. Uso: python3 tools/build-local.py"""
import re,os
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
order=['storage','i18n','input','audio','particles','characters','levels','enemies','player','touch','settings','gamepad','engine','main']
code=''
for n in order:
    s=open(f'{root}/js/{n}.js',encoding='utf8').read()
    s=re.sub(r'^import .*?;\s*$','',s,flags=re.M)
    s=re.sub(r'^export (const|function|class|let) ',r'\1 ',s,flags=re.M)
    code+=f'// ---- {n}.js ----\n{s}\n'
h=open(f'{root}/index.html',encoding='utf8').read()
h=re.sub(r'<script type="module".*?</script>',lambda m:'<script>(function(){\n'+code+'\n})();</script>',h,flags=re.S)
open(f'{root}/jugar-local.html','w',encoding='utf8').write(h)
print('jugar-local.html generado')
