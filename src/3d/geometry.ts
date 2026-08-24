import * as THREE from 'three'

/**
 * Extruded rounded-rectangle helpers.
 *
 * A solid RoundedBox cannot make a bezel — it would cover the display. These
 * build a genuine frame with a hole through it, bevelled so the polished lip
 * catches a highlight the way a machined chamfer does.
 */

export const roundedRectShape = (w: number, h: number, r: number): THREE.Shape => {
  const shape = new THREE.Shape()
  const x = -w / 2
  const y = -h / 2
  const radius = Math.min(r, w / 2, h / 2)

  shape.moveTo(x + radius, y)
  shape.lineTo(x + w - radius, y)
  shape.quadraticCurveTo(x + w, y, x + w, y + radius)
  shape.lineTo(x + w, y + h - radius)
  shape.quadraticCurveTo(x + w, y + h, x + w - radius, y + h)
  shape.lineTo(x + radius, y + h)
  shape.quadraticCurveTo(x, y + h, x, y + h - radius)
  shape.lineTo(x, y + radius)
  shape.quadraticCurveTo(x, y, x + radius, y)

  return shape
}

export type FrameSpec = {
  outerW: number
  outerH: number
  outerR: number
  innerW: number
  innerH: number
  innerR: number
  depth: number
  bevel?: number
}

/** A bevelled rounded-rectangular ring, centred on the origin. */
export const frameGeometry = ({
  outerW,
  outerH,
  outerR,
  innerW,
  innerH,
  innerR,
  depth,
  bevel = 0.008,
}: FrameSpec): THREE.ExtrudeGeometry => {
  const shape = roundedRectShape(outerW, outerH, outerR)
  shape.holes.push(roundedRectShape(innerW, innerH, innerR))

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    curveSegments: 18,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 3,
  })
  // Extrude builds along +Z from the shape plane; recentre it on the origin.
  geometry.translate(0, 0, -depth / 2)
  geometry.computeVertexNormals()
  return geometry
}
