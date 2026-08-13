import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Edges, Grid, Line, PerspectiveCamera } from '@react-three/drei'
import { Suspense, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { Group, Mesh } from 'three'
import type { ProjectType } from '../config/business'

type Layer = 'site' | 'plan' | 'elevation' | 'section' | 'details' | null

export type BlueprintHouseProps = {
  progress: number
  projectType: ProjectType
  activeLayer?: Layer
  mode?: 'hero' | 'story' | 'mini'
}

const palette = {
  ink: '#18211f',
  paper: '#e7e3d8',
  cream: '#cfc8b7',
  blue: '#3856ff',
  orange: '#ff5a36',
  glass: '#b9d7dc',
  green: '#64786c',
}

type PartProps = {
  position: [number, number, number]
  start: [number, number, number]
  scale: [number, number, number]
  color: string
  progress: number
  threshold: number
  layer: Exclude<Layer, null>
  activeLayer: Layer
  rotation?: [number, number, number]
  edgeColor?: string
}

function Part({ position, start, scale, color, progress, threshold, layer, activeLayer, rotation = [0, 0, 0], edgeColor = palette.ink }: PartProps) {
  const ref = useRef<Mesh>(null)
  const local = THREE.MathUtils.smoothstep(progress, threshold, Math.min(1, threshold + 0.28))
  const selected = !activeLayer || activeLayer === layer
  const targetColor = activeLayer === layer ? palette.orange : color

  useFrame((_, delta) => {
    if (!ref.current) return
    ref.current.position.x = THREE.MathUtils.damp(ref.current.position.x, THREE.MathUtils.lerp(start[0], position[0], local), 7, delta)
    ref.current.position.y = THREE.MathUtils.damp(ref.current.position.y, THREE.MathUtils.lerp(start[1], position[1], local), 7, delta)
    ref.current.position.z = THREE.MathUtils.damp(ref.current.position.z, THREE.MathUtils.lerp(start[2], position[2], local), 7, delta)
    const material = ref.current.material as THREE.MeshStandardMaterial
    material.opacity = THREE.MathUtils.damp(material.opacity, selected ? Math.max(0.08, local) : 0.14, 6, delta)
    material.color.lerp(new THREE.Color(targetColor), Math.min(1, delta * 7))
  })

  return (
    <mesh ref={ref} position={start} rotation={rotation} castShadow receiveShadow>
      <boxGeometry args={scale} />
      <meshStandardMaterial color={color} transparent opacity={0} roughness={0.82} metalness={0.02} />
      <Edges color={activeLayer === layer ? palette.orange : edgeColor} threshold={14} />
    </mesh>
  )
}

function Window({ position, progress, activeLayer, wide = false }: { position: [number, number, number]; progress: number; activeLayer: Layer; wide?: boolean }) {
  return (
    <Part
      position={position}
      start={[position[0], position[1] + 4.4, position[2]]}
      scale={[wide ? 2.15 : 1.2, 1.45, 0.12]}
      color={palette.glass}
      progress={progress}
      threshold={0.56}
      layer="elevation"
      activeLayer={activeLayer}
      edgeColor={palette.blue}
    />
  )
}

function House({ progress, projectType, activeLayer, mode }: BlueprintHouseProps) {
  const group = useRef<Group>(null)
  const { pointer, size: viewportSize } = useThree()
  const deckVisible = projectType === 'Deck' || projectType === 'Addition' || projectType === 'Not Sure Yet'
  const additionDepth = projectType === 'Addition' ? 2.7 : 0
  const secondStorey = projectType === 'New Home' || projectType === 'Renovation'
  const size = mode === 'mini' ? 0.68 : viewportSize.width < 600 ? 0.72 : 1

  const lotPoints = useMemo(() => [
    [-7.2, 0.02, -5.8], [7.2, 0.02, -5.8], [7.2, 0.02, 5.8], [-7.2, 0.02, 5.8], [-7.2, 0.02, -5.8],
  ] as [number, number, number][], [])

  useFrame((_, delta) => {
    if (!group.current) return
    const targetX = pointer.y * 0.055
    const targetY = -0.34 + pointer.x * 0.07
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, targetX, 5, delta)
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, targetY, 5, delta)
  })

  const p = Math.max(0.015, progress)

  return (
    <group ref={group} scale={size} position={[0, mode === 'mini' ? -0.75 : -0.9, 0]}>
      <Grid position={[0, -0.03, 0]} args={[22, 18]} cellSize={0.5} cellThickness={0.45} cellColor="#a9ada4" sectionSize={2.5} sectionThickness={0.65} sectionColor="#747c74" fadeDistance={18} fadeStrength={1.5} infiniteGrid={false} />
      <Line points={lotPoints} color={activeLayer === 'site' ? palette.orange : palette.blue} lineWidth={1.6} transparent opacity={0.78} />
      <Part position={[0, 0.22, 0.2]} start={[0, -2.6, 0.2]} scale={[8.2, 0.42, 6.35 + additionDepth]} color={palette.cream} progress={p} threshold={0.03} layer="site" activeLayer={activeLayer ?? null} />

      <Part position={[-3.9, 1.95, 0]} start={[-9.5, 1.95, 0]} scale={[0.34, 3.55, 6.1 + additionDepth]} color={palette.paper} progress={p} threshold={0.18} layer="plan" activeLayer={activeLayer ?? null} />
      <Part position={[3.9, 1.95, 0]} start={[9.5, 1.95, 0]} scale={[0.34, 3.55, 6.1 + additionDepth]} color={palette.paper} progress={p} threshold={0.22} layer="plan" activeLayer={activeLayer ?? null} />
      <Part position={[0, 1.95, -3]} start={[0, 1.95, -8.5]} scale={[8.1, 3.55, 0.34]} color={palette.paper} progress={p} threshold={0.26} layer="plan" activeLayer={activeLayer ?? null} />
      <Part position={[0, 1.95, 3 + additionDepth / 2]} start={[0, 1.95, 9]} scale={[8.1, 3.55, 0.34]} color={palette.paper} progress={p} threshold={0.3} layer="plan" activeLayer={activeLayer ?? null} />
      <Part position={[-0.85, 1.95, 0.5]} start={[-0.85, 8, 0.5]} scale={[0.2, 3.45, 5.2]} color={palette.cream} progress={p} threshold={0.35} layer="section" activeLayer={activeLayer ?? null} />
      <Part position={[1.55, 1.95, -0.35]} start={[1.55, 8.5, -0.35]} scale={[0.2, 3.45, 4.1]} color={palette.cream} progress={p} threshold={0.39} layer="section" activeLayer={activeLayer ?? null} />

      {secondStorey && (
        <>
          <Part position={[0, 3.75, 0]} start={[0, 10, 0]} scale={[7.75, 0.2, 5.9]} color={palette.cream} progress={p} threshold={0.38} layer="section" activeLayer={activeLayer ?? null} />
          <Part position={[-3.9, 5.3, 0]} start={[-8, 10, 0]} scale={[0.34, 3.05, 6.1]} color={palette.paper} progress={p} threshold={0.43} layer="plan" activeLayer={activeLayer ?? null} />
          <Part position={[3.9, 5.3, 0]} start={[8, 10, 0]} scale={[0.34, 3.05, 6.1]} color={palette.paper} progress={p} threshold={0.45} layer="plan" activeLayer={activeLayer ?? null} />
          <Part position={[0, 5.3, -3]} start={[0, 11, -7]} scale={[8.1, 3.05, 0.34]} color={palette.paper} progress={p} threshold={0.47} layer="plan" activeLayer={activeLayer ?? null} />
        </>
      )}

      <Part position={[-2.05, secondStorey ? 7.9 : 4.95, 0]} start={[-6.8, 11.5, 0]} scale={[4.7, 0.22, 7.2 + additionDepth]} color={palette.ink} progress={p} threshold={0.46} layer="elevation" activeLayer={activeLayer ?? null} rotation={[0, 0, -0.56]} />
      <Part position={[2.05, secondStorey ? 7.9 : 4.95, 0]} start={[6.8, 11.5, 0]} scale={[4.7, 0.22, 7.2 + additionDepth]} color={palette.ink} progress={p} threshold={0.49} layer="elevation" activeLayer={activeLayer ?? null} rotation={[0, 0, 0.56]} />

      <Window position={[-2.2, 2.05, 3.2 + additionDepth / 2]} progress={p} activeLayer={activeLayer ?? null} wide />
      <Window position={[1.15, 2.05, 3.2 + additionDepth / 2]} progress={p} activeLayer={activeLayer ?? null} />
      <Window position={[-3.72, 2.1, -1.2]} progress={p} activeLayer={activeLayer ?? null} />
      {secondStorey && <Window position={[1.3, 5.3, -3.18]} progress={p} activeLayer={activeLayer ?? null} wide />}

      <Part position={[2.65, 1.25, 3.23 + additionDepth / 2]} start={[2.65, 7, 3.23]} scale={[1.15, 2.45, 0.16]} color={palette.ink} progress={p} threshold={0.6} layer="details" activeLayer={activeLayer ?? null} />

      {deckVisible && (
        <group>
          <Part position={[0.6, 1.03, 5.2 + additionDepth / 2]} start={[0.6, -2, 9.5]} scale={[5.9, 0.28, 3.2]} color="#a98863" progress={p} threshold={0.62} layer="details" activeLayer={activeLayer ?? null} />
          {[-1.9, 3.1].map((x) => <Part key={x} position={[x, 0.36, 6.35 + additionDepth / 2]} start={[x, -3, 8]} scale={[0.2, 1.4, 0.2]} color={palette.ink} progress={p} threshold={0.66} layer="details" activeLayer={activeLayer ?? null} />)}
          <Part position={[0.6, 1.75, 6.7 + additionDepth / 2]} start={[0.6, 6, 10]} scale={[5.9, 0.1, 0.1]} color={palette.ink} progress={p} threshold={0.7} layer="details" activeLayer={activeLayer ?? null} />
        </group>
      )}

      <Line points={[[-4.4, 0.05, -3.5], [4.4, 0.05, -3.5]]} color={palette.orange} lineWidth={1} transparent opacity={Math.max(0, p - 0.2)} />
      <Line points={[[-4.4, 0.05, -3.7], [-4.4, 0.05, -3.3]]} color={palette.orange} lineWidth={1} transparent opacity={Math.max(0, p - 0.2)} />
      <Line points={[[4.4, 0.05, -3.7], [4.4, 0.05, -3.3]]} color={palette.orange} lineWidth={1} transparent opacity={Math.max(0, p - 0.2)} />
    </group>
  )
}

function CameraRig({ mode = 'hero', progress }: { mode?: BlueprintHouseProps['mode']; progress: number }) {
  const camera = useRef<THREE.PerspectiveCamera>(null)
  const { size } = useThree()
  const isNarrow = size.width < 600
  const target = mode === 'mini'
    ? [10.5, 8, 11]
    : mode === 'story'
      ? isNarrow ? [14.8, 10.5, 18.8] : [10, 7.2, 12.5]
      : isNarrow ? [14, 9.5, 17] : [11.6, 7.8, 13.8]

  useFrame((state, delta) => {
    if (!camera.current) return
    const orbit = mode === 'story' ? (progress - 0.5) * 2.4 : 0
    const x = target[0] + orbit
    const z = target[2] - orbit * 0.35
    camera.current.position.x = THREE.MathUtils.damp(camera.current.position.x, x, 3, delta)
    camera.current.position.y = THREE.MathUtils.damp(camera.current.position.y, target[1], 3, delta)
    camera.current.position.z = THREE.MathUtils.damp(camera.current.position.z, z, 3, delta)
    camera.current.lookAt(0, 2.2, 0)
    state.camera.updateProjectionMatrix()
  })

  return <PerspectiveCamera ref={camera} makeDefault position={target as [number, number, number]} fov={mode === 'mini' ? 39 : isNarrow ? 40 : 36} near={0.1} far={100} />
}

function Scene(props: BlueprintHouseProps) {
  return (
    <>
      <CameraRig mode={props.mode} progress={props.progress} />
      <ambientLight intensity={1.55} />
      <directionalLight position={[4, 12, 8]} intensity={2.6} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-8, 4, -5]} intensity={0.6} color="#8da2ff" />
      <House {...props} />
    </>
  )
}

export function BlueprintHouse(props: BlueprintHouseProps) {
  return (
    <div className={`blueprint-house blueprint-house--${props.mode ?? 'hero'}`} aria-label={`Interactive ${props.projectType.toLowerCase()} building study`} role="img">
      <Canvas dpr={typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches ? 1 : [1, 1.55]} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }} shadows="soft" fallback={<div className="blueprint-house__fallback">Building study</div>}>
        <Suspense fallback={null}>
          <Scene {...props} />
        </Suspense>
      </Canvas>
      <div className="blueprint-house__label" aria-hidden="true">
        <span>LIVE STUDY</span>
        <span>JK—{props.projectType === 'Deck' ? 'D02' : props.projectType === 'New Home' ? 'N04' : 'A01'}</span>
      </div>
    </div>
  )
}
