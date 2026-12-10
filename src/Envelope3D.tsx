import { useEffect, useRef, useState } from 'react'
import { infinityHeartsSvg } from './InfinitySeal'

type Props = { open: boolean; locked?: boolean; title: string; heading: string; rtl: boolean }

const cssVar = (name: string, fallback: string) => {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return v || fallback
}

function loadSvgImage(svg: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image(); img.onload = () => resolve(img); img.onerror = reject
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
  })
}

/** Three.js envelope: flap opens, wax seal lifts with it, letter slides out toward the viewer. */
export default function Envelope3D({ open, locked, title, heading, rtl }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const target = useRef(open ? 1 : 0)
  const [visible, setVisible] = useState(false)
  const [failed, setFailed] = useState(false)
  target.current = open ? 1 : 0

  useEffect(() => {
    const el = host.current; if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '120px' })
    io.observe(el); return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!visible || failed) return
    const el = host.current!; let disposed = false; let raf = 0
    let cleanup = () => {}
    import('three').then(async THREE => {
      if (disposed) return
      const accent = cssVar('--accent-primary', '#A855F7'), accent2 = cssVar('--accent-secondary', '#F472B6')
      let renderer: InstanceType<typeof THREE.WebGLRenderer>
      try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }) } catch { setFailed(true); return }
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
      renderer.outputColorSpace = THREE.SRGBColorSpace
      el.appendChild(renderer.domElement)
      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50)
      camera.position.set(0, 0.35, 6.2); camera.lookAt(0, 0.25, 0)
      scene.add(new THREE.HemisphereLight(0xffffff, new THREE.Color(accent2), 1.6))
      const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-2, 3, 5); scene.add(key)

      const W = 3.4, H = 2.1
      const paperMat = (c: string) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: 0.85, side: THREE.DoubleSide })
      const env = new THREE.Group(); scene.add(env)
      // back panel
      const back = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.04), paperMat('#F8E6EA')); back.position.z = -0.06; env.add(back)
      // letter
      const lc = document.createElement('canvas'); lc.width = 1024; lc.height = 640
      const g = lc.getContext('2d')!
      const font = getComputedStyle(document.body).fontFamily || 'sans-serif'
      g.fillStyle = '#FFFBF6'; g.fillRect(0, 0, 1024, 640)
      g.strokeStyle = accent2; g.globalAlpha = .25; for (let y = 230; y < 620; y += 56) { g.beginPath(); g.moveTo(70, y); g.lineTo(954, y); g.stroke() } g.globalAlpha = 1
      g.direction = rtl ? 'rtl' : 'ltr'; g.textAlign = rtl ? 'right' : 'left'; const x0 = rtl ? 950 : 74
      g.fillStyle = accent; g.font = `900 64px ${font}`; g.fillText(heading, x0, 120)
      g.fillStyle = '#3a2152'; g.font = `700 50px ${font}`
      const words = title.split(/\s+/); let line = '', y = 210
      for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > 860 && line) { g.fillText(line, x0, y); line = w; y += 66; if (y > 560) break } else line = t }
      if (y <= 560) g.fillText(line, x0, y)
      const letterTex = new THREE.CanvasTexture(lc); letterTex.colorSpace = THREE.SRGBColorSpace; letterTex.anisotropy = 4
      const letter = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.9, W * 0.9 * 0.625), new THREE.MeshStandardMaterial({ map: letterTex, roughness: .9, side: THREE.DoubleSide }))
      letter.position.set(0, -0.12, -0.02); env.add(letter)
      // front pocket (two side triangles + bottom triangle)
      const tri = (pts: number[][], c: string, z: number) => { const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(p => s.lineTo(p[0], p[1])); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), paperMat(c)); m.position.z = z; env.add(m); return m }
      tri([[-W/2, H/2], [0.08, -0.05], [-W/2, -H/2]], '#FFF3EE', 0.02)
      tri([[W/2, H/2], [-0.08, -0.05], [W/2, -H/2]], '#FCEDEC', 0.025)
      tri([[-W/2, -H/2], [0, 0.18], [W/2, -H/2]], '#FFF7F2', 0.03)
      // flap, pivoting on the top edge
      const pivot = new THREE.Group(); pivot.position.set(0, H/2, 0.04); env.add(pivot)
      const fs = new THREE.Shape(); fs.moveTo(-W/2, 0); fs.lineTo(W/2, 0); fs.lineTo(0, -H * 0.62); fs.closePath()
      const flap = new THREE.Mesh(new THREE.ShapeGeometry(fs), paperMat('#FDEFF0')); pivot.add(flap)
      // wax seal with infinity-hearts mark
      const sc = document.createElement('canvas'); sc.width = sc.height = 512; const sg = sc.getContext('2d')!
      const grad = sg.createRadialGradient(190, 170, 20, 256, 256, 256); grad.addColorStop(0, '#ffffff'); grad.addColorStop(.25, accent2); grad.addColorStop(1, accent)
      sg.fillStyle = grad; sg.beginPath()
      for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2, r = 238 + Math.sin(a * 9) * 12; sg.lineTo(256 + Math.cos(a) * r, 256 + Math.sin(a) * r) } sg.fill()
      sg.strokeStyle = 'rgba(255,255,255,.55)'; sg.lineWidth = 10; sg.beginPath(); sg.arc(256, 256, 170, 0, Math.PI * 2); sg.stroke()
      const sealTex = new THREE.CanvasTexture(sc); sealTex.colorSpace = THREE.SRGBColorSpace
      try { const img = await loadSvgImage(infinityHeartsSvg('#ffffff', '#ffffff')); sg.globalAlpha = .95; sg.drawImage(img, 76, 160, 360, 192); sealTex.needsUpdate = true } catch { /* keep plain seal */ }
      if (disposed) { renderer.dispose(); return }
      const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.08, 48), [new THREE.MeshStandardMaterial({ color: new THREE.Color(accent), roughness: .35 }), new THREE.MeshStandardMaterial({ map: sealTex, roughness: .3, metalness: .05 }), new THREE.MeshStandardMaterial({ color: new THREE.Color(accent) })])
      seal.rotation.x = Math.PI / 2; seal.position.set(0, -H * 0.6, 0.05); pivot.add(seal)
      if (locked) { const lockTint = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.44, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(accent), transparent: true, opacity: .5 })); lockTint.position.set(0, -H * 0.6, 0.1); pivot.add(lockTint) }

      const resize = () => { const w = el.clientWidth || 300, h = el.clientHeight || 240; renderer.setSize(w, h, false); renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%'; camera.aspect = w / h; camera.updateProjectionMatrix() }
      resize(); const ro = new ResizeObserver(resize); ro.observe(el)
      let p = target.current, last = performance.now()
      const ease = (t: number) => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2
      const seg = (t: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))))
      const tick = (now: number) => {
        const dt = Math.min(.05, (now - last) / 1000); last = now
        const goal = target.current; p += Math.sign(goal - p) * Math.min(Math.abs(goal - p), dt / 1.8)
        const f = seg(p, 0, .4), l = seg(p, .35, .75), c = seg(p, .7, 1)
        pivot.rotation.x = -Math.PI * 0.97 * f
        pivot.position.z = 0.04 - f * 0.1
        letter.position.y = -0.12 + l * 1.55 - c * 1.05
        letter.position.z = -0.02 + c * 1.45
        letter.rotation.x = -0.08 * (1 - c)
        const s = 1 + c * 0.18; letter.scale.set(s, s, 1)
        env.rotation.y = Math.sin(now / 1800) * 0.06 * (1 - c); env.rotation.x = -0.05 + c * 0.05
        env.position.y = -0.25 + Math.sin(now / 1400) * 0.03 * (1 - c) - c * 0.15
        renderer.render(scene, camera); raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
      cleanup = () => { cancelAnimationFrame(raf); ro.disconnect(); scene.traverse(o => { const m = o as InstanceType<typeof THREE.Mesh>; if (m.geometry) m.geometry.dispose(); const mat = m.material; if (mat) (Array.isArray(mat) ? mat : [mat]).forEach(x => x.dispose()) }); letterTex.dispose(); sealTex.dispose(); renderer.dispose(); renderer.domElement.remove() }
    }).catch(() => setFailed(true))
    return () => { disposed = true; cleanup() }
  }, [visible, failed, title, heading, rtl, locked])

  return <span ref={host} className={'envelope3d' + (failed ? ' envelope3d-failed' : '')} aria-hidden="true" />
}
