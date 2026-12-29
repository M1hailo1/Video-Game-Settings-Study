import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { verticalFov } from '../demos/field-of-view/fov.js'
import { decimals } from '../i18n/decimals.js'
import { flyCamera } from './flight.js'
import { createOcclusionUniforms, createPipeline } from './pipeline.js'
import { NO_LIMIT } from './profile.js'
import { heightAt } from './terrain.js'
import { createFrameTimer } from './timer.js'
import { createWorld } from './world.js'

const FOVS = [70, 90, 110]
const FRAME_TIMES = [1 / 30, 1 / 60, 1 / 144, 0]
// rAF timing wobbles, without some slack a 60 Hz screen would sometimes wait 3 frames
const FRAME_SLACK = 0.003
const LONGEST_STEP = 0.1

// takes over rendering of its canvas. clockRef holds the time in the scene and the distance in focus:
// the main canvas changes them, the other side of the comparison only reads them. fov comes separately because both sides need
// the same one to line up. show and view look inside the frame, see render in pipeline.js. pixels is the
// size to draw at instead of the size of the canvas
function PlaygroundScene({
  profile,
  fov,
  daytime,
  clockRef,
  driver = false,
  flying,
  flight = flyCamera,
  paused = false,
  show,
  view,
  pixels,
  statsRef,
  timerRef,
}) {
  const gl = useThree((state) => state.gl)
  const scene = useThree((state) => state.scene)
  const size = useThree((state) => state.size)
  const dpr = useThree((state) => state.viewport.dpr)
  const sinceFrame = useRef(0)
  const sinceStats = useRef(1)
  const drawnSize = useRef(null)

  const { world, pipeline, timer } = useMemo(() => {
    const occlusion = createOcclusionUniforms()
    const world = createWorld(occlusion)
    return { world, pipeline: createPipeline(gl, world, occlusion), timer: createFrameTimer(gl) }
  }, [gl])

  useEffect(
    () => () => {
      pipeline.dispose()
      world.dispose()
      timer.dispose()
    },
    [pipeline, world, timer],
  )

  useEffect(() => {
    if (!timerRef) return
    timerRef.current = timer
    return () => {
      timerRef.current = null
    }
  }, [timer, timerRef])

  const quality = profile['texture-quality']
  const filter = profile['texture-filtering']
  const shadows = profile.shadows
  const reach = profile['draw-distance']
  useEffect(() => world.setTime(daytime), [world, daytime])
  useEffect(() => world.setTextures(quality, filter), [world, quality, filter])
  useEffect(() => world.setShadows(shadows), [world, shadows])
  useEffect(() => world.setDrawDistance(reach), [world, reach])

  useEffect(() => {
    const [width, height] =
      pixels ?? [size.width, size.height].map((side) => Math.round(side * dpr))
    drawnSize.current = pipeline.resize(width, height, dpr, profile)
  }, [pipeline, size, dpr, profile, pixels])

  useFrame(({ gl, camera, controls }, delta) => {
    const limit = FRAME_TIMES[profile['frame-rate-limit']]
    sinceFrame.current += delta
    if (profile['frame-rate-limit'] < NO_LIMIT && sinceFrame.current + FRAME_SLACK < limit) return
    const clock = clockRef.current
    if (driver && !paused) clock.time += Math.min(sinceFrame.current, LONGEST_STEP)
    // what is left over counts for the next frame, so 144 doesn't become 72 on a 165 Hz screen
    sinceFrame.current = limit ? Math.min(sinceFrame.current - limit, limit) : 0

    const { time } = clock
    if (driver) {
      if (flying) clock.focus = flight(camera, time)
      else if (controls) {
        const lowest = Math.max(heightAt(camera.position.x, camera.position.z), 0) + 0.7
        camera.position.y = Math.max(camera.position.y, lowest)
        clock.focus = camera.position.distanceTo(controls.target)
      }
    }
    camera.fov = verticalFov(FOVS[fov], size.width / size.height)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()

    world.update(time, camera.position)
    gl.info.autoReset = false
    gl.info.reset()
    if (show) {
      const measure = driver ? timer.measure : undefined
      pipeline.render(scene, camera, profile, { ...clock, show, view, measure })
    } else timer.measure('frame', () => pipeline.render(scene, camera, profile, clock))

    for (let i = 0; i < timer.extra; i++) pipeline.render(scene, camera, profile, clock)

    sinceStats.current += delta
    if (!statsRef?.current || sinceStats.current < 0.5) return
    sinceStats.current = 0
    if (show) return statsRef.current.steps?.(timer)
    const { width, height } = drawnSize.current
    const work = timer.value('frame')
    statsRef.current.size.textContent = `${width} × ${height}`
    statsRef.current.triangles.textContent = decimals(gl.info.render.triangles, 0)
    statsRef.current.work.textContent = work === null ? '--' : `${decimals(work)} ms`
  }, 1)

  return <primitive object={world.group} />
}

export default PlaygroundScene
