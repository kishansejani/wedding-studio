// મહેમાન ના નામ વાળી PDF
import { preparePage } from './render'
import { pageImage, pdfFromImages, safeName } from './exporters'
import { showsGuest } from './data'

// નામ વગર ના પેજ એક જ વાર બને
export async function pdfBuilder(project) {
  const pages = project.pages.filter(p => !p.hidden)
  const cache = new Map()
  for (const p of pages) if (!showsGuest(p)) cache.set(p.id, pageImage(await preparePage(project, p), .75, .85))
  return async name => {
    const imgs = []
    for (const p of pages) imgs.push(showsGuest(p) ? pageImage(await preparePage(project, p, name), .75, .85) : cache.get(p.id))
    return pdfFromImages(imgs)
  }
}

export async function namedPDF(project, name) {
  const blob = await (await pdfBuilder(project))(name)
  return new File([blob], `${safeName(name)}.pdf`, { type: 'application/pdf' })
}
