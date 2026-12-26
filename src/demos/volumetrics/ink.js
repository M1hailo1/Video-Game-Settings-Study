import { MeshBasicMaterial, Vector3 } from 'three'
import { LAMP } from './night.js'

// paint that can only be seen where the UV lamp shines
export function createInk(map) {
  const material = new MeshBasicMaterial({ map, transparent: true, depthWrite: false })
  const beam = { value: new Vector3(0, 0, -1) }
  const power = { value: 0 }
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      beam,
      power,
      lampAt: { value: new Vector3(...LAMP.position) },
    })
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSpot;')
      .replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nvSpot = (modelMatrix * vec4(position, 1.0)).xyz;',
      )
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vSpot;\nuniform vec3 beam;\nuniform vec3 lampAt;\nuniform float power;',
      )
      .replace(
        '#include <opaque_fragment>',
        `float edge = dot(normalize(vSpot - lampAt), beam);
        float lit = smoothstep(${Math.cos(LAMP.angle * 1.15).toFixed(5)}, ${Math.cos(LAMP.angle * 0.55).toFixed(5)}, edge) * power;
        diffuseColor.a *= lit;
        outgoingLight = vec3(0.5, 2.6, 1.5);
        #include <opaque_fragment>`,
      )
  }
  const aim = (night, uv) => {
    beam.value
      .set(...night.aim)
      .sub(new Vector3(...LAMP.position))
      .normalize()
    power.value = uv ? 1 : 0
  }
  return { material, aim, dispose: () => material.dispose() }
}
