const TILES = 4
const vertex = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0, 0.0, 1.0); }`

export function createTracer(canvas, size, shaders) {
  canvas.width = canvas.height = size
  const gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true })

  function program(fragment) {
    const built = gl.createProgram()
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ]) {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw new Error(gl.getShaderInfoLog(shader))
      gl.attachShader(built, shader)
    }
    gl.linkProgram(built)
    if (!gl.getProgramParameter(built, gl.LINK_STATUS))
      throw new Error(gl.getProgramInfoLog(built))
    return built
  }

  function addPass() {
    const step = Math.ceil(size / TILES)
    gl.enable(gl.SCISSOR_TEST)
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        gl.scissor(x, y, step, step)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
        gl.readPixels(x, y, 1, 1, gl.RGBA, gl.FLOAT, new Float32Array(4))
      }
    }
    gl.disable(gl.SCISSOR_TEST)
  }

  if (!gl.getExtension('EXT_color_buffer_float') || !gl.getExtension('EXT_float_blend'))
    throw new Error('This browser cannot blend float textures')

  gl.viewport(0, 0, size, size)
  const buffer = gl.createFramebuffer()
  const texture = gl.createTexture()
  gl.bindFramebuffer(gl.FRAMEBUFFER, buffer)
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, size, size)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
  const tracing = program(shaders.sparrow + shaders.trace)
  const developing = program(shaders.develop)

  function start(pose) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.useProgram(tracing)
    gl.uniform2f(gl.getUniformLocation(tracing, 'uSize'), size, size)
    for (const [uniform, value] of Object.entries(pose)) {
      const values = [value].flat()
      gl[`uniform${values.length}fv`](gl.getUniformLocation(tracing, uniform), values)
    }
  }

  function trace(pass) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer)
    gl.useProgram(tracing)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE)
    gl.uniform1i(gl.getUniformLocation(tracing, 'uPass'), pass)
    addPass()
    gl.disable(gl.BLEND)
  }

  function develop(passes) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.useProgram(developing)
    gl.uniform1i(gl.getUniformLocation(developing, 'uPasses'), passes)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  return { start, trace, develop }
}
