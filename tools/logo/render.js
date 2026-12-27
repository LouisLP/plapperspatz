import { Buffer } from 'node:buffer'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import process from 'node:process'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'
import { poses } from './poses.js'

const MASCOT_POSES = ['right', 'wrong', 'lost', 'asleep']
const PAGE = '#fbf6ee'
const CLEAR = '#0000'
const here = import.meta.dirname
const assets = join(here, '../../apps/web/public')
const previews = join(here, 'out')

const chrome = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find(path => path && existsSync(path))

if (!chrome)
  throw new Error('Chrome not found, set CHROME_PATH')

function source(name) {
  return readFileSync(join(here, name), 'utf8')
}

function render(wanted) {
  const folder = mkdtempSync(join(tmpdir(), 'sparrow-'))
  const job = {
    size: 1024,
    passes: 160,
    shaders: {
      sparrow: source('sparrow.glsl'),
      trace: source('trace.glsl'),
      develop: source('develop.glsl'),
    },
    poses: wanted,
  }
  const imports = {
    './tracer.js': `data:text/javascript,${encodeURIComponent(source('tracer.js'))}`,
  }
  const page = join(folder, 'page.html')
  writeFileSync(page, `<body><script type="importmap">${JSON.stringify({ imports })}</script><script>globalThis.job = ${JSON.stringify(job)}</script><script type="module">${source('page.js')}</script>`)
  const html = execFileSync(chrome, [
    '--headless=new',
    `--user-data-dir=${join(folder, 'profile')}`,
    '--dump-dom',
    pathToFileURL(page).href,
  ], {
    encoding: 'utf8',
    maxBuffer: 2 ** 30,
    stdio: ['ignore', 'pipe', 'ignore'],
  })
  rmSync(folder, {
    recursive: true,
    force: true,
    maxRetries: 5,
    retryDelay: 200,
  })

  const images = [
    ...html.matchAll(/<pre>data:image\/png;base64,([^<]+)/g),
  ].map(([, data]) => Buffer.from(data, 'base64'))
  if (images.length !== wanted.length)
    throw new Error('Chrome did not finish rendering, open the page in a visible window to see why')
  return Promise.all(images.map(image => sharp(image).trim({ background: CLEAR, threshold: 1 }).png().toBuffer()))
}

function picture(image, size) {
  return sharp(image)
    .resize(size, size, { fit: 'contain', background: CLEAR })
    .webp({ quality: 82 })
}

async function icon(image, size, fill, background) {
  const inner = Math.round(size * fill)
  const bird = await sharp(image).resize(inner, inner, { fit: 'contain', background: CLEAR }).toBuffer()
  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background,
    },
  })
    .composite([
      { input: bird },
    ])
    .png({ palette: true, quality: 90 })
}

async function face(image) {
  const mask = Buffer.from('<svg width="396" height="396"><circle cx="198" cy="198" r="198"/></svg>')
  const bird = await sharp(image).resize(512, 512, { fit: 'contain', background: CLEAR }).toBuffer()
  return sharp(bird)
    .extract({
      left: 116,
      top: 19,
      width: 396,
      height: 396,
    })
    .composite([
      { input: mask, blend: 'dest-in' },
    ])
    .png()
    .toBuffer()
}

async function renderPreviews(names) {
  const unknown = names.filter(name => !(name in poses))
  if (unknown.length > 0)
    throw new Error(`Unknown pose: ${unknown.join(', ')}. Choose from ${Object.keys(poses).join(', ')}`)

  const images = await render(names.map(name => poses[name]))
  mkdirSync(previews, { recursive: true })
  await Promise.all(images.map((image, index) => sharp(image).toFile(join(previews, `${names[index]}.png`))))
}

async function renderAssets() {
  const [logo, ...mascots] = await render([
    poses.logo,
    ...MASCOT_POSES.map(name => poses[name]),
  ])
  await picture(logo, 528).toFile(join(assets, 'sparrow.webp'))
  await Promise.all(mascots.map((image, index) => picture(image, 352).toFile(join(assets, `sparrow-${MASCOT_POSES[index]}.webp`))))

  const icons = [
    ['favicon.png', await icon(await face(logo), 64, 1, CLEAR)],
    ['pwa-192x192.png', await icon(logo, 192, 0.92, CLEAR)],
    ['pwa-512x512.png', await icon(logo, 512, 0.92, CLEAR)],
    ['maskable-icon-512x512.png', await icon(logo, 512, 0.66, PAGE)],
    ['apple-touch-icon-180x180.png', await icon(logo, 180, 0.8, PAGE)],
  ]
  await Promise.all(icons.map(([name, image]) => image.toFile(join(assets, name))))
}

const names = process.argv.slice(2)
void (names.length > 0
  ? renderPreviews(names)
  : renderAssets())
