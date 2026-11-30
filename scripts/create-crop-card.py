"""An original calibration image, only for the isolated OBS crop proof."""
import sys
from PIL import Image, ImageDraw

card = Image.new('RGB', (640, 480), '#1b8a80')
draw = ImageDraw.Draw(card)
draw.rectangle((0, 0, 639, 59), fill='#ff0000')
draw.rectangle((0, 420, 639, 479), fill='#0000ff')
draw.ellipse((220, 140, 420, 340), outline='white', width=12)
draw.line((320, 60, 320, 420), fill='white', width=2)
draw.line((0, 240, 640, 240), fill='white', width=2)
card.save(sys.argv[1])
