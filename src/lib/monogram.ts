import { createStudio } from "./studio"

// A twisted elliptical ribbon swept along two opposing arcs. The end caps
// taper with a quarter turn so their highlights continue around the tips.
const vertex = `#version 300 es
precision highp float;
uniform vec3 turn;
uniform vec4 sphere;
uniform int shape;
uniform float morph;
uniform float part;
out vec3 normal;
out vec3 position;
const float PI = 3.14159265;

mat2 rotate(float a) {
  return mat2(cos(a), sin(a), -sin(a), cos(a));
}

vec3 ribbon(float u, float v) {
  float t = max(-1., min(1., u));
  float a = abs(t) * 4.65;
  vec3 center = vec3(.55 * sign(t)*sin(a), -.385*(2.*smoothstep(-.135,.135,t)-1.)*(1.-cos(a)), .25*sin(4.9*t));
  vec3 tangent = normalize(vec3(.55*cos(a), -.385*sin(a)*smoothstep(0.,.11,abs(t)), .259*cos(4.9*t)));
  vec3 across = normalize(vec3(-tangent.y, tangent.x, 0.));
  vec3 depth = cross(tangent, across);
  float cap = max(0., abs(u)-1.) * 7.85398;
  center += tangent * sign(t) * .15*sin(cap);
  vec2 section = rotate(.96*sin(t*3.8+.3)+.5) * vec2(.278*cos(v), .15*sin(v));
  return center + cos(cap) * (across*section.x + depth*section.y);
}

// Three equal pieces of the S become two chevrons and a slash.
vec3 glyph(float u, float v) {
  float t = clamp(u, -1., 1.);
  float radius = .105;
  float corner = sqrt(t*t+.07);
  vec2 center = vec2(part*(.95-.46*corner) - .075*t, -.345*t);
  vec2 tangent = normalize(vec2(-.46*part*t/corner - .075, -.345));
  if (part == 0.) {
    center = vec2(.18,.54)*t;
    tangent = normalize(vec2(.18,.54));
  }
  float cap = max(0., abs(u)-1.) * 7.85398;
  center += radius * tangent * sign(t) * sin(cap);
  vec2 across = vec2(-tangent.y, tangent.x);
  return vec3(center,0.) + radius*cos(cap)*vec3(across*cos(v),sin(v));
}

vec3 stroke(float u, float v) {
  if (morph == 0.) return ribbon(u,v);
  if (morph == 1.) return glyph(u,v);
  // Separate the pieces along the viewing axis as the model turns sideways.
  float arc = 4.*morph*(1.-morph);
  return mix(ribbon((u+part*2.4)/3.,v),glyph(u,v),morph)
    + vec3(0.,-.12,-.64)*part*arc;
}

vec3 orient(vec3 p) {
  p.yz = rotate(turn.x) * p.yz;
  p.xz = rotate(turn.y) * p.xz;
  p.xy = rotate(turn.z) * p.xy;
  return p;
}

void main() {
  int row = gl_VertexID / 194;
  float u = float(row + gl_VertexID % 2) / 288.;
  float v = float((gl_VertexID % 194)/2) * PI / 48.;
  if (shape == 1) {
    u *= 6.*PI;
    vec3 radial = vec3(cos(u), 0., sin(u));
    normal = orient(radial*cos(v)+vec3(0.,sin(v),0.));
    position = orient(radial*.74 + vec3(0.,sphere.y,0.)) + normal*.123;
  } else if (sphere.w > 0.) {
    float a = u*PI*6.;
    normal = vec3(sin(a)*cos(v),cos(a),sin(a)*sin(v));
    position = sphere.xyz + normal*sphere.w;
  } else {
    u = u*(morph == 0. ? 2.4 : 7.2)-1.2;
    vec3 du = stroke(u+.0005,v) - stroke(u-.0005,v);
    vec3 dv = stroke(u,v+.001) - stroke(u,v-.001);
    normal = orient(normalize(cross(dv,du)));
    position = orient(stroke(u,v));
  }
  gl_Position = vec4(position.xy, -position.z*.5, 1.23-position.z*.22);
}`

export function createMonogram(canvas: HTMLCanvasElement, shape: "initial" | "stack") {
  const studio = createStudio(canvas, vertex)
  if (!studio) return
  const { gl, program } = studio
  gl.uniform1i(gl.getUniformLocation(program, "shape"), Number(shape === "stack"))
  const turn = gl.getUniformLocation(program, "turn")
  const sphere = gl.getUniformLocation(program, "sphere")
  const morph = gl.getUniformLocation(program, "morph")
  const part = gl.getUniformLocation(program, "part")

  const drops = [[-.89, .72, .114, 0], [1.04, -.065, .06, .49], [.87, -.74, .152, 0]]
  return {
    draw(yaw: number, pitch: number, roll: number, phase = 0, blend = 0) {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.uniform3f(turn, pitch, yaw, roll)
      if (shape === "stack") {
        for (const layer of [-1, 0, 1]) {
          gl.uniform4f(sphere, 0, layer * (.4 + .09 * Math.sin(phase)), 0, 0)
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 96 * 194)
        }
        return
      }
      gl.uniform4f(sphere, 0, 0, 0, 0)
      gl.uniform1f(morph, blend)
      if (blend > 0) {
        for (const segment of [-1, 0, 1]) {
          gl.uniform1f(part, segment)
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 96 * 194)
        }
      } else {
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 288 * 194)
      }
      for (const [x, y, r, lift] of drops) {
        const angle = phase + x * 3
        gl.uniform4f(sphere, x + .052 * Math.cos(angle), y + .08 * Math.sin(angle) + blend * lift, .15 * Math.cos(angle), r)
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 48 * 194)
      }
    },
    dispose() {
      gl.deleteProgram(program)
    },
  }
}
