import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  Group,
  IcosahedronGeometry,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Shape,
  ExtrudeGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  DoubleSide,
} from 'three'
import { ball, box, join, paint, place, rod } from '../volumetrics/shapes.js'
import { FIGHTERS } from './choreography.js'
import { BONES, CHAINS, pose } from './rig.js'

const range = (count, make) => Array.from({ length: count }, (_, i) => make(i))
const lathe = (points, scale = [1, 1, 1], segments = 22) =>
  place(
    new LatheGeometry(
      points.map(([x, y]) => new Vector2(x, y)),
      segments,
    ),
    [0, 0, 0],
    [0, 0, 0],
    scale,
  )
// a limb along y that is thicker in the middle, like a muscle or a wide sleeve
const limb = (start, middle, end, length) =>
  lathe(
    [
      [0.001, -start * 0.7],
      [start * 0.8, -start * 0.4],
      [start, 0],
      [middle, length * 0.4],
      [end, length],
      [end * 0.75, length + end * 0.5],
      [0.001, length + end * 0.7],
    ],
    [1, 1, 1],
    14,
  )
const band = (radius, y, size = 0.008, scale = [1, 1, 1]) =>
  place(new TorusGeometry(radius, size, 6, 20), [0, y, 0], [Math.PI / 2, 0, 0], scale)

const SKIN = '#c99a72'

function warriorParts() {
  const CLOTH = '#2b3550'
  const LIGHT = '#46557a'
  const WRAP = '#b8ab92'
  const SASH = '#a8452c'
  const STRAW = '#c9a866'
  const { thigh, shin, arm, forearm } = BONES

  const skirt = () => [
    paint(CLOTH, place(new BoxGeometry(0.15, 0.36, 0.022, 3, 5, 1), [0, 0.17, 0], [0, 0, 0])),
    paint(LIGHT, box([0.15, 0.022, 0.026], [0, 0.345, 0])),
  ]
  const upperArm = () => [
    paint(CLOTH, limb(0.075, 0.078, 0.062, arm)),
    paint(LIGHT, band(0.066, arm * 0.96)),
  ]
  const lowerArm = () => [
    paint(WRAP, limb(0.05, 0.05, 0.036, forearm - 0.07)),
    paint(
      '#5b3b28',
      lathe(
        [
          [0.056, 0.06],
          [0.054, 0.12],
          [0.045, 0.19],
        ],
        [1, 1, 1],
        14,
      ),
    ),
    paint(SKIN, ball(0.042, [0, forearm - 0.02, 0], [0.9, 1.25, 0.8])),
  ]
  const lowerLeg = () => [
    paint(CLOTH, limb(0.075, 0.07, 0.05, 0.2)),
    paint(WRAP, limb(0.05, 0.06, 0.04, shin)),
    paint('#8d8069', ...range(6, (i) => band(0.061 - i * 0.003, 0.2 + i * 0.036, 0.004))),
  ]
  const foot = () => [
    paint('#d8cfbd', ball(0.05, [0, -0.02, 0.05], [0.85, 0.7, 2.1])),
    paint('#8b6b3e', box([0.095, 0.018, 0.25], [0, -0.06, 0.05])),
    paint(
      '#5b3b28',
      rod([-0.04, -0.01, 0.06], [0.04, 0.012, 0.1], 0.008),
      rod([0.04, -0.01, 0.06], [-0.04, 0.012, 0.1], 0.008),
    ),
  ]
  const parts = {
    hips: [
      paint(
        CLOTH,
        lathe(
          [
            [0.001, -0.12],
            [0.12, -0.1],
            [0.15, 0],
            [0.13, 0.12],
            [0.001, 0.13],
          ],
          [1, 1, 0.8],
        ),
      ),
      paint(
        SASH,
        lathe(
          [
            [0.139, 0.03],
            [0.146, 0.07],
            [0.138, 0.12],
          ],
          [1, 1, 0.82],
        ),
      ),
      paint(
        SASH,
        box([0.05, 0.2, 0.015], [0.09, -0.05, -0.125], [0.15, 0, 0.2]),
        box([0.05, 0.16, 0.015], [0.04, -0.04, -0.13], [0.1, 0, -0.1]),
      ),
      // the empty sheath
      paint('#1d1f28', rod([0.13, 0.1, 0.16], [0.2, -0.14, -0.62], 0.02, 10)),
      paint(
        '#c79a4b',
        rod([0.13, 0.1, 0.16], [0.132, 0.093, 0.137], 0.024, 10),
        rod([0.2, -0.14, -0.6], [0.2, -0.143, -0.63], 0.022, 10),
      ),
    ],
    chest: [
      paint(
        CLOTH,
        lathe(
          [
            [0.001, -0.04],
            [0.12, -0.02],
            [0.135, 0.1],
            [0.165, 0.22],
            [0.16, 0.3],
            [0.08, 0.37],
            [0.055, 0.4],
            [0.001, 0.4],
          ],
          [1.08, 1, 0.72],
        ),
      ),
      paint(
        WRAP,
        box([0.035, 0.27, 0.014], [-0.045, 0.24, 0.112], [-0.12, 0, -0.42]),
        box([0.035, 0.27, 0.014], [0.045, 0.24, 0.114], [-0.12, 0, 0.42]),
      ),
      paint(
        '#5b3b28',
        box([0.03, 0.42, 0.012], [0, 0.17, 0.124], [-0.1, 0, 0.85]),
        box([0.03, 0.42, 0.012], [0, 0.17, -0.122], [0.1, 0, -0.85]),
      ),
      paint(
        LIGHT,
        ball(0.082, [0.185, 0.3, 0], [1, 0.75, 1]),
        ball(0.082, [-0.185, 0.3, 0], [1, 0.75, 1]),
      ),
      paint(
        SASH,
        lathe(
          [
            [0.075, 0.355],
            [0.095, 0.385],
            [0.07, 0.43],
          ],
          [1, 1, 0.95],
        ),
      ),
    ],
    head: [
      paint(
        SKIN,
        ball(0.092, [0, 0.115, 0.012], [0.9, 1.15, 1]),
        rod([0, -0.02, 0], [0, 0.08, 0], 0.045, 12),
      ),
      paint(
        '#1b1a1f',
        ball(0.097, [0, 0.13, -0.012], [0.93, 1.1, 0.95]),
        ball(0.035, [0, 0.13, -0.12]),
      ),
      paint('#39425c', ball(0.096, [0, 0.075, 0.018], [0.9, 0.62, 1])),
      paint(
        STRAW,
        lathe(
          [
            [0.001, 0.31],
            [0.05, 0.295],
            [0.15, 0.235],
            [0.285, 0.155],
            [0.29, 0.147],
            [0.15, 0.222],
            [0.001, 0.285],
          ],
          [1, 1, 1],
          28,
        ),
      ),
      paint(
        '#98793f',
        ...range(5, (i) => band(0.06 + i * 0.054, 0.292 - i * 0.032, 0.004)),
        ...range(14, (i) => {
          const angle = (i / 14) * Math.PI * 2
          return rod(
            [0, 0.312, 0],
            [Math.sin(angle) * 0.287, 0.156, Math.cos(angle) * 0.287],
            0.0035,
            4,
          )
        }),
      ),
      paint(
        SASH,
        rod([0.09, 0.2, 0.02], [0.02, 0.005, 0.06], 0.006),
        rod([-0.09, 0.2, 0.02], [-0.02, 0.005, 0.06], 0.006),
      ),
    ],
    armRight: upperArm(),
    armLeft: upperArm(),
    forearmRight: lowerArm(),
    forearmLeft: lowerArm(),
    thighRight: [paint(CLOTH, limb(0.1, 0.108, 0.082, thigh))],
    thighLeft: [paint(CLOTH, limb(0.1, 0.108, 0.082, thigh))],
    shinRight: lowerLeg(),
    shinLeft: lowerLeg(),
    footRight: foot(),
    footLeft: foot(),
    skirtFrontLeft: skirt(),
    skirtFrontRight: skirt(),
    skirtBackLeft: skirt(),
    skirtBackRight: skirt(),
  }
  range(CHAINS.scarf.links, (i) => {
    const width = 0.1 - i * 0.004
    parts[`scarf${i}`] = [
      paint(i % 2 ? '#c23b2a' : '#cc4631', box([width, 0.125, 0.012], [0, 0.0575, 0])),
    ]
  })
  range(CHAINS.tail.links, (i) => {
    parts[`tail${i}`] = [
      paint(i % 2 ? '#a83022' : '#b53827', box([0.075 - i * 0.003, 0.125, 0.012], [0, 0.0575, 0])),
    ]
  })
  return parts
}

function bossParts() {
  const LACQUER = '#23222b'
  const PLATE = '#33313d'
  const LACE = '#a62a24'
  const GOLD = '#d3a040'
  const CLOTH = '#4a1f22'
  const FUR = '#cfc8bb'
  const { thigh, shin, arm, forearm } = BONES

  // rows of small plates tied with red cord
  const plates = (width, rows, spread = 0) =>
    range(rows, (i) => {
      const wide = width * (1 + (spread * i) / rows)
      const y = 0.03 + i * 0.052
      return [
        paint(i % 2 ? PLATE : LACQUER, box([wide, 0.06, 0.018], [0, y, 0.004 * i], [-0.12, 0, 0])),
        paint(LACE, box([wide * 0.98, 0.012, 0.022], [0, y + 0.03, 0.004 * i])),
        ...(i === rows - 1
          ? [paint(GOLD, box([wide * 1.02, 0.012, 0.026], [0, y + 0.036, 0.004 * i]))]
          : []),
      ]
    }).flat()
  const upperArm = () => [paint(CLOTH, limb(0.09, 0.095, 0.075, arm))]
  const lowerArm = () => [
    paint(CLOTH, limb(0.075, 0.072, 0.05, forearm - 0.07)),
    paint(
      PLATE,
      ...range(5, (i) =>
        box(
          [0.026, 0.19, 0.012],
          [Math.sin((i - 2) * 0.5) * 0.074, 0.13, Math.cos((i - 2) * 0.5) * 0.074],
          [0, (i - 2) * 0.5, 0],
        ),
      ),
    ),
    paint(GOLD, band(0.074, 0.04, 0.007), band(0.062, 0.225, 0.007)),
    paint(
      '#2b2526',
      ball(0.056, [0, forearm - 0.02, 0], [0.95, 1.2, 0.9]),
      box([0.09, 0.07, 0.03], [0, forearm - 0.05, 0.04]),
    ),
  ]
  const upperLeg = () => [
    paint(CLOTH, limb(0.115, 0.125, 0.095, thigh)),
    ...plates(0.15, 5).map((piece) => piece.translate(0, 0.12, 0.112)),
  ]
  const lowerLeg = () => [
    paint(CLOTH, limb(0.085, 0.082, 0.06, shin)),
    paint(
      PLATE,
      ...range(5, (i) =>
        box(
          [0.03, 0.29, 0.016],
          [Math.sin((i - 2) * 0.42) * 0.09, 0.2, Math.cos((i - 2) * 0.42) * 0.09],
          [0, (i - 2) * 0.42, 0],
        ),
      ),
    ),
    paint(GOLD, band(0.088, 0.07, 0.007), band(0.082, 0.33, 0.007)),
    paint(LACQUER, ball(0.07, [0, 0.01, 0.06], [1, 1, 0.6])),
  ]
  const foot = () => [
    paint('#2b2526', ball(0.062, [0, -0.012, 0.05], [0.95, 0.75, 2.1])),
    paint(
      PLATE,
      ...range(3, (i) =>
        box([0.1 - i * 0.012, 0.014, 0.06], [0, 0.036 - i * 0.012, 0.05 + i * 0.045], [0.25, 0, 0]),
      ),
    ),
    paint('#6b5638', box([0.12, 0.018, 0.28], [0, -0.06, 0.05])),
  ]
  const side = (rows, width) => plates(width, rows, 0.15)
  const horn = () => {
    // a tall crescent, drawn as the space between two circles
    const shape = new Shape()
    const count = 24
    const at = (i, radius, y) => {
      const angle = -Math.PI * 1.13 + (i / count) * Math.PI * 1.26
      return [Math.cos(angle) * radius, Math.sin(angle) * radius + y]
    }
    range(count + 1, (i) =>
      i ? shape.lineTo(...at(i, 0.215, 0.2)) : shape.moveTo(...at(0, 0.215, 0.2)),
    )
    range(count + 1, (i) => shape.lineTo(...at(count - i, 0.18, 0.232)))
    return new ExtrudeGeometry(shape, { depth: 0.012, bevelEnabled: false })
  }

  const parts = {
    hips: [
      paint(
        CLOTH,
        lathe(
          [
            [0.001, -0.14],
            [0.15, -0.12],
            [0.18, 0],
            [0.16, 0.12],
            [0.001, 0.13],
          ],
          [1.05, 1, 0.85],
        ),
      ),
      paint(
        LACE,
        lathe(
          [
            [0.186, 0.02],
            [0.196, 0.055],
            [0.182, 0.1],
          ],
          [1, 1, 0.86],
        ),
      ),
      paint(GOLD, box([0.1, 0.07, 0.02], [0, 0.06, 0.168])),
    ],
    chest: [
      paint(
        LACQUER,
        lathe(
          [
            [0.001, -0.05],
            [0.165, -0.04],
            [0.175, 0.06],
            [0.215, 0.2],
            [0.21, 0.29],
            [0.1, 0.36],
            [0.001, 0.37],
          ],
          [1.06, 1, 0.8],
          26,
        ),
      ),
      ...range(5, (i) =>
        paint(
          i % 2 ? PLATE : LACQUER,
          lathe(
            [
              [0.176 + i * 0.0092, -0.03 + i * 0.05],
              [0.186 + i * 0.0092, -0.02 + i * 0.05],
              [0.18 + i * 0.0095, 0.018 + i * 0.05],
            ],
            [1.06, 1, 0.82],
            26,
          ),
        ),
      ),
      paint(
        LACE,
        ...range(5, (i) => band(0.182 + i * 0.0093, 0.018 + i * 0.05, 0.0055, [1.06, 0.82, 1])),
      ),
      paint(
        GOLD,
        place(
          new CylinderGeometry(0.045, 0.045, 0.02, 24),
          [0, 0.215, 0.182],
          [Math.PI / 2 - 0.1, 0, 0],
        ),
      ),
      paint(
        FUR,
        ...range(22, (i) => {
          const angle = (i / 22) * Math.PI * 2
          return place(
            new IcosahedronGeometry(0.052 + 0.012 * Math.sin(i * 2.7), 1),
            [
              Math.sin(angle) * 0.155,
              0.345 + 0.012 * Math.cos(i * 1.9),
              Math.cos(angle) * 0.115 - 0.01,
            ],
            [i, i * 2, 0],
          )
        }),
      ),
      // the cord on his back
      paint(
        LACE,
        ball(0.032, [0, 0.27, -0.185]),
        rod([0, 0.27, -0.185], [0.04, 0.1, -0.19], 0.008),
        rod([0, 0.27, -0.185], [-0.04, 0.1, -0.19], 0.008),
      ),
    ],
    head: [
      paint(
        '#3a2320',
        rod([0, -0.02, 0], [0, 0.08, 0], 0.06, 12),
        ball(0.1, [0, 0.12, 0], [0.95, 1.1, 1]),
      ),
      // the mask
      paint(
        '#8a1f1b',
        ball(0.1, [0, 0.085, 0.022], [0.92, 0.75, 0.98]),
        ball(0.024, [0, 0.105, 0.122], [0.9, 1, 1.1]),
        rod([-0.06, 0.142, 0.09], [-0.012, 0.128, 0.116], 0.011),
        rod([0.06, 0.142, 0.09], [0.012, 0.128, 0.116], 0.011),
      ),
      paint('#1a0f0f', box([0.075, 0.022, 0.02], [0, 0.062, 0.11])),
      paint(
        '#efe6d2',
        ...range(5, (i) => box([0.009, 0.013, 0.01], [-0.026 + i * 0.013, 0.067, 0.12])),
        place(new ConeGeometry(0.006, 0.03, 6), [-0.036, 0.07, 0.112]),
        place(new ConeGeometry(0.006, 0.03, 6), [0.036, 0.07, 0.112]),
      ),
      paint(
        FUR,
        rod([-0.012, 0.083, 0.122], [-0.085, 0.05, 0.115], 0.012),
        rod([0.012, 0.083, 0.122], [0.085, 0.05, 0.115], 0.012),
        place(new ConeGeometry(0.028, 0.09, 8), [0, 0, 0.1], [Math.PI, 0, 0]),
      ),
      // the helmet
      paint(
        LACQUER,
        lathe(
          [
            [0.128, 0.155],
            [0.132, 0.19],
            [0.118, 0.245],
            [0.08, 0.288],
            [0.02, 0.305],
            [0.001, 0.306],
          ],
          [1, 1, 1.08],
          26,
        ),
      ),
      paint(
        GOLD,
        ...range(12, (i) => {
          const angle = (i / 12) * Math.PI * 2
          return rod(
            [Math.sin(angle) * 0.13, 0.19, Math.cos(angle) * 0.14],
            [Math.sin(angle) * 0.04, 0.302, Math.cos(angle) * 0.043],
            0.0035,
            4,
          )
        }),
        band(0.03, 0.306, 0.008),
      ),
      ...range(4, (i) =>
        paint(
          i % 2 ? PLATE : LACQUER,
          place(
            new CylinderGeometry(
              0.128 + i * 0.022,
              0.156 + i * 0.022,
              0.042,
              26,
              1,
              true,
              Math.PI * 0.32,
              Math.PI * 1.36,
            ),
            [0, 0.158 - i * 0.034, -0.012],
          ),
        ),
      ),
      ...range(4, (i) =>
        paint(
          LACE,
          place(
            new TorusGeometry(0.157 + i * 0.022, 0.0045, 5, 26, Math.PI * 1.36),
            [0, 0.138 - i * 0.034, -0.012],
            [Math.PI / 2, 0, Math.PI * 0.82],
          ),
        ),
      ),
      paint(
        PLATE,
        place(
          new CylinderGeometry(0.135, 0.19, 0.03, 20, 1, true, -Math.PI * 0.32, Math.PI * 0.64),
          [0, 0.168, 0.018],
        ),
      ),
      paint(GOLD, horn().translate(0, 0.21, 0.142), ball(0.024, [0, 0.212, 0.15])),
    ],
    armRight: upperArm(),
    armLeft: upperArm(),
    forearmRight: lowerArm(),
    forearmLeft: lowerArm(),
    thighRight: upperLeg(),
    thighLeft: upperLeg(),
    shinRight: lowerLeg(),
    shinLeft: lowerLeg(),
    footRight: foot(),
    footLeft: foot(),
    skirtFrontLeft: side(5, 0.18),
    skirtFrontRight: side(5, 0.18),
    skirtSideLeft: side(5, 0.2),
    skirtSideRight: side(5, 0.2),
    skirtBackLeft: side(5, 0.18),
    skirtBackRight: side(5, 0.18),
    shoulderLeft: side(6, 0.22),
    shoulderRight: side(6, 0.22),
  }
  for (const pieces of Object.values(parts)) {
    pieces.forEach((piece) =>
      piece.scale(FIGHTERS.boss.scale, FIGHTERS.boss.scale, FIGHTERS.boss.scale),
    )
  }
  const { links, length } = CHAINS.cape
  const long = length * FIGHTERS.boss.scale
  range(links, (i) => {
    const width = 0.62 + i * 0.05
    const torn = i === links - 1
    parts[`cape${i}`] = [
      paint(
        i % 2 ? '#5d1518' : '#64181b',
        ...(torn
          ? range(5, (j) => {
              const w = width / 5
              return box(
                [w * 0.94, long * (0.6 + 0.4 * Math.abs(Math.sin(j * 2.3))), 0.02],
                [(j - 2) * w, long * 0.42, 0],
              )
            })
          : [box([width, long * 1.06, 0.022], [0, long / 2, 0])]),
      ),
      paint(
        '#b98a35',
        ...[-1, 1].map((s) =>
          box(
            [0.03, long * (torn ? 0.6 : 1.06), 0.028],
            [s * (width / 2 - 0.03), long * (torn ? 0.3 : 0.5), 0],
          ),
        ),
      ),
    ]
  })
  range(CHAINS.mane.links, (i) => {
    const l = CHAINS.mane.length * FIGHTERS.boss.scale
    const thin = 1 - (i / CHAINS.mane.links) ** 2 * 0.75
    parts[`mane${i}`] = [
      paint(
        i % 2 ? '#e4ded1' : '#d8d1c2',
        ...range(5, (j) =>
          rod(
            [(j - 2) * 0.055 * thin, -0.03, 0.02 * Math.sin(j * 2)],
            [(j - 2) * 0.05 * thin, l * 1.08, 0.02 * Math.sin(j * 2)],
            0.036 * thin,
            6,
          ),
        ),
      ),
    ]
  })
  return parts
}

// blade along y, edge towards z, the hand holds it at the origin
function katana(length, handle, wide) {
  const bend = 0.05 * length
  const steps = 14
  const curveAt = (t) => -bend * t * t
  const shape = new Shape()
  range(steps + 1, (i) => {
    const t = i / steps
    const point = [curveAt(t) + wide * 0.62 * (t > 0.93 ? (1 - t) / 0.07 : 1), t * length]
    if (i) shape.lineTo(...point)
    else shape.moveTo(...point)
  })
  range(steps + 1, (i) => {
    const t = 1 - i / steps
    shape.lineTo(curveAt(t) - wide * 0.38, t * length)
  })
  const steel = new ExtrudeGeometry(shape, {
    depth: wide * 0.12,
    bevelSize: wide * 0.05,
    bevelThickness: wide * 0.07,
    bevelSegments: 1,
  })
    .translate(0, 0, -wide * 0.06)
    .rotateY(-Math.PI / 2)
    .translate(0, handle * 0.28, 0)
  const grip = [
    paint(
      '#1d1b22',
      place(
        new CylinderGeometry(wide * 0.42, wide * 0.42, handle, 12),
        [0, -handle * 0.22, 0],
        [0, 0, 0],
        [0.8, 1, 1.1],
      ),
    ),
    paint(
      '#c9b98f',
      ...range(7, (i) =>
        place(
          new TorusGeometry(wide * 0.42, wide * 0.06, 5, 12),
          [0, -handle * 0.66 + i * handle * 0.13, 0],
          [Math.PI / 2 + (i % 2 ? 0.35 : -0.35), 0, 0],
          [0.8, 1.1, 1],
        ),
      ),
    ),
    paint(
      '#c79a4b',
      place(new CylinderGeometry(wide * 1.15, wide * 1.15, wide * 0.18, 20), [0, handle * 0.27, 0]),
      ball(wide * 0.45, [0, -handle * 0.72, 0], [0.9, 0.6, 1.1]),
    ),
  ]
  return { steel, grip }
}

function spear() {
  const [front, back] = [1.5, 1.3]
  const shape = new Shape()
  ;[
    [0, 0],
    [0.055, 0.1],
    [0.045, 0.2],
    [0, 0.62],
    [-0.045, 0.2],
    [-0.055, 0.1],
  ].forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)))
  const hook = new Shape()
  ;[
    [0, 0],
    [0.16, 0.05],
    [0.24, 0.17],
    [0.13, 0.11],
    [0, 0.09],
    [-0.13, 0.11],
    [-0.24, 0.17],
    [-0.16, 0.05],
  ].forEach(([x, y], i) => (i ? hook.lineTo(x, y) : hook.moveTo(x, y)))
  const flat = (from) =>
    new ExtrudeGeometry(from, {
      depth: 0.012,
      bevelSize: 0.008,
      bevelThickness: 0.01,
      bevelSegments: 1,
    }).translate(0, front, -0.006)
  return {
    steel: join([flat(shape), flat(hook)]),
    grip: [
      paint('#3a2420', rod([0, -back, 0], [0, front, 0], 0.03, 12)),
      paint(
        '#a62a24',
        ...range(9, (i) => {
          const angle = (i / 9) * Math.PI * 2
          return rod(
            [Math.sin(angle) * 0.03, front - 0.02, Math.cos(angle) * 0.03],
            [Math.sin(angle) * 0.075, front - 0.26, Math.cos(angle) * 0.075],
            0.017,
            5,
          )
        }),
      ),
      paint(
        '#d3a040',
        rod([0, front - 0.03, 0], [0, front + 0.04, 0], 0.042, 14),
        rod([0, -back, 0], [0, -back - 0.09, 0], 0.036, 12),
        ...[-0.5, 0, 0.5].map((y) => rod([0, y - 0.02, 0], [0, y + 0.02, 0], 0.035, 12)),
      ),
    ],
  }
}

export function createFighter(name) {
  const root = new Group()
  const materials = {
    body: new MeshStandardMaterial(
      name === 'boss'
        ? { vertexColors: true, roughness: 0.42, metalness: 0.25, side: DoubleSide }
        : { vertexColors: true, roughness: 0.85, side: DoubleSide },
    ),
    steel: new MeshStandardMaterial({
      color: '#dfe9f4',
      roughness: 0.22,
      metalness: 0.35,
      emissive: '#6d86a8',
      emissiveIntensity: 0.55,
    }),
    eye: new MeshBasicMaterial({ color: '#ff5a2a', toneMapped: false }),
  }
  const geometries = []
  const meshes = []
  const add = (part, geometry, material) => {
    const mesh = new Mesh(geometry, material)
    mesh.matrixAutoUpdate = false
    mesh.frustumCulled = false
    mesh.castShadow = material !== materials.eye
    mesh.receiveShadow = material === materials.body
    geometries.push(geometry)
    meshes.push({ part, mesh })
    root.add(mesh)
  }
  const parts = name === 'boss' ? bossParts() : warriorParts()
  for (const [part, pieces] of Object.entries(parts)) add(part, join(pieces), materials.body)

  const sword = name === 'boss' ? katana(2.35, 0.75, 0.1) : katana(0.82, 0.3, 0.036)
  add('sword', join(sword.grip), materials.body)
  add('sword', sword.steel, materials.steel)
  if (name === 'boss') {
    const yari = spear()
    add('spear', join(yari.grip), materials.body)
    add('spear', yari.steel, materials.steel)
    const { scale } = FIGHTERS.boss
    const eyes = [-1, 1].map((s) =>
      new SphereGeometry(0.0125, 10, 8).scale(1.5, 0.7, 1).translate(s * 0.036, 0.122, 0.104),
    )
    add('head', join(eyes).scale(scale, scale, scale), materials.eye)
  }

  const setTo = (time, each) => {
    const matrices = pose(name, time)
    for (const { part, mesh } of meshes) each(mesh, matrices[part])
  }
  return {
    root,
    update: (time) =>
      setTo(time, (mesh, matrix) => {
        mesh.matrix.copy(matrix)
        mesh.matrixWorldNeedsUpdate = true
      }),
    // tells the velocity pass where everything was
    remember: (time, save) => setTo(time, save),
    dispose: () => {
      geometries.forEach((geometry) => geometry.dispose())
      Object.values(materials).forEach((material) => material.dispose())
    },
  }
}

const DEBRIS = 26
const LIFE = 0.42

// sparks from steel and dirt from the ground; they are worked out from the age of the last event
export function createDebris(events, { color, size, speed, gravity, spread, up }) {
  const root = new Group()
  const geometry = new PlaneGeometry(1, 1)
  const material = new MeshBasicMaterial({ color, side: DoubleSide, toneMapped: false })
  const pieces = range(DEBRIS, (i) => {
    const mesh = new Mesh(geometry, material)
    mesh.frustumCulled = false
    root.add(mesh)
    const angle = i * 2.4
    const height = up + spread * (((i * 7) % DEBRIS) / DEBRIS)
    return {
      mesh,
      direction: [Math.cos(angle), height, Math.sin(angle)],
      pace: speed * (0.4 + ((i * 11) % DEBRIS) / DEBRIS),
    }
  })
  const set = (mesh, { direction, pace }, time) => {
    const event = events.findLast((item) => item.time <= time)
    const age = event ? time - event.time : LIFE
    const left = Math.max(0, 1 - age / LIFE)
    const [x, y, z] = event?.spot.toArray() ?? [0, 0, 0]
    mesh.position.set(
      x + direction[0] * pace * age,
      Math.max(0.03, y + direction[1] * pace * age - gravity * age * age),
      z + direction[2] * pace * age,
    )
    mesh.rotation.set(direction[1] * 3 + age * 9, direction[0] * 5, age * 14)
    mesh.scale.set(size * left, size * left * 0.7, 1)
    mesh.updateMatrix()
  }
  return {
    root,
    update: (time) => pieces.forEach((piece) => set(piece.mesh, piece, time)),
    remember: (time, save, now) =>
      pieces.forEach((piece) => {
        set(piece.mesh, piece, time)
        save(piece.mesh, piece.mesh.matrix)
        set(piece.mesh, piece, now)
      }),
    dispose: () => {
      geometry.dispose()
      material.dispose()
    },
  }
}
