/* ==========================================================================
   Serbest film şeridi — WebGL (Philosophy).
   Makaradan boşalmış bir şerit gibi aşağı doğru kıvrılarak iner: sağa sola
   salınır, kendi ekseninde döner, yer yer arka yüzünü gösterir.
   Şeridin biçimi sabittir; scroll kamerayı şerit boyunca aşağı taşır.
   Doku shader'da çizilir: siyah taban, gerçek delikler (arkası görünür),
   yarı saydam gümüş kareler. Tüm ölçüler şerit genişliği (W) cinsindendir.
   ========================================================================== */

const T0 = -14 // şeridin başı (kameranın üstünde kalan pay)
const T1 = 132 // şeridin sonu: en uzun yolculuğa yeter
const STEP = 0.05
const PERSP = 7

/* Orta çizgi: şerit sağa sola savrulur; savrulmanın ortasında inişi yavaşlar,
   böylece düz bir dalga değil, S biçiminde kıvrımlar çizer */
const centre = (t) => [
  0.85 * Math.sin(0.7 * t + 0.4) + 0.16 * Math.sin(1.63 * t + 1.7),
  t - 0.6 * Math.sin(1.4 * t + 0.8),
  0.7 * Math.sin(0.7 * t + 2.0),
]
/* Şeridin kendi ekseni etrafındaki dönüşü (radyan): dönemeçlerde yatar */
const twist = (t) => 0.1 + 1.0 * Math.sin(0.7 * t + 1.2) + 0.3 * Math.sin(1.9 * t + 0.2)

const VERT = `#version 300 es
precision highp float;
in vec3 aP; in vec3 aN; in vec2 aUv;
uniform vec2 uRes;
uniform float uW, uCam;
out vec2 vUv; out vec3 vN; out float vZ;
void main(){
  vec3 p=aP*uW;
  p.y-=uCam;
  float k=${PERSP}.*uW/(${PERSP}.*uW-p.z);
  vUv=aUv; vN=aN; vZ=aP.z;
  gl_Position=vec4(p.x*k*2./uRes.x, -p.y*k*2./uRes.y, 0., 1.);
}`

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; in vec3 vN; in float vZ;
uniform vec3 uBg;
out vec4 o;
float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x), mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x), f.y);
}
float box(vec2 p, vec2 b, float r){
  vec2 q=abs(p)-b+r;
  return length(max(q,0.))+min(max(q.x,q.y),0.)-r;
}
void main(){
  vec3 N=normalize(vN);
  bool front=N.z>0.;
  if(!front) N=-N;
  vec3 V=vec3(0.,0.,1.);
  vec3 L=normalize(vec3(-.45,-.55,.7));
  float d=max(dot(N,L),0.);
  float s=pow(max(dot(N,normalize(L+V)),0.),48.);
  float s2=pow(max(dot(N,normalize(vec3(.7,.2,.68)+V)),0.),18.);
  float u=vUv.x, v=vUv.y, fv=fract(v);

  // Delikler: kare başına sekiz, iki kenarda
  float hd=box(vec2(min(abs(u-.078),abs(u-.922)), abs(fract(v*8.)-.5)/8.), vec2(.044,.036), .014);
  float hole=1.-smoothstep(-fwidth(hd),fwidth(hd),hd);
  // Kare penceresi
  float wd=box(vec2(u-.5,fv-.5), vec2(.325,.455), .018);
  float win=1.-smoothstep(-fwidth(wd),fwidth(wd),wd);

  // Taban: parlak siyah selüloit
  float id=floor(v);
  float grain=hash(gl_FragCoord.xy)-.5;
  // Taban: parlak siyah selüloit; boyuna ince çizikler ışığı kırar
  float streak=noise(vec2(u*90.,v*.7));
  vec3 base=vec3(.036,.034,.03)*(.55+.95*d)+s*(.36+.3*streak)+s2*.1;
  // Deliğin pahı: kesilen kenar ışık tutar
  base+=(1.-smoothstep(0.,.012,abs(hd-.004)))*vec3(.3,.31,.28)*(.25+.75*d);
  // Kenar baskısı: delik sırasının dışında kehribar çizgiler, kare başına bir üçgen
  float edge=step(u,.026)+step(.974,u);
  float code=step(.52,hash(vec2(floor(v*46.),id)))*step(.18,fv)*step(fv,.62);
  float tick=step(abs(fv-.84),.05*(1.-abs(u-.5)*2.)+.006);
  base+=edge*max(code,tick)*vec3(.62,.44,.2)*(.3+.5*d);
  // Kenar: şeridin kesiti ince bir ışık çizgisi tutar
  float rim=1.-smoothstep(0.,.022,min(u,1.-u));
  base+=rim*vec3(.34,.36,.33)*(.35+.65*d);
  // Pencere: yarı saydam gümüş; eğildikçe daha çok ışık tutar
  // Pozlanmış görüntü: her karede başka bir yoğunluk haritası (negatif gibi)
  vec2 q=vec2(u*2.6,fv*2.2)+id*vec2(7.3,3.1);
  float dens=smoothstep(.25,.85,noise(q)*.65+noise(q*2.7+4.)*.35);
  dens*=step(.22,hash(vec2(id,9.)));   // bazı kareler boş kalır
  vec3 glass=mix(vec3(.56,.58,.53),vec3(.95,.95,.9),d)*(.8+.3*fv);
  glass=mix(glass,glass*vec3(.34,.33,.3),dens*.8);
  if(!front) glass*=.7;
  glass+=s*(.55+.25*streak)+s2*.18+grain*.05;
  float ga=clamp(.5+.3*(1.-N.z)+.14*d+s*.5+dens*.32,0.,.95);

  vec3 col=mix(base,glass,win);
  float a=mix(.98,ga,win)*(1.-hole);
  // Uzaktaki kıvrımlar zemine doğru solar
  col=mix(mix(uBg,col,.6),col,smoothstep(-1.1,.5,vZ));
  o=vec4(col*a,a);
}`

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = (a) => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1
  return [a[0] / l, a[1] / l, a[2] / l]
}

/* Şeridin tamamı bir kez hesaplanır: köşe = konum(3) + normal(3) + uv(2) */
function build() {
  const n = Math.round((T1 - T0) / STEP) + 1
  const data = new Float32Array(n * 2 * 8)
  const depth = new Float32Array(n)
  let length = 0
  let prev = centre(T0)
  for (let i = 0; i < n; i++) {
    const t = T0 + i * STEP
    const c = centre(t)
    const a = centre(t - 0.01)
    const b = centre(t + 0.01)
    const tan = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]])
    const side = unit([tan[1], -tan[0], 0]) // ekran düzleminde, şeride dik
    const up = cross(tan, side)
    const th = twist(t)
    const dir = [0, 1, 2].map((k) => Math.cos(th) * side[k] + Math.sin(th) * up[k])
    const nrm = unit(cross(tan, dir))
    length += Math.hypot(c[0] - prev[0], c[1] - prev[1], c[2] - prev[2])
    prev = c
    depth[i] = c[2]
    for (let e = 0; e < 2; e++) {
      const o = (i * 2 + e) * 8
      const w = e - 0.5
      data.set([c[0] + dir[0] * w, c[1] + dir[1] * w, c[2] + dir[2] * w, ...nrm, e, length], o)
    }
  }
  return { n, data, depth }
}

export function createFilmRibbon(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true })
  if (!gl) return null

  const shader = (type, src) => {
    const s = gl.createShader(type)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s))
    return s
  }
  const prog = gl.createProgram()
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  gl.useProgram(prog)
  const u = Object.fromEntries(['uRes', 'uW', 'uCam', 'uBg'].map((k) => [k, gl.getUniformLocation(prog, k)]))

  const { n, data, depth } = build()
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
  ;[
    ['aP', 3, 0],
    ['aN', 3, 12],
    ['aUv', 2, 24],
  ].forEach(([name, size, offset]) => {
    const loc = gl.getAttribLocation(prog, name)
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 32, offset)
  })
  const indices = new Uint16Array((n - 1) * 6)
  const indexBuffer = gl.createBuffer()
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer)

  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  gl.clearColor(0, 0, 0, 0)

  let W = 100
  let size = [1, 1]
  let dirty = true
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    size = [w, h]
    W = Math.min(w * 0.37, h * 0.36)
    dirty = true
  }

  let was = ''
  /** cam: şerit boyunca inilen yol (piksel) · bg: "rgb(r, g, b)" */
  const render = (cam, bg) => {
    const sig = `${cam.toFixed(2)}|${bg}`
    if (!dirty && sig === was) return
    was = sig
    dirty = false
    const rgb = (bg.match(/[\d.]+/g) || [0, 0, 0]).map((v) => v / 255)

    // Yalnızca ekrandaki parçalar; arkadan öne çizilir (şerit kendi üstünden geçer)
    const half = size[1] / 2 / W + 2.5
    const from = Math.max(0, Math.floor((cam / W - half - T0) / STEP))
    const to = Math.min(n - 1, Math.ceil((cam / W + half - T0) / STEP))
    const order = []
    for (let i = from; i < to; i++) order.push(i)
    order.sort((p, q) => depth[p] + depth[p + 1] - depth[q] - depth[q + 1])
    order.forEach((i, k) => {
      const v = i * 2
      indices.set([v, v + 1, v + 2, v + 2, v + 1, v + 3], k * 6)
    })

    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform2f(u.uRes, size[0], size[1])
    gl.uniform1f(u.uW, W)
    gl.uniform1f(u.uCam, cam)
    gl.uniform3f(u.uBg, rgb[0], rgb[1], rgb[2])
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices.subarray(0, order.length * 6), gl.DYNAMIC_DRAW)
    gl.drawElements(gl.TRIANGLES, order.length * 6, gl.UNSIGNED_SHORT, 0)
  }

  resize()
  return {
    resize,
    render,
    destroy() {
      gl.deleteBuffer(buffer)
      gl.deleteBuffer(indexBuffer)
      gl.deleteProgram(prog)
    },
  }
}
