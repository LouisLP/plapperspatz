import type { Plugin } from 'vite'
import { normalizePath } from 'vite'
import { DATA_DIR, loadContent } from './load.ts'

const MODULE_ID = 'virtual:content'
const RESOLVED_ID = `\0${MODULE_ID}`

export function contentPlugin(): Plugin {
  const dataDir = normalizePath(DATA_DIR)

  return {
    name: 'plapperspatz:content',
    resolveId: id => id === MODULE_ID
      ? RESOLVED_ID
      : undefined,
    async load(id) {
      if (id !== RESOLVED_ID)
        return
      return `export default ${JSON.stringify(await loadContent())}`
    },
    configureServer(server) {
      server.watcher.add(dataDir)
      server.watcher.on('all', (_, file) => {
        const module = server.moduleGraph.getModuleById(RESOLVED_ID)
        if (module && normalizePath(file).startsWith(dataDir))
          void server.reloadModule(module)
      })
    },
  }
}
