// Reflect a continuous photographic studio environment, with dark flags,
// two broad softboxes and a blue side light, without loading an HDR file.
const fragment = `#version 300 es
precision highp float;
in vec3 normal;
in vec3 position;
uniform float enamel;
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
  if (enamel != 0.) {
    vec3 coat = enamel > 0. ? vec3(.025,.18,.97) : vec3(.015,.025,.065);
    vec3 gloss = coat*(.76+.27*n.y+.18*position.x) + .42*c*pow(max(0.,c.b),3.);
    c = mix(c,gloss,abs(enamel));
  }
  color = vec4(c,1.);
}`

export function createStudio(canvas: HTMLCanvasElement, vertex: string) {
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
  return { gl, program }
}
