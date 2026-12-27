import develop from '../develop.glsl?raw'
import { poses, resting } from '../poses.js'
import sparrow from '../sparrow.glsl?raw'
import trace from '../trace.glsl?raw'
import { createTracer } from '../tracer.js'

const SIZE = 640
const PASSES = 160
const FRAME_BUDGET = 24
const DRAG_SPEED = 0.01
const STORE = 'sparrow-playground'

const groups = {
  Head: [
    slider('Turn', 'uHead', 0, -1.2, 1.2),
    slider('Nod', 'uHead', 1, -0.6, 0.6),
    slider('Tilt', 'uHead', 2, -0.8, 0.8),
  ],
  Face: [
    slider('Beak', 'uBeak', 0, 0, 1),
    choice('Eyes', 'uLids', { Open: 0, Happy: 1, Asleep: -1 }),
    slider('Brows', 'uBrows', 0, -0.6, 0.6),
    toggle('Puzzled', 'uPuzzled'),
  ],
  Body: [
    slider('Right wing', 'uWings', 0, 0, 2.4),
    slider('Left wing', 'uWings', 1, 0, 2.4),
    slider('Tail', 'uTail', 0, -1, 0.6),
    toggle('Legs and tail', 'uWhole'),
  ],
  Camera: [
    slider('Around', 'uCamera', 0, -3.14, 3.14),
    slider('Height', 'uCamera', 1, -0.6, 1.2),
    slider('Sideways', 'uFrame', 0, -1, 1),
    slider('Up', 'uFrame', 1, -1, 1),
    slider('Distance', 'uFrame', 2, 1, 3),
  ],
}

const canvas = document.querySelector('#sparrow')
const preset = document.querySelector('#preset')
const name = document.querySelector('#name')
const code = document.querySelector('#code')
const copied = document.querySelector('#copied')

const saved = JSON.parse(sessionStorage.getItem(STORE) ?? 'null')
const state = saved ?? {
  preset: 'hello',
  name: 'myPose',
  pose: structuredClone(poses.hello),
}
const tracer = createTracer(canvas, SIZE, { sparrow, trace, develop })
let pass = 0

function read(uniform, index) {
  return [state.pose[uniform]].flat()[index]
}

function write(uniform, index, value) {
  if (Array.isArray(state.pose[uniform]))
    state.pose[uniform][index] = value
  else
    state.pose[uniform] = value
  update()
}

function field(label, control, ...rest) {
  const element = document.createElement('label')
  element.className = 'field'
  element.append(label, control, ...rest)
  return element
}

function slider(label, uniform, index, min, max) {
  const input = Object.assign(document.createElement('input'), { type: 'range', min, max, step: 0.01 })
  const output = document.createElement('output')
  input.addEventListener('input', () => write(uniform, index, input.valueAsNumber))
  return {
    element: field(label, input, output),
    show() {
      input.value = read(uniform, index)
      output.textContent = read(uniform, index).toFixed(2)
    },
  }
}

function toggle(label, uniform) {
  const input = Object.assign(document.createElement('input'), { type: 'checkbox' })
  input.addEventListener('change', () => write(uniform, 0, Number(input.checked)))
  return {
    element: field(label, input),
    show() {
      input.checked = read(uniform, 0) === 1
    },
  }
}

function choice(label, uniform, options) {
  const select = document.createElement('select')
  select.append(...Object.entries(options).map(([text, value]) => new Option(text, value)))
  select.addEventListener('change', () => write(uniform, 0, Number(select.value)))
  return {
    element: field(label, select),
    show() {
      select.value = read(uniform, 0)
    },
  }
}

function snippet() {
  const changed = Object.entries(state.pose)
    .filter(([uniform, value]) => String(value) !== String(resting[uniform]))
    .map(([uniform, value]) => `    ${uniform}: ${Array.isArray(value)
      ? `[${value.join(', ')}]`
      : value},\n`)
  return `  ${state.name}: {\n    ...resting,\n${changed.join('')}  },`
}

function update() {
  for (const control of Object.values(groups).flat())
    control.show()
  preset.value = state.preset
  name.value = state.name
  code.textContent = snippet()
  sessionStorage.setItem(STORE, JSON.stringify(state))
  pass = 0
}

function draw() {
  if (pass < PASSES) {
    if (pass === 0)
      tracer.start(state.pose)
    const started = performance.now()
    while (pass < PASSES && performance.now() - started < FRAME_BUDGET)
      tracer.trace(pass++)
    tracer.develop(pass)
  }
  requestAnimationFrame(draw)
}

function clamp(value, min, max) {
  return Number(Math.min(max, Math.max(min, value)).toFixed(2))
}

function turn(angle) {
  return clamp(angle - 2 * Math.PI * Math.round(angle / (2 * Math.PI)), -3.14, 3.14)
}

document.querySelector('#groups').append(...Object.entries(groups).map(([title, controls]) => {
  const group = document.createElement('fieldset')
  const legend = document.createElement('legend')
  legend.textContent = title
  group.append(legend, ...controls.map(control => control.element))
  return group
}))
preset.append(...Object.keys(poses).map(pose => new Option(pose)))

preset.addEventListener('change', () => {
  state.preset = preset.value
  state.pose = structuredClone(poses[preset.value])
  update()
})

name.addEventListener('input', () => {
  if (!name.validity.valid || name.value === '')
    return
  state.name = name.value
  update()
})

document.querySelector('#controls').addEventListener('submit', event => event.preventDefault())

document.querySelector('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(snippet())
    copied.textContent = 'Copied, paste it into poses.js'
  }
  catch {
    copied.textContent = 'Copy failed, select the text above'
  }
  setTimeout(() => copied.textContent = '', 3000)
})

canvas.addEventListener('pointerdown', event => canvas.setPointerCapture(event.pointerId))
canvas.addEventListener('pointermove', (event) => {
  if (!canvas.hasPointerCapture(event.pointerId))
    return
  const [around, height] = state.pose.uCamera
  state.pose.uCamera = [
    turn(around - event.movementX * DRAG_SPEED),
    clamp(height + event.movementY * DRAG_SPEED, -0.6, 1.2),
  ]
  update()
})

update()
draw()
