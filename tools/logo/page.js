import { createTracer } from './tracer.js'

const { size, passes, shaders, poses } = globalThis.job
const canvas = document.createElement('canvas')
const tracer = createTracer(canvas, size, shaders)

for (const pose of poses) {
  tracer.start(pose)
  for (let pass = 0; pass < passes; pass++)
    tracer.trace(pass)
  tracer.develop(passes)
  const image = document.createElement('pre')
  image.textContent = canvas.toDataURL('image/png')
  document.body.append(image)
}
