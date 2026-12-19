import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { HalfFloatType, Matrix3, ShaderMaterial, WebGLRenderTarget } from 'three'
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js'

const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`

const fragmentShader = `
uniform sampler2D image;
uniform mat3 gameFilter;
uniform mat3 vision;
varying vec2 vUv;
void main() {
  vec3 color = clamp(texture2D(image, vUv).rgb, 0.0, 1.0);
  color = clamp(gameFilter * color, 0.0, 1.0);
  color = clamp(vision * color, 0.0, 1.0);
  gl_FragColor = vec4(color, 1.0);
  #include <colorspace_fragment>
}`

// takes over rendering of the canvas it's placed in
function ColorView({ filter, vision }) {
  const gl = useThree((state) => state.gl)
  const size = useThree((state) => state.size)
  const dpr = useThree((state) => state.viewport.dpr)

  const { target, quad, uniforms } = useMemo(() => {
    const samples = Math.min(4, gl.capabilities.maxSamples)
    const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples })
    const uniforms = {
      image: { value: target.texture },
      gameFilter: { value: new Matrix3() },
      vision: { value: new Matrix3() },
    }
    const material = new ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      depthTest: false,
      depthWrite: false,
    })
    return { target, quad: new FullScreenQuad(material), uniforms }
  }, [gl])

  useEffect(() => {
    uniforms.gameFilter.value.set(...filter.flat())
    uniforms.vision.value.set(...vision.flat())
  }, [uniforms, filter, vision])

  useEffect(() => {
    target.setSize(Math.round(size.width * dpr), Math.round(size.height * dpr))
  }, [target, size, dpr])

  useEffect(
    () => () => {
      target.dispose()
      quad.material.dispose()
      quad.dispose()
    },
    [target, quad],
  )

  useFrame(({ scene, camera }) => {
    gl.setRenderTarget(target)
    gl.render(scene, camera)
    gl.setRenderTarget(null)
    quad.render(gl)
  }, 1)

  return null
}

export default ColorView
