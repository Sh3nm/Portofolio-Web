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

// A single continuous knot for the career path and three toroids for the stack.
vec3 loop(float u) {
  return .285 * vec3(sin(u)+2.*sin(2.*u), cos(u)-2.*cos(2.*u), -1.15*sin(3.*u));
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
    u *= 2.*PI;
    vec3 tangent = normalize(loop(u+.001)-loop(u-.001));
    vec3 side = normalize(cross(tangent,vec3(0.,0.,1.)));
    normal = orient(side*cos(v)+cross(tangent,side)*sin(v));
    position = orient(loop(u)) + .157*normal;
  } else if (shape == 2) {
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

// Reflect a continuous photographic studio environment, with dark flags,
// two broad softboxes and a blue side light, without loading an HDR file.
const fragment = `#version 300 es
precision highp float;
in vec3 normal;
in vec3 position;
out vec4 color;
float band(float x, float width, float blur) {
  return 1.-smoothstep(width,width+blur,abs(x));
}
void main(){
  vec3 n = normalize(normal);
  vec3 view = normalize(vec3(0.,0.,5.59)-position);
  vec3 r = reflect(-view,n);
  float h = r.y + .16*r.x - .13*r.z;
  vec3 ink = vec3(.025,.044,.095);
  vec3 steel = vec3(.63,.67,.75);
  vec3 blue = vec3(.045,.22,.97);
  vec3 c = mix(steel,vec3(.97),smoothstep(-1.,-.19,h));
  c = mix(c,ink,.94*band(h-.04,.08,.21));
  c = mix(c,vec3(.98,.99,1.),smoothstep(.09,.67,h));
  c = mix(c,blue,band(h+.14,.035,.17)*smoothstep(-.7,.2,r.x));
  c = mix(c,ink,band(r.x+.72*r.z-.28,.11,.19)*smoothstep(-.2,.46,h));
  c = mix(c,blue,band(r.z+.42*r.y+.08,.09,.25)*smoothstep(.08,.85,r.x));
  c = mix(c,vec3(.99),band(r.z-.18,.05,.045)*smoothstep(.1,.56,h));
  c = mix(c,ink,.78*band(r.z-.55,.018,.14)*smoothstep(.1,.62,-r.y));
  c += .15*band(h-.02,.004,.028);
  c *= .89+.11*n.y+.06*position.z;
  c = mix(c,blue,.88*band(r.x-.31*r.z+.62,.035,.15)*smoothstep(-.1,.85,-r.y));
  c += .17*band(h+.29,.01,.045);
  c = mix(c,ink,.65*pow(1.-abs(dot(n,view)),9.));
  color = vec4(c,1.);
}`

export function createMonogram(canvas: HTMLCanvasElement, shape: "initial" | "knot" | "stack") {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true })
  if (!gl) return
  const program = gl.createProgram()
  if (!program) return
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)
    if (!shader) return
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return
  }
  gl.useProgram(program)
  gl.enable(gl.DEPTH_TEST)
  gl.uniform1i(gl.getUniformLocation(program, "shape"), ["initial", "knot", "stack"].indexOf(shape))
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
      if (shape === "knot") return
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
