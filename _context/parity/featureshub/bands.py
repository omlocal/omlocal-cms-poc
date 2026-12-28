"""Hintergrund-Baender (Spalte x=3) eines Full-Page-PNG: Uebergaenge der Randfarbe."""
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB'); W, H = im.size
print(W, H)
prev = None; start = 0
for y in range(H):
    c = im.getpixel((int(sys.argv[2]) if len(sys.argv)>2 else 3, y)); c = tuple(v // 8 * 8 for v in c)
    if c != prev:
        if prev is not None and y - start >= 6: print(f'{start:5d}-{y:5d} h={y-start:4d} {prev}')
        prev, start = c, y
print(f'{start:5d}-{H:5d} {prev}')
