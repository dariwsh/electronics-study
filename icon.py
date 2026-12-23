from PIL import Image, ImageDraw
for s in (192, 512):
    i = Image.new('RGB', (s, s), '#0f3b2d'); d = ImageDraw.Draw(i); u = s / 100
    d.line([(8*u, 50*u), (92*u, 50*u)], fill='#e59a5f', width=int(5*u))
    d.rounded_rectangle([24*u, 35*u, 76*u, 65*u], 11*u, fill='#d9b98a')
    for x, c in ((34, '#7a4320'), (45, '#2f9447'), (56, '#d3302f')): d.rectangle([x*u, 35*u, (x+6)*u, 65*u], fill=c)
    i.save(f'docs/icons/{s}.png')
