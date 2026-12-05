import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'

const NEON = new THREE.Color('#A3FF12')
const CYAN = new THREE.Color('#00D9FF')

const BRANCH_DEFS = [
  {
    color: NEON,
    radius: 0.055,
    speed: 0.16,
    phase: 0,
    points: [
      new THREE.Vector3(-5.2, 0.3, 0),
      new THREE.Vector3(-2.8, 1.0, 0),
      new THREE.Vector3(-0.5, 0.5, 0),
      new THREE.Vector3(1.6, -0.9, 0),
      new THREE.Vector3(4.6, -0.2, 0),
    ],
  },
  {
    color: CYAN,
    radius: 0.042,
    speed: 0.3,
    phase: 0.35,
    points: [
      new THREE.Vector3(-4.6, -0.7, 0),
      new THREE.Vector3(-2.2, -1.9, 0),
      new THREE.Vector3(0, -2.5, 0),
      new THREE.Vector3(2.4, -1.9, 0),
      new THREE.Vector3(4.4, -0.7, 0),
    ],
  },
  {
    color: NEON,
    radius: 0.038,
    speed: 0.24,
    phase: 0.62,
    points: [
      new THREE.Vector3(-2.2, 1.7, 0),
      new THREE.Vector3(-0.6, 2.7, 0),
      new THREE.Vector3(1.6, 2.3, 0),
      new THREE.Vector3(3.0, 1.5, 0),
    ],
  },
  {
    color: CYAN,
    radius: 0.032,
    speed: 0.42,
    phase: 0.12,
    points: [
      new THREE.Vector3(-3.2, -1.5, 0),
      new THREE.Vector3(-1.2, -2.5, 0),
      new THREE.Vector3(1.2, -2.5, 0),
      new THREE.Vector3(3.2, -1.5, 0),
    ],
  },
  {
    color: NEON,
    radius: 0.03,
    speed: 0.18,
    phase: 0.8,
    points: [
      new THREE.Vector3(-1.6, 2.3, 0),
      new THREE.Vector3(-0.2, 3.3, 0),
      new THREE.Vector3(1.4, 3.0, 0),
      new THREE.Vector3(2.6, 2.0, 0),
    ],
  },
  {
    color: CYAN,
    radius: 0.026,
    speed: 0.36,
    phase: 0.48,
    points: [
      new THREE.Vector3(2.2, -2.3, 0),
      new THREE.Vector3(3.6, -2.9, 0),
      new THREE.Vector3(5.0, -2.1, 0),
      new THREE.Vector3(5.8, -1.1, 0),
    ],
  },
]

export default function NerveNetwork() {
  const mountRef = useRef(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return undefined

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768
    const branches = isMobile ? BRANCH_DEFS.slice(0, 3) : BRANCH_DEFS

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#07110f')
    const camera = new THREE.PerspectiveCamera(38, mount.clientWidth / mount.clientHeight, 0.1, 100)
    camera.position.set(0, 0.35, 9)

    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    mount.appendChild(renderer.domElement)

    const composer = new EffectComposer(renderer)
    const renderPass = new RenderPass(scene, camera)
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(mount.clientWidth, mount.clientHeight), 1.15, 0.35, 0.85)
    composer.addPass(renderPass)
    composer.addPass(bloomPass)

    const nerves = branches.map((branch) => {
      const curve = new THREE.CatmullRomCurve3(branch.points, false, 'catmullrom', 0.55)
      const tube = new THREE.TubeGeometry(curve, 220, branch.radius, 6, false)
      const material = new THREE.MeshBasicMaterial({
        color: branch.color,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      })
      const mesh = new THREE.Mesh(tube, material)
      scene.add(mesh)
      const pulse = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 18, 18),
        new THREE.MeshBasicMaterial({
          color: branch.color,
          toneMapped: false,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
      scene.add(pulse)
      return { mesh, pulse, curve, speed: branch.speed, phase: branch.phase }
    })

    const sparkCount = isMobile ? 25 : 70
    const sparkPositions = new Float32Array(sparkCount * 3)
    const sparkAttribute = new THREE.BufferAttribute(sparkPositions, 3)
    for (let i = 0; i < sparkCount; i += 1) {
      const angle = Math.random() * Math.PI * 2
      const radius = 3 + Math.random() * 6
      sparkPositions[i * 3] = Math.cos(angle) * radius
      sparkPositions[i * 3 + 1] = (Math.random() - 0.5) * 6 + 1.5
      sparkPositions[i * 3 + 2] = Math.sin(angle) * radius * 0.7
    }
    const sparkGeo = new THREE.BufferGeometry()
    sparkGeo.setAttribute('position', sparkAttribute)
    const sparkMat = new THREE.PointsMaterial({
      color: NEON,
      size: 0.035,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    })
    const sparkles = new THREE.Points(sparkGeo, sparkMat)
    scene.add(sparkles)

    const clock = new THREE.Clock()
    let raf = 0
    const animate = () => {
      raf = requestAnimationFrame(animate)
      const delta = Math.min(clock.getDelta(), 0.05)
      if (!reduced) {
        nerves.forEach((nerve) => {
          nerve.phase = (nerve.phase + delta * nerve.speed) % 1
          const position = nerve.curve.getPointAt(nerve.phase)
          nerve.pulse.position.copy(position)
        })
        for (let i = 0; i < sparkCount; i += 1) {
          const i3 = i * 3
          sparkPositions[i3 + 1] += Math.sin(clock.elapsedTime + i) * 0.0022 * delta * 60 * 0.02
          sparkPositions[i3] += Math.sin(clock.elapsedTime * 0.7 + i * 2.1) * 0.0016 * delta * 60 * 0.02
          sparkPositions[i3 + 2] += Math.cos(clock.elapsedTime * 0.9 + i * 1.7) * 0.0016 * delta * 60 * 0.02
          sparkAttribute.needsUpdate = true
        }
      }
      composer.render()
    }
    animate()

    const handleResize = () => {
      const width = mount.clientWidth
      const height = mount.clientHeight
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
      nerves.forEach((nerve) => {
        nerve.mesh.geometry.dispose()
        nerve.mesh.material.dispose()
        nerve.pulse.geometry.dispose()
        nerve.pulse.material.dispose()
      })
      sparkles.geometry.dispose()
      sparkles.material.dispose()
      renderer.dispose()
      mount.removeChild(renderer.domElement)
    }
  }, [])

  return <div ref={mountRef} className="hero__nerve" aria-hidden="true" />
}
