import { createStudio } from "./studio"

// Give boxes and rings the same latitude/longitude mesh. Each piece can then
// travel between models without swapping a texture or crossfading canvases.
const vertex = `#version 300 es
precision highp float;
uniform vec4 pieces[6];
uniform vec3 turn;
uniform float blend;
out vec3 normal;
out vec3 position;
const float PI = 3.14159265;

mat2 rotate(float a) {
  return mat2(cos(a), sin(a), -sin(a), cos(a));
}
vec3 orient(vec3 p, vec3 angle) {
  p.yz = rotate(angle.x) * p.yz;
  p.xz = rotate(angle.y) * p.xz;
  p.xy = rotate(angle.z) * p.xy;
  return p;
}
void surface(int i, vec2 angle, out vec3 p, out vec3 n) {
  vec4 size = pieces[i+1];
  vec3 tilt = pieces[i+2].xyz;
  vec2 radial = vec2(cos(angle.x),sin(angle.x));
  if (size.w < 0.) {
    float a = clamp(2.*angle.y, -PI, PI);
    n = vec3(radial*cos(a), sin(a));
    p = vec3(radial*size.x,0.) - n*size.w;
  } else if (abs(angle.y) > .5*PI) {
    // A fan at each pole closes the broad front and back faces.
    n = vec3(0.,0.,sign(angle.y));
    p = n * size.z;
  } else {
    n = vec3(radial*cos(angle.y),sin(angle.y));
    p = sign(n)*(size.xyz-size.w) + size.w*n;
    n = normalize(n+.055*p);
  }
  p = orient(p, tilt) + pieces[i].xyz;
  n = orient(n, tilt);
}
void main() {
  int row = gl_VertexID / 130;
  float u = float((gl_VertexID % 130) / 2);
  float v = float(row + gl_VertexID % 2 - 1);
  // Straddle each axis so the flat faces have distinct vertices on both edges.
  vec2 angle = vec2((u+.5)*PI/32., (v/31.-.5)*(PI-.0002));
  vec3 a, b, na, nb;
  surface(0, angle, a, na);
  surface(3, angle, b, nb);
  position = orient(mix(a,b,blend),turn);
  normal = orient(mix(na,nb,blend),turn);
  gl_Position = vec4(position.xy, -position.z*.5, 1.23-position.z*.22);
}`

type Vector = [number, number, number]
type Part = { center: Vector, size: Vector, radius: number, color: number, tilt: Vector }
const blue = 1
const ink = -1
const origin: Vector = [0, 0, 0]

function box(center: Vector, size: Vector, radius: number, color = 0, tilt = origin): Part {
  return { center, size, radius, color, tilt }
}
function ring(center: Vector, radius: number, thickness: number, tilt: Vector, color = 0) {
  return box(center, [radius, 0, 0], -thickness, color, tilt)
}

const models = {
  servers: {
    turn: [.4, -.56, -.07],
    parts: (t: number) => [-1, 0, 1].flatMap(i => {
      const y = i * (.45 + t * .055)
      return [
        box([0, y, 0], [.73, .172, .52], .105),
        box([-.12, y, .518], [.39, .039, .018], .018, ink),
        box([.49, y, .528], [.055, .055, .024], .024, blue),
      ]
    }),
  },
  phone: {
    turn: [.18, .46, -.21],
    parts: (t: number) => [
      box(origin, [.465, .925, .10], .099),
      box([0, 0, .083], [.432, .888, .045], .045, ink),
      box([0, 0, .123], [.402, .857, .018], .018, blue),
      box([0, .776, .143], [.117, .031, .01], .01, ink),
      box([0, -.797, .145], [.128, .01, .005], .005),
      box([.072, .28 + t * .1, .28], [.47, .149, .058], .056),
      box([-.25, .28 + t * .1, .345], [.063, .062, .012], .012, blue),
      box([.12, .315 + t * .1, .34], [.21, .015, .008], .008, ink),
      box([.05, .245 + t * .1, .34], [.14, .012, .006], .006, ink),
    ],
  },
  modules: {
    turn: [.53, -.65, -.11],
    parts: (t: number) => Array.from({ length: 8 }, (_, i) => {
      const d = .347 + t * .055 + (i === 7 ? .08 : 0)
      return box([i & 1 ? d : -d, i & 2 ? d : -d, i & 4 ? d : -d], [.305, .305, .305], .081, i === 7 ? blue : 0)
    }),
  },
  bag: {
    turn: [.22, -.45, .1],
    parts: (t: number) => [
      box([0, -.18, 0], [.695, .62, .325], .115),
      ring([0, .45 + t * .06, .17], .336, .073, origin, blue),
      ring([0, .45 + t * .06, -.17], .336, .073, origin),
      box([.35, .12, .382], [.128, .186, .039], .039, blue, [0, 0, -.28]),
      box([.378, .207, .424], [.032, .032, .014], .014),
    ],
  },
  code: {
    turn: [.12, -.25, .08],
    parts: (t: number) => [
      box(origin, [.089, .705, .111], .086, blue, [0, 0, -.32]),
      ...[-1, 1].flatMap(x => [-1, 1].map(y =>
        box([x * (.663 + .07 * t), y * .167, 0], [.312, .099, .11], .098, 0, [0, 0, -x * y * .73]))),
    ],
  },
  links: {
    turn: [.26, -.14, .57],
    parts: (_t: number, promotion: number) => {
      const x = .568 - promotion * .29
      return [
        ring([-x, 0, 0], .433, .112, [-.52, 0, 0]),
        ring([x, 0, 0], .433, .112, [.15 + promotion * .9, 0, 0], blue),
      ]
    },
  },
  signal: {
    turn: [.26, -.51, -.09],
    parts: (t: number) => [0, 1, 2, 3].map(i => {
      const h = .19 + i * .18 + t * .022 * i
      return box([(i - 1.5) * .435, h - .68, 0], [.172, h, .19], .105, i === 3 ? blue : 0)
    }),
  },
} satisfies Record<string, { turn: Vector, parts: (t: number, promotion: number) => Part[] }>

type Model = keyof typeof models

export function createCareerScene(canvas: HTMLCanvasElement) {
  const studio = createStudio(canvas, vertex)
  if (!studio) return
  const { gl, program } = studio
  const turn = gl.getUniformLocation(program, "turn")
  const blend = gl.getUniformLocation(program, "blend")
  const enamel = gl.getUniformLocation(program, "enamel")
  const pieces = gl.getUniformLocation(program, "pieces[0]")
  const data = new Float32Array(24)
  const put = (part: Part, offset: number) => {
    data.set(part.center, offset)
    data.set(part.size, offset + 4)
    data[offset + 7] = part.radius
    data.set(part.tilt, offset + 8)
  }
  // Small parts collapse to the center when the next model has fewer pieces.
  const empty = box(origin, origin, 0)
  return {
    draw(from: Model, to: Model, t: number, promotion: number, progress: number) {
      const size = Math.min(1120, Math.round(canvas.clientWidth * Math.min(2, Math.max(1.6, devicePixelRatio))))
      if (size !== canvas.width) canvas.width = canvas.height = size
      gl.viewport(0, 0, size, size)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      const a = models[from]
      const b = models[to]
      const phase = Math.sin(progress * Math.PI * 16)
      const start = a.parts(phase, promotion)
      const end = a === b ? start : b.parts(phase, promotion)
      const mix = (x: number, y: number) => x + (y - x) * t
      const swing = from === to ? 0 : Math.sin(Math.PI * t)
      gl.uniform3f(turn, mix(a.turn[0], b.turn[0]) + phase * .05,
        mix(a.turn[1], b.turn[1]) + phase * .12 + swing * 1.22, mix(a.turn[2], b.turn[2]) + swing * .3)
      gl.uniform1f(blend, t)
      for (let i = 0; i < Math.max(start.length, end.length); i++) {
        const first = start[i] ?? empty
        const last = end[i] ?? empty
        put(first, 0)
        put(last, 12)
        gl.uniform4fv(pieces, data)
        gl.uniform1f(enamel, mix(first.color, last.color))
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 33 * 130)
      }
    },
    dispose() { gl.deleteProgram(program) },
  }
}
