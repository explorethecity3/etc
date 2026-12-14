import { getAllCities, getCityData } from '@/lib/cityData'
import { symbolFor } from '@/lib/fieldAtlas.mjs'
import { getCheckerCity } from '@/lib/tripCheckerData'
import FieldAtlasView from './FieldAtlasView'

export default function FieldAtlas() {
  // Only names and symbol types cross the server/client boundary, not whole guides.
  const cities = getAllCities().map(({slug,name}) => {
    const d = getCityData(slug)
    const checker = getCheckerCity(slug)
    const entries = checker?.places || [d?.attractions,d?.topAttractions,d?.placesToExplore].find(Array.isArray) || []
    const stops = entries.filter(p => p?.name).slice(0,6).map(p=>({name:p.name,model:symbolFor(p.name)}))
    return {slug,name,stops,canCheck:Boolean(checker)}
  })
  return <FieldAtlasView cities={cities}/>
}
