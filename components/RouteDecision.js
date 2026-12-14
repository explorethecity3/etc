import Link from 'next/link'
import { getItineraryLandingByCity } from '@/lib/itineraryLandingData'
import { getCheckerCity } from '@/lib/tripCheckerData'
import { analyseTrip } from '@/lib/tripChecker'

const notes = {
  bangalore: {
    title: 'Meeting friends at Lalbagh? Pick the gate first.',
    text: 'The Green Line’s Lalbagh station is a short walk from a garden entrance. Send that meeting point to everyone instead of just saying “Lalbagh”. If someone arrives by cab at another gate, agree to meet inside before starting the walk.',
    source: 'Karnataka Tourism · Lalbagh access and admission',
    url: 'https://karnatakatourism.org/en/attractions/lalbagh-botanical-garden/',
    omit: 'Bangalore Palace',
  },
  mumbai: {
    title: 'Gateway photo or Elephanta ferry?',
    text: 'The ferry leaves from the Gateway of India, but the caves aren’t a quick extra stop. If the island is the reason you came, start with the ferry and leave the rest of the day flexible. For a mainland afternoon, keep Marine Drive and skip the crossing. Neither route below includes the ferry.',
    source: 'Maharashtra Tourism · Getting to Elephanta',
    url: 'https://maharashtratourism.gov.in/cave/elephanta/',
    omit: 'Haji Ali Dargah',
  },
  goa: {
    title: 'Two churches, one arrival in Old Goa',
    text: 'The Basilica of Bom Jesus and Se Cathedral face the same square. See them together before heading to Fontainhas. If you’re enjoying lunch in Panaji, drop the fort instead of cutting the walk short. Check service times before planning an interior visit.',
    source: 'Goa Tourism Development Corporation · Se Cathedral and the square',
    url: 'https://goa-tourism.com/church/se-cathedral-goa/',
    omit: 'Fort Aguada',
  },
  delhi: {
    title: 'A Monday changes the museum plan',
    text: 'The National Museum on Janpath closes on Mondays and national holidays. If the galleries are your priority, pick another date. The shorter option below shows the time released by dropping the museum, not a guarantee that the other monuments are open. Check each venue separately.',
    source: 'National Museum, New Delhi · Plan your visit',
    url: 'https://nationalmuseumindia.gov.in/en/plan-your-visit',
    omit: 'National Museum',
  },
  jaipur: {
    title: 'How much time does Amber add to an Old City day?',
    text: 'Amber Palace is about 11 km from central Jaipur. The Old City alone takes over six hours in this plan. Arriving at lunch? Pick one interior, see the Hawa Mahal façade from the street and check last admission before adding another stop. Give Amber the next morning.',
    source: 'Rajasthan Tourism · Amber Palace location and access',
    url: 'https://www.tourism.rajasthan.gov.in/amber-palace.html',
    omit: 'Amber Fort',
  },
}

export default function RouteDecision({ slug }) {
  const note = notes[slug]
  const route = getItineraryLandingByCity(slug)
  const city = getCheckerCity(slug)
  if (!note || !route || !city) return null
  const stops = route.stopNames.map(name => city.places.find(p => p.name === name))
  if (stops.some(p => !p) || !route.stopNames.includes(note.omit)) return null
  const options = [stops, stops.filter(p => p.name !== note.omit)]
  return <aside className="my-7 rounded-xl border border-teal-200 bg-teal-50 p-5 text-slate-900">
    <h3 className="text-xl font-bold">{note.title}</h3>
    <p className="mt-3 leading-7">{note.text}</p>
    <div className="my-4 grid gap-3 sm:grid-cols-2">
      {options.map((places, i) => {
        const { totalMinutes } = analyseTrip({city, selectedPlaceIds: places.map(p => p.id)}).metrics
        return <div key={i} className="rounded-lg bg-white p-4">
          <strong>{i ? 'Without ' + note.omit : 'Full route'}</strong>
          <p className="my-1 text-xl font-semibold">{Math.floor(totalMinutes / 60)}h {totalMinutes % 60}m</p>
          <p className="text-sm leading-6">{places.map(p => p.name).join(' → ')}</p>
        </div>
      })}
    </div>
    <p className="text-sm">Our <Link className="underline" href="/methodology">checker estimates</Link> include transfers and breaks, not live traffic or opening hours.</p>
    <Link className="my-3 inline-block font-bold text-teal-900 underline" href={`/itineraries/${route.slug}`}>Edit this route and check your day →</Link>
    <p className="text-sm">Access note checked 14 December 2026 · <a className="underline" href={note.url}>{note.source}</a></p>
  </aside>
}
