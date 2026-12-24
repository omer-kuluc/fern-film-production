/* Rüzgâr — hero logosu tek bir görseldir; parçalara bölmeden, bir WebGL
   yüzeyinde bükülerek salınır. Eğrelti dalı, R'nin kuyruğu ve dalın sapı
   bağlandıkları yerden esner (ucu en çok oynar); harfler taban çizgisinden
   çok hafif yatar. Rüzgâr 0 iken görüntü görselin kendisiyle aynıdır. */
import { gsap } from '../../lib/motion'

const VERT = `
attribute vec2 p;
varying vec2 vUv;
void main() {
  vUv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5);
  gl_Position = vec4(p, 0.0, 1.0);
}`

/* Koordinatlar görsel yüksekliği = 1 olacak biçimde (x: 0 → 1.777) */
const FRAG = `
precision highp float;
uniform sampler2D uTex;
uniform float uTime;
uniform float uWind;
varying vec2 vUv;
const float ASPECT = 1.7768;

/* a: bağlandığı yer · b: serbest uç · w: yarı genişlik */
vec2 limb(vec2 q, vec2 a, vec2 b, float w, float angle, float flutter) {
  vec2 ab = b - a;
  float len = length(ab);
  vec2 dir = ab / len;
  vec2 rel = q - a;
  float t = dot(rel, dir) / len;
  float side = dot(rel, vec2(-dir.y, dir.x));
  float tc = clamp(t, 0.0, 1.2);
  float mask = smoothstep(w * 1.5, w * 0.7, abs(side)) * smoothstep(-0.06, 0.12, t) * smoothstep(1.32, 1.12, t);
  float th = angle * tc * tc + flutter * sin(tc * 9.0 - uTime * 4.6) * tc;
  float c = cos(th);
  float s = sin(th);
  return (vec2(c * rel.x - s * rel.y, s * rel.x + c * rel.y) - rel) * mask;
}

void main() {
  vec2 q = vec2(vUv.x * ASPECT, vUv.y);
  // esinti: hiç aynı tempoda kalmaz
  float g = uWind * (0.68 + 0.32 * sin(uTime * 0.55));
  float leaf = sin(uTime * 1.3) + 0.45 * sin(uTime * 2.7 + 1.2);
  float tail = sin(uTime * 1.05 + 2.0) + 0.4 * sin(uTime * 2.3 + 0.4);
  float stem = sin(uTime * 1.2 + 4.0);

  vec2 d = limb(q, vec2(0.744, 0.473), vec2(1.068, 0.2795), 0.088, 0.062 * g * leaf, 0.011 * g);
  d += limb(q, vec2(0.988, 0.510), vec2(1.211, 0.606), 0.024, 0.075 * g * tail, 0.0);
  d += limb(q, vec2(0.733, 0.489), vec2(0.600, 0.604), 0.030, 0.06 * g * stem, 0.0);

  // harfler: taban çizgisinden yukarı doğru artan, soldan sağa geçen hafif bir yatma
  float h = clamp((0.585 - vUv.y) / 0.21, 0.0, 1.0) * smoothstep(0.24, 0.28, vUv.x) * smoothstep(0.76, 0.72, vUv.x);
  d.x += 0.0052 * g * h * h * sin(uTime * 1.5 - vUv.x * 7.0);

  // alt yazı (FILM PRODUCTION HOUSE) hiç oynamaz
  d *= smoothstep(0.648, 0.628, vUv.y);

  gl_FragColor = texture2D(uTex, vec2((q.x - d.x) / ASPECT, q.y - d.y));
}`

function compile(gl, type, source) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null
}

/** canvas: görselin tam üstünde duran yüzey · img: yüklenmiş logo
    onLive(bool): yüzey görselin yerini aldı / geri verdi */
export function createWind(canvas, img, onLive) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true })
  if (!gl) return null

  const program = gl.createProgram()
  const vert = compile(gl, gl.VERTEX_SHADER, VERT)
  const frag = compile(gl, gl.FRAGMENT_SHADER, FRAG)
  if (!vert || !frag) return null
  gl.attachShader(program, vert)
  gl.attachShader(program, frag)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const at = gl.getAttribLocation(program, 'p')
  gl.enableVertexAttribArray(at)
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0)

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)

  const uTime = gl.getUniformLocation(program, 'uTime')
  const uWind = gl.getUniformLocation(program, 'uWind')
  const limit = gl.getParameter(gl.MAX_TEXTURE_SIZE)
  const state = { wind: 0 }
  let time = 0
  let wanted = false
  let running = false
  let stale = true
  let live = false
  let dead = false

  /* Görsel, ekrandaki boyutuna tarayıcının kendi örnekleyicisiyle küçültülür:
     rüzgâr yokken yüzey ile <img> arasında fark görünmez */
  const upload = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const k = Math.min(1, limit / (canvas.clientWidth * dpr || 1))
    const w = Math.round(canvas.clientWidth * dpr * k)
    const h = Math.round(canvas.clientHeight * dpr * k)
    if (!w || !h) return false
    const copy = document.createElement('canvas')
    copy.width = canvas.width = w
    copy.height = canvas.height = h
    const g = copy.getContext('2d')
    g.imageSmoothingQuality = 'high'
    g.drawImage(img, 0, 0, w, h)
    gl.viewport(0, 0, w, h)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, copy)
    stale = false
    return true
  }

  const draw = () => {
    gl.uniform1f(uTime, time)
    gl.uniform1f(uWind, state.wind)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  const tick = (_t, dt) => {
    time += Math.min(dt, 50) / 1000
    draw()
    // rüzgâr dindi: son kare görselin kendisidir, döngü durur
    if (!wanted && state.wind < 0.0005) {
      running = false
      gsap.ticker.remove(tick)
    }
  }

  const begin = () => {
    if (dead || (stale && !upload())) return false
    if (!live) {
      draw()
      live = true
      onLive(true)
    }
    if (!running) {
      running = true
      gsap.ticker.add(tick)
    }
    return true
  }

  const lost = (e) => {
    e.preventDefault()
    dead = true
    live = false
    onLive(false)
  }
  canvas.addEventListener('webglcontextlost', lost)

  return {
    /** Rüzgârı başlat / dindir */
    blow(on) {
      wanted = on
      if (on && !begin()) return
      gsap.to(state, { wind: on ? 1 : 0, duration: on ? 1.3 : 2.2, ease: 'sine.inOut', overwrite: true })
    },
    resize() {
      stale = true
      if (live && upload()) draw()
    },
    destroy() {
      gsap.killTweensOf(state)
      gsap.ticker.remove(tick)
      canvas.removeEventListener('webglcontextlost', lost)
      onLive(false)
    },
  }
}
