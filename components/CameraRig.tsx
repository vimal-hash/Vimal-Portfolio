'use client'
import { useLayoutEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { easing } from 'maath'

const BASE_POSITION = new THREE.Vector3(-4, 3, -9)
const LOOK_AT = new THREE.Vector3(0, 0.5, 0)
const BACK = BASE_POSITION.clone().sub(LOOK_AT)

// Pre-allocated, so nothing is created per frame.
const _position = new THREE.Vector3()
const _target = new THREE.Vector3()

/**
 * The desktop framing is the reference. A screen narrower than about 3:2 pulls the camera back along
 * the same line, so the whole room still fits across it, and lifts the room into the upper part of the
 * screen, where it isn't covered by the headline.
 */
export function heroFraming(aspect: number) {
  const narrow = Math.max(0, 1.45 - aspect)
  return { distance: 1 + narrow * 0.9, lift: Math.min(0.16, narrow * 0.17) }
}

type Props = {
  /** Follows the pointer once the intro is over. */
  active: boolean
  /** Drifts on its own instead, for touch screens where there is no pointer to follow. */
  drift?: boolean
}

export default function CameraRig({ active, drift = false }: Props) {
  const { camera, size } = useThree()
  const smoothMouse = useRef({ x: 0, y: 0 })
  const velocity = useRef({ x: 0, y: 0 })
  const distance = useRef(1)

  useLayoutEffect(() => {
    const perspective = camera as THREE.PerspectiveCamera
    const aspect = size.width / size.height
    const { distance: d, lift } = heroFraming(aspect)
    distance.current = d
    // Shifts the picture up without changing the perspective, unlike aiming the camera lower.
    if (lift > 0) perspective.setViewOffset(aspect, 1, 0, lift, aspect, 1)
    else perspective.clearViewOffset()
    perspective.updateProjectionMatrix()
    camera.position.copy(BACK).multiplyScalar(d).add(LOOK_AT)
    camera.lookAt(LOOK_AT)
  }, [camera, size])

  useFrame((state, delta) => {
    const base = _position.copy(BACK).multiplyScalar(distance.current).add(LOOK_AT)

    if (drift) {
      // A slow figure of eight, a few centimetres either way.
      const t = state.clock.elapsedTime
      base.x += Math.sin(t * 0.21) * 0.35
      base.y += Math.sin(t * 0.17 + 1) * 0.12
      base.z += Math.sin(t * 0.13) * 0.2
      easing.damp3(camera.position, base, 0.25, delta)
      camera.lookAt(LOOK_AT)
      return
    }

    if (!active) {
      // Held still until the intro ends.
      easing.damp3(camera.position, base, 0.2, delta)
      camera.lookAt(LOOK_AT)
      return
    }

    // The pointer is followed with some inertia, so the room glides rather than snaps.
    velocity.current.x += (state.pointer.x - smoothMouse.current.x) * 0.02
    velocity.current.y += (state.pointer.y - smoothMouse.current.y) * 0.02
    velocity.current.x *= 0.85
    velocity.current.y *= 0.85
    smoothMouse.current.x += velocity.current.x
    smoothMouse.current.y += velocity.current.y

    const { x, y } = smoothMouse.current
    base.x += x * 0.1
    base.y += y * 0.2
    base.z += x * 0.2
    easing.damp3(camera.position, base, 0.15, delta)
    camera.lookAt(_target.set(x * 0.1, 0.5 + y * 0.1, 0))
  })

  return null
}
