// બધું browser ના IndexedDB માં સચવાય છે (database server ની જરૂર નથી)
let dbp
function db() {
  dbp ??= new Promise((res, rej) => {
    const r = indexedDB.open('kankotri', 1)
    r.onupgradeneeded = () => {
      r.result.createObjectStore('projects', { keyPath: 'id' })
      r.result.createObjectStore('assets', { keyPath: 'id' })
    }
    r.onsuccess = () => res(r.result)
    r.onerror = () => rej(r.error)
  })
  return dbp
}

async function run(store, mode, fn) {
  const d = await db()
  return new Promise((res, rej) => {
    const tx = d.transaction(store, mode)
    const req = fn(tx.objectStore(store))
    tx.oncomplete = () => res(req.result)
    tx.onerror = () => rej(tx.error)
  })
}

export const listProjects = () => run('projects', 'readonly', s => s.getAll())
export const saveProject = (p) => run('projects', 'readwrite', s => s.put(p))
export const deleteProject = (id) => run('projects', 'readwrite', s => s.delete(id))
export const getAsset = (id) => run('assets', 'readonly', s => s.get(id))
export const saveAsset = (a) => run('assets', 'readwrite', s => s.put(a))
export const listAssets = () => run('assets', 'readonly', s => s.getAll())
export const deleteAsset = (id) => run('assets', 'readwrite', s => s.delete(id))
export const listThemes = async () => (await listAssets()).filter(a => a.kind === 'theme')

export const readDataURL = (file) => new Promise((res, rej) => {
  const r = new FileReader()
  r.onload = () => res(r.result)
  r.onerror = () => rej(r.error)
  r.readAsDataURL(file)
})

// project વાપરતું હોય તે બધી upload કરેલી ફાઈલ
export async function assetsOf(project) {
  const ids = new Set()
  Object.values(project.custom).forEach(c => {
    if (c.bg) ids.add(c.bg)
    c.extra?.forEach(e => e.asset && ids.add(e.asset))
  })
  if (project.music.asset) ids.add(project.music.asset)
  if (project.style?.ganeshAsset) ids.add(project.style.ganeshAsset)
  if (project.style?.couple) ids.add(project.style.couple)
  Object.values(project.style?.parts || {}).forEach(id => id && ids.add(id))
  if (project.themeId.startsWith('user:')) {
    ids.add(project.themeId)
    ;(await getAsset(project.themeId))?.images?.forEach(i => ids.add(i))
  }
  // પોતાના font
  const text = JSON.stringify(project)
  for (const a of await listAssets()) if (a.kind === 'font' && text.includes(JSON.stringify(a.family))) ids.add(a.id)
  return (await Promise.all([...ids].map(getAsset))).filter(Boolean)
}
