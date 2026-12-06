import DemoViewer from '../viewer/DemoViewer.jsx'

// generic scene shown on settings that don't have their own demo yet
function PreviewScene() {
  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight
        position={[5, 8, 4]}
        intensity={2.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[7, 64]} />
        <meshStandardMaterial color="#4a5066" />
      </mesh>

      <mesh position={[-1.9, 0.75, 1.6]} castShadow>
        <boxGeometry args={[1.5, 1.5, 1.5]} />
        <meshStandardMaterial color="#4fd1c5" />
      </mesh>
      <mesh position={[0, 0.8, 0]} castShadow>
        <sphereGeometry args={[0.8, 48, 48]} />
        <meshStandardMaterial color="#e8eaf0" roughness={0.3} />
      </mesh>
      <mesh position={[1.9, 0.9, -1.6]} castShadow>
        <torusKnotGeometry args={[0.5, 0.18, 128, 24]} />
        <meshStandardMaterial color="#f6ad55" metalness={0.3} roughness={0.4} />
      </mesh>
    </>
  )
}

function PreviewDemo() {
  return (
    <DemoViewer canvasProps={{ shadows: 'percentage' }}>
      <PreviewScene />
    </DemoViewer>
  )
}

export default PreviewDemo
