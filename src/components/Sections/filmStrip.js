/* ==========================================================================
   Sarmal film şeridi — WebGL.
   Her kare silindire sarılı, kavisli bir yüzeydir: ışık üzerinden kayar,
   kenarları içe kıvrılır, deliklerinden arkadaki sarım görünür.
   Ölçüler gerçek 35mm fotoğraf filmi (mm): şerit 35 · kare 36×24 · 8 delik
   ========================================================================== */

const STEP = Math.PI / 5 // kare başına dönüş → 10 kare = 1 tur
const MM = 20 // dokuda 1 mm = 20 piksel
const W = 38 * MM
const H = 35 * MM
const SLICES = 14
const ROWS = 6

const VERT = `#version 300 es
precision highp float;
in vec2 aP;
uniform float uI, uS, uR, uH, uDy, uPersp;
uniform vec2 uRes;
out vec2 vUv; out vec3 vN; out vec3 vP;
vec3 tilt(vec3 p){
  float a=-0.17, b=-0.085;
  p.xy=vec2(p.x*cos(b)-p.y*sin(b), p.x*sin(b)+p.y*cos(b));
  p.yz=vec2(p.y*cos(a)-p.z*sin(a), p.y*sin(a)+p.z*cos(a));
  return p;
}
void main(){
  float t=uI+aP.x-.5-uS;
  float th=t*${STEP.toFixed(6)};
  float c=aP.y-.5;
  // c² terimi: filmin enine kıvrımı; sinüs: tam düzgün durmayan sarım
  float r=uR*(1.-.11*c*c+.014*sin((uI+aP.x)*1.7));
  vec3 p=tilt(vec3(r*sin(th), t*uDy+c*uH, r*cos(th)));
  vN=tilt(normalize(vec3(sin(th), c*.75, cos(th))));
  vP=p; vUv=aP;
  gl_Position=vec4(p.x*2./uRes.x, -p.y*2./uRes.y, 0., (uPersp-p.z)/uPersp);
}`

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; in vec3 vN; in vec3 vP;
uniform sampler2D uTex;
uniform vec3 uBg;
uniform float uGlow, uR, uPersp;
out vec4 o;
void main(){
  vec4 t=texture(uTex,vUv);
  vec3 V=normalize(vec3(0.,0.,uPersp)-vP);
  vec3 N=normalize(vN);
  bool front=dot(N,V)>0.;
  if(!front) N=-N;
  float ndv=max(dot(N,V),0.);
  vec3 pic=t.rgb;
  // Arka yüz: mat emülsiyon, görüntü silik
  if(!front) pic=mix(pic*.5, vec3(.15,.16,.145)*t.a, .6);
  vec3 L=normalize(vec3(-.55,-.5,.8));
  vec3 L2=normalize(vec3(.95,-.15,.35));
  float d=max(dot(N,L),0.);
  float s=max(dot(N,normalize(L+V)),0.);
  float s2=max(dot(N,normalize(L2+V)),0.);
  float shine=front?1.:.3;
  vec3 col=pic*(.42+.72*d);
  col+=t.a*shine*(pow(s,90.)*.3+pow(s,14.)*.085)*vec3(1.,.985,.94);
  col+=t.a*shine*(pow(s2,40.)*.2)*vec3(.86,.93,.88);
  col+=t.a*pow(1.-ndv,4.)*.22*vec3(.8,.86,.82);
  // Etkin kare: arkasından ışık geçiyormuş gibi
  vec2 m=smoothstep(vec2(.02,.15),vec2(.06,.19),vUv)*smoothstep(vec2(.02,.15),vec2(.06,.19),1.-vUv);
  if(front) col+=t.rgb*uGlow*.75*m.x*m.y;
  float depth=smoothstep(-1.1,.75,vP.z/uR);
  col=mix(uBg*t.a,col,mix(.3,1.,depth));
  o=vec4(col,t.a);
}`

/* ---- Doku: tek film karesi ---------------------------------------------- */
let grain
function grainTile() {
  if (grain) return grain
  grain = document.createElement('canvas')
  grain.width = grain.height = 256
  const g = grain.getContext('2d')
  const d = g.createImageData(256, 256)
  for (let i = 0; i < d.data.length; i += 4) {
    const v = Math.random() * 255
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v
    d.data[i + 3] = 255
  }
  g.putImageData(d, 0, 0)
  return grain
}

/* Boş kareler: odak dışı, pozlanmış ışık — görsel gelene kadar */
const EXPOSURES = [
  { base: ['#2b352f', '#0f1412'], spots: [[0.72, 0.3, 0.34, '#96b890'], [0.2, 0.9, 0.5, '#275a3c']] },
  { base: ['#171d1a', '#0c0f0e'], spots: [[0.28, 0.42, 0.22, '#c7c2b3'], [0.36, 0.5, 0.5, '#5c7a52']] },
  { base: ['#3c4b41', '#151b18'], spots: [[0.5, 1.05, 0.6, '#8c9487'], [0.85, 0.15, 0.25, '#275a3c']] },
]

function cover(g, img, x, y, w, h) {
  const k = Math.max(w / img.width, h / img.height)
  g.drawImage(img, x + (w - img.width * k) / 2, y + (h - img.height * k) / 2, img.width * k, img.height * k)
}

function drawFrame(i, item, img, last) {
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')

  // Taban
  const base = g.createLinearGradient(0, 0, 0, H)
  base.addColorStop(0, '#1b1c19')
  base.addColorStop(0.08, '#0b0f0d')
  base.addColorStop(0.92, '#0b0f0d')
  base.addColorStop(1, '#1b1c19')
  g.fillStyle = base
  g.fillRect(0, 0, W, H)

  // Görüntü alanı 36 × 24
  const [x, y, w, h] = [MM, 5.5 * MM, 36 * MM, 24 * MM]
  g.save()
  g.beginPath()
  g.roundRect(x, y, w, h, 9)
  g.clip()
  if (img) cover(g, img, x, y, w, h)
  else {
    const look = item
      ? { base: ['#275a3c', '#14261b'], spots: [[0.5, 0.42, 0.55, '#3a7a55']] }
      : EXPOSURES[((i % 3) + 3) % 3]
    const b = g.createLinearGradient(x, y, x, y + h)
    b.addColorStop(0, look.base[0])
    b.addColorStop(1, look.base[1])
    g.fillStyle = b
    g.fillRect(x, y, w, h)
    look.spots.forEach(([sx, sy, r, color]) => {
      const cx = x + w * sx
      const cy = y + h * sy
      const s = g.createRadialGradient(cx, cy, 0, cx, cy, w * r)
      s.addColorStop(0, color)
      s.addColorStop(1, `${color}00`)
      g.globalAlpha = 0.7
      g.fillStyle = s
      g.fillRect(x, y, w, h)
    })
    g.globalAlpha = 1
    if (item) {
      g.fillStyle = '#ece8da'
      g.font = '400 200px "Fraunces Variable", serif'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.letterSpacing = '-5px'
      g.fillText(item.year, x + w / 2, y + h / 2 + 10)
      g.letterSpacing = '0px'
    }
  }
  // Kenar kararması + gren
  const v = g.createRadialGradient(x + w / 2, y + h / 2, h * 0.35, x + w / 2, y + h / 2, w * 0.62)
  v.addColorStop(0, 'rgb(0 0 0 / 0)')
  v.addColorStop(1, 'rgb(0 0 0 / 0.55)')
  g.fillStyle = v
  g.fillRect(x, y, w, h)
  g.globalCompositeOperation = 'overlay'
  g.globalAlpha = 0.16
  g.fillStyle = g.createPattern(grainTile(), 'repeat')
  g.fillRect(x, y, w, h)
  g.restore()

  // Kenar baskısı: film adı, kare numarası, DX barkodu
  g.fillStyle = 'rgb(214 178 112 / 0.78)'
  g.font = '400 26px "Instrument Serif", serif'
  g.textBaseline = 'middle'
  g.textAlign = 'left'
  const n = ((i % 36) + 36) % 36
  if (last) {
    // Son kare (Now): imza yalnızca burada
    g.fillStyle = 'rgb(236 208 146 / 0.95)'
    g.font = '400 29px "Instrument Serif", serif'
    g.fillText('FERN FILM PRODUCTION', 60, 19)
    g.fillText('FERN', 600, 19)
  } else g.fillText('HISTORY', 60, 19)
  g.fillText(`${n + 1}`, 60, H - 19)
  g.fillText(`▸ ${n + 1}A`, 440, H - 19)
  for (let k = 0; k < 22; k++) if ((k * 7 + n * 5) % 3) g.fillRect(170 + k * 8, H - 28, 5, 18)

  // Delikler: gerçekten delik (saydam), kenarında ince ışık
  for (let k = 0; k < 8; k++) {
    const px = (k + 0.5) * 4.75 * MM - 0.99 * MM
    for (const py of [2 * MM, H - 4.8 * MM]) {
      g.beginPath()
      g.roundRect(px, py, 1.98 * MM, 2.8 * MM, 9)
      g.globalCompositeOperation = 'destination-out'
      g.fillStyle = '#000'
      g.fill()
      g.globalCompositeOperation = 'source-over'
      g.strokeStyle = 'rgb(226 224 210 / 0.3)'
      g.lineWidth = 2.5
      g.stroke()
    }
  }
  return c
}

/* ---- Yedek çizici (2B) ------------------------------------------------------
   WebGL yokken: aynı kareler, hafif eğik üç düz şerit hâlinde akar.
   Ortadaki şerit öndedir ve sıradaki yılı taşır; üst ve alt şerit ters yöne,
   soluk akar (sarmalın arka sarımları gibi). API çizicininkiyle aynıdır. */
function createFlatStrip(canvas, { items, per }) {
  const g = canvas.getContext('2d')
  if (!g) return null
  const last = (items.length - 1) * per
  const blanks = [0, 1, 2, 3, 4, 5].map((k) => drawFrame(k + 11, null))
  const keys = new Map()
  let dirty = true
  let dead = false
  items.forEach((item, n) => {
    const i = n * per
    keys.set(i, drawFrame(i, item, null, i === last))
    if (!item.src) return
    const img = new Image()
    img.onload = () => {
      if (dead) return
      keys.set(i, drawFrame(i, item, img, i === last))
      dirty = true
    }
    img.src = item.src
  })
  const frame = (i) => keys.get(i) || blanks[((i % 6) + 6) % 6]

  let size = [1, 1]
  let dpr = 1
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    size = [w, h]
    dirty = true
  }

  const ROWS = [
    { y: -1.12, dir: -1, alpha: 0.32, shift: 0.5, lit: false },
    { y: 1.12, dir: -1, alpha: 0.32, shift: 0.5, lit: false },
    { y: 0, dir: 1, alpha: 1, shift: 0, lit: true },
  ]
  let was = ''
  const render = (s) => {
    const sig = s.toFixed(5)
    if (!dirty && sig === was) return
    was = sig
    dirty = false
    const [w, h] = size
    const fh = Math.min(h * 0.29, w * 0.3)
    const fw = (fh * W) / H
    const reach = Math.ceil(w / fw) + 2
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, w, h)
    g.translate(w / 2, h / 2)
    g.rotate(-0.11)
    ROWS.forEach((row) => {
      const c = Math.round(s)
      for (let k = -reach; k <= reach; k++) {
        const i = c + k
        const x = (i - s + row.shift) * fw * row.dir
        // kenarlara doğru erir
        const fade = Math.max(0, 1 - Math.abs(x) / (w * 0.62))
        if (!fade) continue
        const near = row.lit ? Math.max(0, 1 - Math.abs(i - s) / 1.6) : 0
        g.globalAlpha = row.alpha * fade * (row.lit ? 0.62 + 0.38 * near : 1)
        // yan şeritler yalnızca boş kare taşır: yıl bir kez, önde görünür
        g.drawImage(row.lit ? frame(i) : blanks[(((i + 3) % 6) + 6) % 6], x - fw / 2, row.y * fh - fh / 2, fw + 0.5, fh)
      }
    })
    g.globalAlpha = 1
  }

  resize()
  return {
    resize,
    render,
    destroy() {
      dead = true
    },
  }
}

/* ---- Çizici ---------------------------------------------------------------
   items: duraklar · per: iki durak arası kare · lead: uçlardaki boş kareler */
export function createFilmStrip(canvas, { items, per, lead }) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true })
  // Tarayıcı WebGL vermiyorsa (donanım hızlandırma kapalı, sürücü engelli) şerit yine görünür
  if (!gl) return createFlatStrip(canvas, { items, per })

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
  const u = Object.fromEntries(
    ['uI', 'uS', 'uR', 'uH', 'uDy', 'uPersp', 'uRes', 'uBg', 'uGlow'].map((k) => [k, gl.getUniformLocation(prog, k)]),
  )

  const verts = []
  for (let a = 0; a < SLICES; a++)
    for (let b = 0; b < ROWS; b++) {
      const [x0, x1, y0, y1] = [a / SLICES, (a + 1) / SLICES, b / ROWS, (b + 1) / ROWS]
      verts.push(x0, y0, x1, y0, x0, y1, x0, y1, x1, y0, x1, y1)
    }
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'aP')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  gl.clearColor(0, 0, 0, 0)

  const aniso = gl.getExtension('EXT_texture_filter_anisotropic')
  const upload = (tex, source) => {
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8)
  }

  let dirty = true
  let dead = false
  const last = (items.length - 1) * per
  const blanks = [0, 1, 2, 3, 4, 5].map((k) => {
    const tex = gl.createTexture()
    upload(tex, drawFrame(k + 11, null))
    return tex
  })
  const frames = []
  for (let i = -lead; i <= last + lead; i++) {
    const item = i >= 0 && i <= last && i % per === 0 ? items[i / per] : null
    if (!item) {
      frames.push({ i, key: false, tex: blanks[((i % 6) + 6) % 6] })
      continue
    }
    const tex = gl.createTexture()
    upload(tex, drawFrame(i, item, null, i === last))
    frames.push({ i, key: true, tex })
    if (item.src) {
      const img = new Image()
      img.onload = () => {
        if (dead) return
        upload(tex, drawFrame(i, item, img, i === last))
        dirty = true
      }
      img.src = item.src
    }
  }

  let R = 100
  let size = [1, 1]
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    size = [w, h]
    R = Math.min(w * 0.33, h * 0.42)
    dirty = true
  }

  let was = ''
  /** s: öndeki karenin kesirli sırası · bg: "rgb(r, g, b)" */
  const render = (s, bg) => {
    const sig = `${s.toFixed(5)}|${bg}`
    if (!dirty && sig === was) return
    was = sig
    dirty = false
    const rgb = (bg.match(/[\d.]+/g) || [0, 0, 0]).map((v) => v / 255)

    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform2f(u.uRes, size[0], size[1])
    gl.uniform1f(u.uR, R)
    gl.uniform1f(u.uH, (R * STEP * 35) / 38)
    gl.uniform1f(u.uDy, R * 0.074)
    gl.uniform1f(u.uPersp, R * 4.6)
    gl.uniform1f(u.uS, s)
    gl.uniform3f(u.uBg, rgb[0], rgb[1], rgb[2])

    // Arkadan öne çiz: deliklerden arkadaki sarım görünsün
    frames
      .filter((f) => Math.abs(f.i - s) < 22)
      .sort((p, q) => Math.cos((p.i - s) * STEP) - Math.cos((q.i - s) * STEP))
      .forEach((f) => {
        gl.bindTexture(gl.TEXTURE_2D, f.tex)
        gl.uniform1f(u.uI, f.i)
        gl.uniform1f(u.uGlow, f.key ? Math.max(0, 1 - Math.abs(f.i - s) / 1.6) : 0)
        gl.drawArrays(gl.TRIANGLES, 0, verts.length / 2)
      })
  }

  resize()
  return {
    resize,
    render,
    destroy() {
      dead = true
      new Set([...blanks, ...frames.map((f) => f.tex)]).forEach((t) => gl.deleteTexture(t))
      gl.deleteBuffer(buffer)
      gl.deleteProgram(prog)
    },
  }
}
