import type { Path } from "./plans"

// Array order is the order in which the stars light up. Z is distance toward the camera.
export type Point = [x: number, y: number, z: number, brightness: number]
export const maps: Record<Path, { points: Point[]; links: number[][] }> = {
  Strength: {
    points: [
      [160, 226, 40, 1.3],
      [160, 192, 26, 1],
      [121, 178, 4, 0.9],
      [98, 150, -23, 0.85],
      [160, 153, 16, 1.15],
      [213, 150, -18, 1],
      [242, 150, -32, 0.85],
      [143, 115, 8, 0.95],
      [178, 115, 2, 0.9],
      [160, 83, -8, 1],
      [160, 51, -19, 0.8],
      [160, 21, -36, 1.06],
      [118, 89, -18, 0.72],
      [85, 65, -32, 0.75],
      [53, 106, -50, 0.85],
      [202, 89, -18, 0.72],
      [235, 65, -32, 0.75],
      [267, 106, -50, 0.85],
      // Fainter stars for levels 19–30, scattered off the outline.
      [133, 214, 18, 0.55],
      [75, 194, -6, 0.62],
      [48, 176, -18, 0.5],
      [196, 203, 12, 0.5],
      [231, 187, -10, 0.6],
      [28, 128, -34, 0.56],
      [58, 36, -30, 0.52],
      [114, 45, -22, 0.5],
      [262, 32, -34, 0.6],
      [207, 51, -20, 0.5],
      [289, 82, -40, 0.5],
      [129, 21, -30, 0.7],
    ],
    links: [
      [0, 1, 2, 3, 0, 4, 1, 5, 6, 0, 5, 4, 2],
      [4, 7, 9, 8, 4],
      [7, 8],
      [9, 10, 11],
      [7, 12, 13, 14, 3],
      [8, 15, 16, 17, 6],
      [0, 18, 19, 20],
      [0, 21, 22, 6],
      [14, 23],
      [13, 24],
      [13, 25],
      [16, 26],
      [16, 27],
      [17, 28],
      [11, 29],
    ],
  },
  Yoga: {
    points: [
      [160, 223, 55, 1.18],
      [104, 199, 24, 0.81],
      [32, 142, -25, 1],
      [106, 150, 10, 0.88],
      [160, 175, 38, 1.08],
      [216, 198, 21, 0.84],
      [288, 142, -26, 1],
      [217, 151, 9, 0.84],
      [246, 78, -24, 0.9],
      [160, 107, 14, 0.9],
      [75, 78, -24, 0.94],
      [160, 34, -38, 1.05],
      [127, 65, -18, 0.84],
      [105, 23, -30, 0.75],
      [54, 41, -38, 0.8],
      [193, 65, -18, 0.84],
      [215, 23, -30, 0.75],
      [266, 41, -38, 0.8],
      // Fainter stars for levels 19–30, scattered off the outline.
      [66, 184, 2, 0.55],
      [255, 189, 4, 0.5],
      [133, 137, 16, 0.5],
      [186, 143, 20, 0.55],
      [38, 105, -24, 0.5],
      [287, 101, -26, 0.6],
      [33, 70, -32, 0.5],
      [292, 66, -30, 0.52],
      [138, 244, 26, 0.5],
      [212, 230, 18, 0.55],
      [77, 16, -28, 0.5],
      [187, 23, -30, 0.7],
    ],
    links: [
      [0, 1, 2, 3, 4, 0, 5, 6, 7, 4],
      [1, 3, 10, 9, 8, 7, 5],
      [3, 9, 7],
      [4, 9, 11],
      [11, 12, 13, 14, 10],
      [11, 15, 16, 17, 8],
      [1, 18],
      [5, 19, 6],
      [9, 20, 3],
      [9, 21],
      [2, 22],
      [6, 23],
      [14, 24],
      [17, 25],
      [0, 26],
      [0, 27],
      [13, 28],
      [11, 29],
    ],
  },
  Books: {
    points: [
      [160, 218, 49, 1.16],
      [108, 194, 12, 0.83],
      [40, 185, -4, 0.84],
      [28, 77, -28, 1],
      [94, 89, -8, 0.75],
      [160, 127, 33, 1.25],
      [224, 89, 6, 0.83],
      [290, 77, -30, 0.94],
      [278, 185, -6, 0.92],
      [213, 194, 10, 0.79],
      [143, 74, -2, 0.78],
      [184, 35, -20, 1],
      [93, 146, 11, 0.74],
      [68, 118, 18, 0.73],
      [50, 50, -30, 0.85],
      [227, 146, 11, 0.74],
      [252, 118, 18, 0.73],
      [270, 50, -30, 0.85],
      // Fainter stars for levels 19–30, scattered off the outline.
      [149, 245, 28, 0.5],
      [209, 59, -10, 0.55],
      [124, 45, -10, 0.55],
      [108, 21, -22, 0.5],
      [129, 163, 16, 0.5],
      [189, 160, 20, 0.5],
      [60, 153, 6, 0.5],
      [259, 155, 4, 0.5],
      [74, 213, 2, 0.55],
      [244, 219, 4, 0.5],
      [30, 131, -16, 0.5],
      [160, 18, -26, 0.8],
    ],
    links: [
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 5],
      [5, 10, 11],
      [1, 12, 13, 3, 14, 4],
      [9, 15, 16, 7, 17, 6],
      [0, 18],
      [11, 19, 6],
      [10, 20, 21],
      [12, 22, 5],
      [5, 23],
      [13, 24],
      [16, 25, 8],
      [1, 26],
      [9, 27],
      [3, 28],
      [11, 29],
    ],
  },
}
export function project(
  [x, y, z]: Point,
  yaw: number,
  pitch: number,
  zoom: number
) {
  const focal = 620
  const px = (x - 160) * (1 - z / focal),
    py = (y - 135) * (1 - z / focal)
  const depth = z * Math.cos(yaw) - px * Math.sin(yaw)
  const scale =
    (zoom * focal) / (focal - depth * Math.cos(pitch) - py * Math.sin(pitch))
  return [
    160 + scale * (px * Math.cos(yaw) + z * Math.sin(yaw)),
    135 + scale * (py * Math.cos(pitch) - depth * Math.sin(pitch)),
    scale,
  ]
}

// Give each star the part of its touch target closer to it than to any
// other star. Work in map coordinates, so the boundaries scale with the sky.
export function hitRegion(points: Point[], star: Point) {
  const [x, y] = star
  let corners = [
    [-64, -64],
    [64, -64],
    [64, 64],
    [-64, 64],
  ]
  for (const [u, v] of points) {
    const dx = u - x,
      dy = v - y
    const distance = ([a, b]: number[]) =>
      a * dx + b * dy - (dx * dx + dy * dy) / 2
    const trimmed: number[][] = []
    for (const [i, from] of corners.entries()) {
      const to = corners[(i + 1) % corners.length]
      const a = distance(from),
        b = distance(to)
      if (a <= 0) trimmed.push(from)
      if ((a < 0 && b > 0) || (a > 0 && b < 0)) {
        trimmed.push(from.map((p, j) => p + ((to[j] - p) * a) / (a - b)))
      }
    }
    corners = trimmed
  }
  const length = (n: number) => "calc(50% + " + (n / 3.2).toFixed(4) + "cqw)"
  return (
    "polygon(" +
    corners.map(([a, b]) => length(a) + " " + length(b)).join(",") +
    ")"
  )
}

export const hitRegions = Object.fromEntries(
  Object.entries(maps).map(([path, { points }]) => [
    path,
    points.map((p) => hitRegion(points, p)),
  ])
)
