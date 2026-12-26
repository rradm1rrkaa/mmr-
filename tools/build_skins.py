"""Раскладывает архивы со спрайтами по папкам игры. Сами PNG копируются байт в байт, без изменений.
python tools/build_skins.py <папка с распакованными архивами> [ещё папки]
Pillow нужен только чтобы измерить, где у кадра макушка (туда садится шапка)."""
import filecmp, json, os, shutil, sys
from PIL import Image
FR = ['idle', 'idle_2', 'run_1', 'run_2', 'run_3', 'run_4', 'jump', 'crouch']
DIV = 13   # столько пикселей исходника в одном игровом пикселе
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
found = {}
for base in sys.argv[1:]:
    for d, _, files in os.walk(base):
        if 'idle.png' not in files: continue
        up = d.replace('\\', '/').lower(); num, key = os.path.basename(d).split('_', 1)
        if 'sprites_rgb' in up: key = 'chroma%d' % (int(num) - 1)
        found[key + ('_ny' if 'newyear' in up else '')] = d
out = os.path.join(root, 'skins'); shutil.rmtree(out, ignore_errors=True); meta = {}
for k, d in sorted(found.items()):
    twin = k.replace('chroma0', 'punk')
    same = twin != k and twin in found and all(filecmp.cmp(os.path.join(d, f), os.path.join(found[twin], f), False) for f in ('idle.png', 'jump.png'))
    row = {'d': twin if same else k, 'i2': int(os.path.exists(os.path.join(d, 'idle_2.png'))), 'h': []}
    if not same: os.makedirs(os.path.join(out, k))
    for f in FR:
        p = os.path.join(d, f + '.png')
        if not os.path.exists(p): row['h'].append(row['h'][0]); continue
        if not same: shutil.copyfile(p, os.path.join(out, k, f + '.png'))
        im = Image.open(p).convert('RGBA'); a = im.getchannel('A').point(lambda v: 255 if v > 110 else 0); top = a.getbbox()[1]
        line = a.crop((0, top + 6 * DIV, im.width, top + 6 * DIV + 1)).getbbox()
        # [сдвиг середины головы от центра, высота макушки над низом кадра, ширина головы] в игровых пикселях
        row['h'].append([round(((line[0] + line[2]) / 2 - im.width / 2) / DIV, 1), round((im.height - top) / DIV, 1), round((line[2] - line[0]) / DIV, 1)])
    meta[k] = row
with open(os.path.join(root, 'js', 'skins_data.js'), 'w', encoding='utf8', newline='\n') as fh:
    fh.write('// Собрано tools/build_skins.py. h: посадка шапки для каждого кадра [сдвиг, высота макушки, ширина головы]\nconst SKIN_META = ' + json.dumps(meta, separators=(',', ':')).replace('},', '},\n') + ';\n')
print(len(meta), 'sets')
