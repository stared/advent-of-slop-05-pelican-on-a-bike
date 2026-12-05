// The bird, drawn by hand, one character per pixel.
//
// Every earlier version grew the bird out of brushes and discs, and every one of them came out as a bag of
// worms: the shapes were right in the code and wrong on the screen, because a brush at this size is a blob
// and a blob is not a pelican. So the bird is a picture now. Change a character, run
//
//     uv run --with pillow python research/sprite.py src/bird.ts /tmp/bird.png 12
//
// and see it. '.' is nothing; the outline is added around whatever is not a dot.
//
// The reading, in order of importance: the long orange bill, the pouch hanging under it, the black tail.
// The white body, the grey folded wing and the small head are there to make those three believable.

export const BIRD_W = 44;

export const BIRD = [
    '............................................',
    '............................................',
    '............................................',
    '............................................',
    '......................wwwwww................',
    '.....................wwwwewww...............',
    '....................wwwwwwwwwbbbbbbbbbbb....',
    '...................wwwwwwwwwbbbbbbbbbbbB....',
    '...................wwwwwwwwppppppppp........',
    '..................wwwwwwwwppppppppp.........',
    '...............wwwwwwwwww.ppppppp...........',
    '............wwwwwwwwwwwww..PPPP.............',
    '.......kkkwwwwwwwwwwwwwww...................',
    '.....kkkkkwwGGGGGGGGGwww....................',
    '....kkkkwwwggggggggggwww....................',
    '.....kkwwwggggggggggwww.....................',
    '.......wwwgggggggggsss......................',
    '.......wwwwggggggssss.......................',
    '.........wwwwwwwwww.........................',
    '...........wwwwww...........................',
    '............................................',
    '............................................',
    '............................................',
];

// The same letters as in research/sprite.py, so what is looked at here is what is drawn there.
export const BIRD_INK: Record<string, string> = {
  w: '#f8fbfc', // white feather
  s: '#b9c8d2', // the shade along the belly
  g: '#8fa3b1', // the folded wing
  G: '#6f8494', // the wing's leading edge, where it folds over
  k: '#343a42', // the black tail
  b: '#f0a132', // the bill
  B: '#bb7318', // the bill, darker at the hook
  p: '#f7caa7', // the pouch
  P: '#cd8f6f', // the pouch, deeper at the bottom
  e: '#241f27', // the eye
};