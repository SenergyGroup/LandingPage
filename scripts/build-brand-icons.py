r"""Export favicon sizes from the transparent circular SG master.

Run from LandingPage with the parent workspace's Pillow-enabled Python:
    ..\.venv\Scripts\python.exe scripts\build-brand-icons.py
"""
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "public/brand/sg-circle-master.png"
OUTPUT = ROOT / "public/brand"


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    with Image.open(SOURCE) as image:
        logo = ImageOps.exif_transpose(image).convert("RGBA")
        if logo.width != logo.height:
            raise ValueError("Expected the square transparent master; do not crop it automatically")
        for size in (16, 32, 48, 96, 180, 192):
            filename = f"favicon-{size}.png" if size <= 48 else (
                "apple-touch-icon.png" if size == 180 else f"sg-logo-{size}.png"
            )
            logo.resize((size, size), Image.Resampling.LANCZOS).save(OUTPUT / filename, optimize=True)
        logo.save(OUTPUT / "favicon.ico", sizes=[(size, size) for size in (16, 24, 32, 48, 64, 128, 256)])
    print(f"Exported the circular logo with transparency into 7 website assets in {OUTPUT}")


if __name__ == "__main__":
    main()
