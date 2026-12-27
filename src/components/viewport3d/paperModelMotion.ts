import * as THREE from 'three'
import { CRANK_WHALE_ID, WHALE_AXLE, crankWhaleLift, crankWhaleMotionPart } from '../../core/schema/models/objects/crankWhale'
import { BUTTERFLY_ANGLE, BUTTERFLY_HINGE, FOLDWING_BUTTERFLY_ID, butterflyPose } from '../../core/schema/models/objects/foldwingButterfly'
import type { Vertex } from '../../core/schema/models/transport/paperShapes'

const controls = {
  [CRANK_WHALE_ID]: { label:'viewer3D.crankLabel', min:0, max:360, rest:0 },
  [FOLDWING_BUTTERFLY_ID]: { label:'viewer3D.wingLabel', ...BUTTERFLY_ANGLE },
} as const
export function paperMotionControl(id: string) {
  return id === CRANK_WHALE_ID || id === FOLDWING_BUTTERFLY_ID ? controls[id] : undefined
}

export interface PaperModelMotion {
  groupFor: (surfaceId: string, faceId: string) => THREE.Group | undefined
  setValue: (value: number) => void
}

function whaleMotion(parent: THREE.Group, scale: number): PaperModelMotion {
  const crank = new THREE.Group(), rotor = new THREE.Group(), follower = new THREE.Group()
  crank.position.set(0,WHALE_AXLE.y*scale,WHALE_AXLE.z*scale)
  rotor.position.copy(crank.position).negate()
  crank.add(rotor)
  parent.add(crank,follower)
  const groups = { rotor,follower }
  return {
    groupFor(id) {
      const part = crankWhaleMotionPart(id)
      return part && groups[part]
    },
    setValue(degrees) {
      const angle = THREE.MathUtils.degToRad(degrees)
      crank.rotation.x = angle
      follower.position.y = crankWhaleLift(angle)*scale
    },
  }
}

function butterflyMotion(parent: THREE.Group, scale: number): PaperModelMotion {
  const slider = new THREE.Group()
  parent.add(slider)
  const joints = ([-1,1] as const).map(side => {
    const wing = new THREE.Group(), link = new THREE.Group()
    const name = side === 1 ? 'R' : 'L'
    parent.add(wing,link)
    return { side,name,wing,link,rest:butterflyPose(BUTTERFLY_ANGLE.rest,side) }
  })

  function rotateAround(group: THREE.Group, from: Vertex, to: Vertex, angle: number) {
    const cosine = Math.cos(angle), sine = Math.sin(angle)
    group.rotation.z = angle
    group.position.set(
      (to[0]-from[0]*cosine+from[1]*sine)*scale,
      (to[1]-from[0]*sine-from[1]*cosine)*scale, 0,
    )
  }

  function linkAngle({ wingJoint,sliderJoint }: ReturnType<typeof butterflyPose>) {
    return Math.atan2(sliderJoint[1]-wingJoint[1],sliderJoint[0]-wingJoint[0])
  }

  return {
    groupFor(id,face) {
      if (id === 'butterfly-slider' || id === 'butterfly-grip' || id === 'butterfly-grip-tip') return slider
      for (const { name,wing,link } of joints) {
        if (id === 'butterfly-wing-' + name && face !== 'fixed-tab') return wing
        if (id !== 'butterfly-link-' + name) continue
        if (face === 'wing-tab') return wing
        if (face === 'slider-tab') return slider
        return link
      }
    },
    setValue(degrees) {
      for (const { side,wing,link,rest } of joints) {
        const pose = butterflyPose(degrees,side)
        const hinge: Vertex = [side*BUTTERFLY_HINGE.x,BUTTERFLY_HINGE.y,0]
        rotateAround(wing,hinge,hinge,side*(pose.angle-rest.angle))
        rotateAround(link,rest.wingJoint,pose.wingJoint,linkAngle(pose)-linkAngle(rest))
        slider.position.y = (pose.sliderJoint[1]-rest.sliderJoint[1])*scale
      }
    },
  }
}

export function createPaperModelMotion(id: string, parent: THREE.Group, scale: number): PaperModelMotion | undefined {
  if (id === CRANK_WHALE_ID) return whaleMotion(parent,scale)
  if (id === FOLDWING_BUTTERFLY_ID) return butterflyMotion(parent,scale)
}
