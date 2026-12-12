#!/usr/bin/env python3
"""Builds ../index.html from the parts in this folder: the page's head and markup, then the script in order (the world and its sand,
the toys and the lost things, the bugs, then Lennon and the loop), then the tail."""
import os
here = os.path.dirname(os.path.abspath(__file__))
parts = ['head.html', 'world.js', 'toys.js', 'garden.js', 'lennon.js', 'bugs.js', 'play.js', 'tail.html']
out = ''.join(open(os.path.join(here, p), encoding='utf-8').read().rstrip('\n') + '\n' for p in parts)
open(os.path.join(here, '..', 'index.html'), 'w', encoding='utf-8').write(out)
print('index.html', len(out), 'bytes')
