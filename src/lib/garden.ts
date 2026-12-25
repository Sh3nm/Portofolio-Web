// The same camera renders an intact backdrop, curved rose petals in front of it,
// then individual samples of the backdrop flying out of the frame.
const vertex = `#version 300 es
precision highp float;
uniform vec2 resolution;
uniform float progress, time;
uniform bool petals;
out vec2 uv;
out vec3 surface;
out float light;

float random(float x) {
  uint n = uint(x) * 747796405u + 2891336453u;
  n = ((n >> ((n >> 28u) + 4u)) ^ n) * 277803737u;
  return float((n >> 22u) ^ n) / 4294967296.;
}
mat2 rotate(float a) {
  return mat2(cos(a), sin(a), -sin(a), cos(a));
}
vec4 project(vec2 p) {
  return vec4(p * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
}

void landscape(float id, float aspect) {
  // One quad is sufficient until the question has been answered.
  float columns = floor(clamp(resolution.x / 12., 60., 160.));
  vec2 grid = progress < .61 ? vec2(1.) : vec2(columns, ceil(columns / aspect));
  vec2 corner = vec2(gl_VertexID % 2, gl_VertexID / 2) - .5;
  vec2 center = (vec2(mod(id,grid.x), floor(id/grid.x)) + .5) / grid;
  float grain = random(id + 47.);
  float wave = progress - .042 * grain - .098 * (1. - center.y);
  float samplePixel = smoothstep(.61, .72, progress - .018 * grain);
  float scatter = smoothstep(.712, .866, wave);
  vec2 point = center + corner * (1. - samplePixel) / grid;

  // Pull out of the helmet reflection, then drift back toward the explorer.
  float reveal = smoothstep(.075, .29, progress);
  float approach = smoothstep(.28, .86, progress);
  float height = max(1., aspect * 941. / 1672.) *
    (1.02 + .55 * (1. - reveal) + .32 * approach);
  float horizon = mix(.46, .66, reveal) + .034 * approach;
  horizon = clamp(horizon, 1. - height * .34, height * .66);
  uv = (point - vec2(.5, horizon)) * vec2(aspect * 941. / 1672.,1.) / height
       + vec2(.5,.66);

  float spin = random(id + 3.) - .5;
  float depth = 1. - scatter * (.35 + grain * .55);
  vec2 drift = vec2(spin * .42, -.1 - .5 * random(id + 27.)) * scatter;
  vec2 tile = rotate(spin * 9. * scatter) * corner * (1. - scatter) / grid;
  vec2 screen = .5 + (center - .5 + drift + tile) / depth;
  float bottomFade = smoothstep(.72,.81,progress) * smoothstep(.76,1.,screen.y);
  light = (1. - smoothstep(0., .83, scatter)) * (1. - bottomFade);
  surface = vec3(screen, 0.);
  gl_Position = project(screen);
}

void petal(float id, float aspect) {
  // Ten quad strips form a cupped, tapered petal with a notched outer lip.
  int strip = gl_VertexID / 24;
  int i = gl_VertexID % 24;
  float u = clamp(float(i / 2 - 1) / 9., 0., 1.) * 2. - 1.;
  float v = float(strip + i % 2) * .2 - 1.;
  if (i == 0) v += .2;
  if (i == 23) v -= .2;
  float seed = random(id);
  float phase = seed * 6.283 + time * (.44 + seed * .27) + progress * 12.;
  float x = u * sqrt(max(.001,1.-v*v)) * (.82 + .28*v);
  float y = v - .1 * exp(-35.*x*x) * max(v, 0.);
  float z = .36*x*x + .17*y*y + .1*sin(x*5.+phase)*y;
  vec3 petal = vec3(x,y,z);
  vec3 normal = vec3(-.72*x - .5*cos(x*5.+phase)*y, -.34*y - .1*sin(x*5.+phase), 1.);
  mat2 tilt = rotate(phase + id), yaw = rotate(phase * .85), spin = rotate(id + phase * .76);
  petal.yz = tilt * petal.yz;
  petal.xz = yaw * petal.xz;
  petal.xy = spin * petal.xy;
  normal.yz = tilt * normal.yz;
  normal.xz = yaw * normal.xz;
  normal.xy = spin * normal.xy;
  surface = normal;
  uv = vec2(u, v);

  // Wind is slow while idle. Scrolling moves the camera through the flock.
  float depth = .54 + mod(random(id+13.) * 9. - progress*8. + 9., 9.);
  vec2 origin = vec2(random(id+65.) - .5, random(id+32.) - .5);
  origin += vec2(.095 * sin(phase * .71), .105 * cos(phase*.66 + id));
  vec2 center = vec2(.5, .57) + origin * (.72 + 1.6 / depth);
  float radius = (.024 + .033*random(id+7.)) / depth;
  vec2 screen = center + petal.xy * vec2(1./aspect,1.) * radius;
  float focus = length((center - vec2(.5, .45)) * vec2(1.55, 2.));
  float helmet = length((center - vec2(.5, .66)) * vec2(aspect, 1.));
  light = smoothstep(.54,1.,depth) * (1.-smoothstep(7.5,9.54,depth))
        * smoothstep(.06, .23, progress) * (1.-smoothstep(.65,.79,progress))
        * smoothstep(.05, .145, helmet)
        * mix(.09,1.,smoothstep(.3,.57,focus));
  gl_Position = project(screen);
}

void main() {
  float aspect = resolution.x / resolution.y;
  if (petals) petal(float(gl_InstanceID + 1), aspect);
  else landscape(float(gl_InstanceID), aspect);
}`

const fragment = `#version 300 es
precision highp float;
uniform bool petals;
uniform sampler2D field;
uniform vec2 resolution;
uniform float progress;
in vec2 uv;
in vec3 surface;
in float light;
out vec4 color;

// Match the expanding CSS aperture with a reflective rim that melts into the sky.
vec3 lens(vec3 scene) {
  float radius = max(.5, .8 * length(resolution) * .707107 * pow(progress / .22, 3.));
  vec2 p = (surface.xy - vec2(.5, .43)) * resolution / radius;
  float r = length(p);
  vec3 n = vec3(p, sqrt(max(0., 1. - r*r)));
  vec3 ray = reflect(vec3(0.,0.,-1.), n);
  float stripe = ray.y + .28*ray.x;
  vec3 silver = mix(vec3(.05,.06,.14), vec3(.92,.94,1.), smoothstep(-.28,.45,stripe));
  silver = mix(silver, vec3(.06,.18,.88), 1. - smoothstep(.0,.24,abs(stripe+.31)));
  float reveal = smoothstep(.035, .125, progress);
  float rim = smoothstep(.48,1.,r) * (1. - smoothstep(.105,.2,progress));
  vec3 glass = mix(scene, silver, mix(1.,rim,reveal));
  float glint = 1. - smoothstep(.0,.19,length(p + vec2(.38,.52)));
  return glass + .58 * glint * (1. - smoothstep(.055,.14,progress));
}

void main() {
  if (petals) {
    vec3 n = normalize(surface);
    float shine = abs(dot(n, normalize(vec3(-.45,-.84,.22))));
    float edge = pow(abs(uv.x), 5.);
    vec3 velvet = mix(vec3(.26,.012,.045), vec3(.83,.075,.105), shine);
    velvet += vec3(.17,.074,.064) * (edge + max(uv.y,0.) * .6);
    color = vec4(velvet * (.84 + .16*uv.y), light);
  } else {
    vec3 c = texture(field, uv).rgb;
    if (progress < .2) c = lens(c);
    float vignette = smoothstep(.23, .81, distance(surface.xy, vec2(.5,.52)));
    color = vec4(c * (1. - .25 * vignette), light);
  }
}`

function prepare(gl: WebGL2RenderingContext, image: HTMLImageElement) {
  const program = gl.createProgram()
  if (!program) return
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)
    if (!shader) {
      gl.deleteProgram(program)
      return
    }
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  const texture = gl.createTexture()
  if (!gl.getProgramParameter(program, gl.LINK_STATUS) || !texture) {
    gl.deleteProgram(program)
    gl.deleteTexture(texture)
    return
  }
  gl.useProgram(program)
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
  gl.clearColor(1, 1, 1, 1)
  const resolution = gl.getUniformLocation(program, "resolution")
  const petals = gl.getUniformLocation(program, "petals")
  const progress = gl.getUniformLocation(program, "progress")
  const time = gl.getUniformLocation(program, "time")
  return {
    render(t: number, seconds: number) {
      const width = gl.drawingBufferWidth
      const height = gl.drawingBufferHeight
      const columns = Math.floor(Math.min(160, Math.max(60, width / 12)))
      gl.viewport(0, 0, width, height)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform2f(resolution, width, height)
      gl.uniform1f(progress, t)
      gl.uniform1f(time, seconds)
      gl.uniform1i(petals, 0)
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, t < .61 ? 1 : columns * Math.ceil(columns * height / width))
      if (t > .06 && t < .79) {
        gl.uniform1i(petals, 1)
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 240, width < height ? 95 : 240)
      }
    },
    dispose() {
      gl.deleteTexture(texture)
      gl.deleteProgram(program)
    },
  }
}

export function createGarden(canvas: HTMLCanvasElement) {
  const image = new Image()
  let renderer: ReturnType<typeof prepare>
  let frame = 0
  let progress = 0

  function draw(now: number) {
    frame = 0
    if (!renderer || progress <= 0 || progress >= 1) return
    renderer.render(progress, now / 1000)
    if (!canvas.dataset.live) canvas.dataset.live = "true"
    if (progress > .06 && progress < .79) frame = requestAnimationFrame(draw)
  }
  function request() {
    if (!frame && renderer) frame = requestAnimationFrame(draw)
  }
  const resize = new ResizeObserver(() => {
    const ratio = Math.min(1.6, devicePixelRatio, 2304 / Math.max(canvas.clientWidth, canvas.clientHeight))
    canvas.width = Math.round(canvas.clientWidth * ratio)
    canvas.height = Math.round(canvas.clientHeight * ratio)
    request()
  })
  function fallback() {
    delete canvas.dataset.live
    cancelAnimationFrame(frame)
    frame = 0
    renderer?.dispose()
    renderer = undefined
  }
  image.onload = () => {
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: true })
    if (!gl) return
    renderer = prepare(gl, image)
    if (renderer) resize.observe(canvas)
  }
  image.src = "/roses.webp"
  canvas.addEventListener("webglcontextlost", fallback)
  return {
    seek(t: number) {
      progress = t
      request()
    },
    dispose() {
      image.onload = null
      resize.disconnect()
      canvas.removeEventListener("webglcontextlost", fallback)
      fallback()
    },
  }
}
