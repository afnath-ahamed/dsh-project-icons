// Seeds an isolated DSH home with one workspace so the sidebar has a row to
// customize. Used by the Linux real-app check in CI.
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

const home = process.env.DSH_HOME
if (!home) {
  console.error('DSH_HOME is not set')
  process.exit(1)
}

const workspaceDir = process.env.CI_WORKSPACE_DIR || path.join(home, 'workspace')
fs.mkdirSync(path.join(home, 'storages'), { recursive: true })
fs.mkdirSync(workspaceDir, { recursive: true })

const id = crypto.randomUUID()
const now = new Date().toISOString()
const store = {
  unit: { name: 'workspace', version: 2 },
  global: {
    initialized: true,
    defaultWorkspaceId: id,
    workspaceIds: [id],
    archivedSessionIds: [],
    pinnedSessionIds: [],
  },
  tables: {
    workspaces: {
      [id]: { path: workspaceDir, title: 'ci-workspace', sessionIds: [], createdAt: now, updatedAt: now },
    },
  },
}
fs.writeFileSync(path.join(home, 'storages', 'workspace.json'), JSON.stringify(store, null, 2))
console.log('seeded workspace', id, workspaceDir)
