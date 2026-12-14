'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

export default function CitySubmenu({ citySlug }) {
  const [active, setActive] = useState('')
  useEffect(() => {
    const update = () => setActive(window.location.hash.slice(1))
    update()
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [citySlug])

  const menuItems = [
    { name: 'About', path: `/cities/${citySlug}` },
    { name: 'Best Time', section: 'best-time' },
    { name: 'Places to Explore', section: 'places-to-explore', anchor: 'places' },
    { name: 'Food', section: 'food' },
    { name: 'Hidden Gems', section: 'hidden-gems' },
    { name: 'Travel Tips', section: 'travel-tips' },
    { name: 'Budget', section: 'budget' },
  ].map((item) => ({
    ...item,
    path: item.path || `/cities/${citySlug}#${item.anchor || item.section}`,
  }))

  return (
    <div className="bg-white border-b border-gray-200 sticky top-20 z-40 shadow-sm">
      <div className="container-custom">
        <div className="flex overflow-x-auto no-scrollbar">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              href={item.path}
              onClick={() => setActive(item.anchor || item.section || '')}
              className={`px-6 py-4 font-medium transition-all whitespace-nowrap border-b-2 ${
                active === (item.anchor || item.section || '')
                  ? 'text-primary border-primary'
                  : 'text-gray-600 border-transparent hover:text-primary hover:border-gray-300'
              }`}
            >
              {item.name}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
