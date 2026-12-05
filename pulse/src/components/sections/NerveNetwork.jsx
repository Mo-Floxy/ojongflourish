import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'

const NEON = new THREE.Color('#A3FF12')
const CYAN = new THREE.Color('#00D9FF')
const FOV = 45
const CAMERA_Z = 12

/**
 * Scatter tiny glowing motes across the hero frame.
 * Each mote drifts along a short, invisible curved path so it wanders
 * gently without any visible connecting lines.
 */
function createMoteDefs(aspect, count) {
  const halfHeight = Math.tan((FOV / 2) * (Math.PI / 180)) * CAMERA_Z
  const halfWidth = halfHeight * aspect
  const defs = []

  for (let i = 0; i < count; i += 1) {
    const color = Math.random() > 0.5 ? NEON : CYAN
    const size = 0.008 + Math.random() * 0.016
    const speed = 0.18 + Math.random() * 0.4
    const phase = Math.random()

    // Anchor somewhere across the frame, leaving a small margin.
    const ax = (Math.random() * 1.7 - 0.85) * halfWidth
    const ay = (Math.random() * 1.7 - 0.85) * halfHeight
    const angle = Math.random() * Math.PI * 2
    const length = (0.05 + Math.random() * 0.16) * Math.min(halfWidth, halfHeight)
    const x2 = ax + Math.cos(angle) * length
    const y2 = ay + Math.sin(angle) * length
    const z = (Math.random() - 0.5) * 3
    const midX = (ax + x2) / 2 + (Math.random() - 0.5) * length * 0.8
    const midY = (ay + y2) / 2 + (Math.random() - 0.5) * length * 0.8

    defs.push({
      color,
      size,
      speed,
      phase,
      points: [
        new THREE.Vector3(ax, ay, z),
        new THREE.Vector3(midX, midY, z),
        new THREE.Vector3(x2, y2, z),
      ],
    })
  }

  return defs
}

export default function NerveNetwork({ className = 'hero__nerve' }) {
  const mountRef = useRef(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return undefined

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768
    const aspect = mount.clientWidth / mount.clientHeight || 1
    const motes = createMoteDefs(aspect, isMobile ? 34 : 60)

    const scene = new THREE.Scene()

    const camera = new THREE.PerspectiveCamera(FOV, aspect, 0.1, 100)
    camera.position.set(0, 0, CAMERA_Z)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    renderer.setClearColor(0x000000, 0)
    mount.appendChild(renderer.domElement)

    const composer = new EffectComposer(renderer)
    const renderPass = new RenderPass(scene, camera)
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(mount.clientWidth, mount.clientHeight),
      0.85,
      0.4,
      0.9
    )
    composer.addPass(renderPass)
    composer.addPass(bloomPass)

    const dots = motes.map((mote) => {
      const curve = new THREE.CatmullRomCurve3(mote.points, false, 'catmullrom', 0.5)
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(mote.size, 12, 12),
        new THREE.MeshBasicMaterial({
          color: mote.color,
          toneMapped: false,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          transparent: true,
          opacity: 0.95,
        })
      )
      scene.add(dot)
      return { dot, curve, speed: mote.speed, phase: mote.phase }
    })

    let raf = 0
    let lastSample = performance.now()
    const animate = () => {
      raf = requestAnimationFrame(animate)
      const now = performance.now()
      const delta = Math.min(Math.max((now - lastSample) / 1000, 0), 0.05)
      lastSample = now

      if (!reduced) {
        dots.forEach((item) => {
          item.phase = (item.phase + delta * item.speed) % 1
          const position = item.curve.getPointAt(item.phase)
          item.dot.position.copy(position)
        })
      }

      composer.render()
    }
    animate()

    const handleResize = () => {
      const width = mount.clientWidth
      const height = mount.clientHeight
      if (!width || !height) return
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
      composer.setSize(width, height)
    }
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      cancelAnimationFrame(raf)
      composer.dispose()
      dots.forEach((item) => {
        item.dot.geometry.dispose()
        item.dot.material.dispose()
      })
      renderer.dispose()
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement)
      }
    }
  }, [])

  return <div ref={mountRef} className={className} aria-hidden="true" />
}
