"""Compatibility entry point for the current canvas browser acceptance suite.

Original preset-only evidence remains in docs/stream-setup.
Current captures and reports are written under docs/stream-setup/reviews.
"""
from pathlib import Path
from runpy import run_path

if __name__ == '__main__':
    run_path(str(Path(__file__).with_name('check-stream-canvas.py')), run_name='__main__')
