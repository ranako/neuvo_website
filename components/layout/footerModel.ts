import {
  Clock, Data3DTexture, DoubleSide, Group, Mesh, MeshStandardMaterial, NoColorSpace, PerspectiveCamera,
  Scene, ShaderMaterial, Texture, Vector2, WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
import { LUT3dlLoader } from 'three/examples/jsm/loaders/LUT3dlLoader.js'

async function read(url: string, signal: AbortSignal) {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`Footer asset returned ${response.status}`)
  return response
}

function parseGrade(text: string) {
  // Photoshop rounds 1023 / 7 to integer grid positions. Three requires
  // identical steps and only uses the header to determine the cube size.
  const uniform = text.replace(/^0 146 292 438 585 731 877 1023\s*$/m, '0 1 2 3 4 5 6 7')
  return new LUT3dlLoader().parse(uniform).texture3D
}

const vertexShader = `
  attribute vec2 uv1;
  varying vec2 bakedUV;
  uniform vec2 pointer;
  uniform float strength, time, phase, aspect, influence;
  void main() {
    bakedUV = uv1;
    vec4 view = modelViewMatrix * vec4(position, 1.);
    vec4 clip = projectionMatrix * view;
    vec2 delta = (clip.xy / clip.w - pointer) * vec2(aspect, 1.);
    float proximity = exp(-dot(delta,delta)*5.);
    float flex = smoothstep(0.,1.6,length(position));
    float wave = sin(time*.78 + phase + view.y*.59 + view.x*.38);
    view.xy += strength * flex * vec2(.025*wave, .014*cos(phase+time*.63));
    view.xy += strength * influence * proximity * delta * .42;
    gl_Position = projectionMatrix * view;
  }
`

const fragmentShader = `
  precision highp sampler3D;
  varying vec2 bakedUV;
  uniform sampler2D diffuseMap, bakedMap, maskMap;
  uniform sampler3D grade;
  uniform int bakedChannel, maskChannel;
  void main() {
    if (maskChannel >= 0 && texture2D(maskMap,bakedUV).rgb[max(0,maskChannel)] < .45) discard;
    vec3 base = texture2D(diffuseMap,bakedUV).rgb;
    float light = texture2D(bakedMap,bakedUV).rgb[bakedChannel];
    vec3 color = clamp(base * (1.05 + light * .84),0.,1.);
    gl_FragColor = vec4(texture(grade,(color*7.+.5)/8.).rgb,1.);
  }
`

/**
 * `pace` is awaited between the expensive steps (parse, material setup, the
 * WebGL context, each texture upload). The caller makes it wait for an idle
 * moment between scroll gestures, so the one-off setup never lands inside a
 * scroll. With the default it runs straight through, as before.
 */
export async function mountFooterModel(host: HTMLElement, url: string, signal: AbortSignal, pace: () => Promise<void> = async () => {}) {
  if (signal.aborted) return
  const [bytes, table] = await Promise.all([
    read(url, signal).then(r => r.arrayBuffer()),
    read('/models/footer/lut.3dl', signal).then(r => r.text()),
  ])
  await pace()
  if (signal.aborted) return
  const decoder = new DRACOLoader().setDecoderPath('/draco/')
  const loader = new GLTFLoader().setDRACOLoader(decoder)
  const { scene: root, cameras } = await loader.parseAsync(bytes, '')
    .finally(() => decoder.dispose())
  const textures = new Set<Texture>()
  const flowers: Mesh[] = []
  root.traverse(node => {
    if (!(node instanceof Mesh)) return
    if (node.userData.type === 'proxy') node.visible = false
    else flowers.push(node)
    for (const value of Object.values(node.material)) {
      if (value instanceof Texture) textures.add(value)
    }
  })
  let renderer: WebGLRenderer | undefined
  let frame = 0
  const lifetime = new AbortController()
  const options = { signal: lifetime.signal }
  const resize = new ResizeObserver(layout)
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    refresh()
  })
  function dispose() {
    if (lifetime.signal.aborted) return
    lifetime.abort()
    resize.disconnect()
    visibility.disconnect()
    cancelAnimationFrame(frame)
    root.traverse(node => {
      if (!(node instanceof Mesh)) return
      node.geometry.dispose()
      node.material.dispose()
    })
    textures.forEach(texture => {
      texture.dispose()
      texture.image?.close?.()
    })
    renderer?.domElement.remove()
    renderer?.dispose()
    if (renderer) delete host.dataset.rendered
  }
  if (signal.aborted) return dispose()
  signal.addEventListener('abort', dispose, { once: true })
  const scene = new Scene()
  const pivot = new Group()
  const camera = cameras[0] as PerspectiveCamera
  const pose = camera?.quaternion.clone()
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const clock = new Clock()
  const target = new Vector2()
  const current = new Vector2()
  const time = { value: 0 }
  const strength = { value: 0 }
  const aspect = { value: 1 }
  const pointer = { value: new Vector2() }
  const influence = { value: 0 }
  let active = false
  let visible = false

  function layout() {
    const w = host.clientWidth, h = host.clientHeight
    if (!renderer || !w || !h || lifetime.signal.aborted) return
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
    renderer.setSize(w, h, false)
    camera.aspect = aspect.value = w / h
    const portrait = w < h
    camera.quaternion.copy(pose)
    if (portrait) camera.rotateZ(Math.PI / 2)
    camera.zoom = portrait ? 1.16 : 1.28
    camera.updateProjectionMatrix()
    refresh()
  }
  function refresh() {
    cancelAnimationFrame(frame)
    frame = 0
    if (!visible || document.hidden || lifetime.signal.aborted) return
    clock.start()
    draw()
  }
  function draw() {
    if (!renderer || lifetime.signal.aborted) return
    const dt = Math.min(.05, clock.getDelta())
    strength.value = motion.matches ? 0 : 1
    if (motion.matches) current.set(0, 0)
    else {
      time.value += dt
      current.lerp(target, 1 - Math.exp(-6 * dt))
    }
    influence.value += (Number(active) - influence.value) * (1 - Math.exp(-8 * dt))
    if (active) pointer.value.copy(current)
    pivot.rotation.set(0, current.x * .038, current.y * .025)
    try {
      renderer.render(scene, camera)
      if (!host.dataset.rendered) host.dataset.rendered = String(flowers.length)
    } catch (error) {
      dispose()
      throw error
    }
    if (!motion.matches) frame = requestAnimationFrame(draw)
    else frame = 0
  }
  try {
    if (!camera?.isPerspectiveCamera || flowers.length !== 15) throw new Error('Unexpected footer model')
    // Exported camera scale is 377x. Preserve the pose without scaling the clipping planes.
    camera.removeFromParent()
    camera.scale.setScalar(1)
    const grade: Data3DTexture = parseGrade(table)
    textures.add(grade)
    // Only the maps the shader samples are uploaded ahead of time.
    const uploads = new Set<Texture>([grade])
    for (const [index, mesh] of flowers.entries()) {
      const source = mesh.material
      if (!(source instanceof MeshStandardMaterial) || !source.map || !source.emissiveMap) throw new Error('Missing baked flower maps')
      const { lightmap_channel, alphamap_channel } = source.userData
      source.map.colorSpace = source.emissiveMap.colorSpace = NoColorSpace
      mesh.material = new ShaderMaterial({
        side: DoubleSide, vertexShader, fragmentShader,
        uniforms: {
          pointer, time, strength, aspect, influence, phase: { value: index * 2.4 },
          grade: { value: grade }, diffuseMap: { value: source.map },
          bakedMap: { value: source.emissiveMap }, bakedChannel: { value: lightmap_channel },
          maskMap: { value: source.metalnessMap }, maskChannel: { value: alphamap_channel ?? -1 },
        },
      })
      uploads.add(source.map).add(source.emissiveMap)
      if (source.metalnessMap) uploads.add(source.metalnessMap)
      source.dispose()
    }
    await pace()
    if (lifetime.signal.aborted) return
    renderer = new WebGLRenderer({ alpha: true, antialias: true })
    renderer.domElement.addEventListener('webglcontextlost', dispose, options)
    host.append(renderer.domElement)
    scene.add(pivot)
    pivot.add(root)
    const footer = host.closest('footer')!
    const move = (event: PointerEvent) => {
      if (motion.matches) return
      const rect = host.getBoundingClientRect()
      target.set(2 * (event.clientX - rect.left) / rect.width - 1, 1 - 2 * (event.clientY - rect.top) / rect.height)
      active = true
    }
    const reset = () => { active = false; target.set(0, 0) }
    footer.addEventListener('pointermove', move, options)
    footer.addEventListener('pointerdown', move, options)
    footer.addEventListener('pointerleave', reset, options)
    footer.addEventListener('pointercancel', reset, options)
    window.addEventListener('blur', reset, options)
    motion.addEventListener('change', () => { reset(); refresh() }, options)
    document.addEventListener('visibilitychange', refresh, options)
    layout()
    // Compile the shader and upload each texture before the first visible
    // frame, one piece per idle moment, instead of all inside that frame.
    await renderer.compileAsync(scene, camera)
    for (const texture of uploads) {
      await pace()
      if (lifetime.signal.aborted) return
      renderer.initTexture(texture)
    }
    resize.observe(host)
    visibility.observe(host)
  } catch (error) {
    dispose()
    throw error
  }
}
