export const atlasTransferKey = 'etc-checker-import-v1'

export function readAtlasDay(raw, cities) {
  try {
    const { slug, names } = JSON.parse(raw)
    const city = cities.find(c => c.slug === slug)
    if (!city || !Array.isArray(names) || !names.length || names.length > 6) return null
    const ids = names.map(name => city.places.find(p => p.name === name)?.id)
    if (ids.some(id => !id) || new Set(ids).size !== ids.length) return null
    return { slug, ids }
  } catch {
    return null
  }
}
