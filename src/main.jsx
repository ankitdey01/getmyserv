import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowRight, ArrowUpDown, BadgeCheck, ChevronDown, Hammer, Heart, HouseHeart,
  LayoutGrid, MapPin, PaintRoller, Search, Snowflake, Sparkles, Star, Wrench, X, Zap,
} from 'lucide-react'
import './style.css'
import { readSaved, writeSaved } from './saved.js'

const icons = {
  Plumbing: Wrench, Cleaning: Sparkles, Electrical: Zap,
  Carpentry: Hammer, Painting: PaintRoller, 'AC Repair': Snowflake,
}

function Dropdown({ label, icon: Icon, value, onChange, options, placeholder }) {
  return (
    <label className="dropdown">
      <Icon size={19} />
      <select aria-label={label} value={value} onChange={event => onChange(event.target.value)}>
        <option value="">{placeholder}</option>
        {options.map(option => <option key={option}>{option}</option>)}
      </select>
      <ChevronDown size={16} />
    </label>
  )
}

function ProviderCard({ provider, saved, onSave }) {
  const { id, name, category, city, rating, reviews, price, services } = provider
  const Icon = icons[category]
  const profile = useRef(null)
  return (
    <article>
      <div className="identity">
        <img src={`/${id}.webp`} alt="" width="72" height="72" />
        <div>
          <h2>{name} <BadgeCheck size={18} aria-label="Verified" /></h2>
          <span className="category" data-category={category}><Icon size={15} /> {category}</span>
        </div>
        <button className="heart" aria-label={`Save ${name}`} aria-pressed={saved} onClick={onSave}>
          <Heart size={21} />
        </button>
      </div>
      <div className="meta">
        <span><MapPin size={17} /> {city}</span>
        <span><Star size={17} /> <strong>{rating}</strong> ({reviews} reviews)</span>
      </div>
      <div className="footer">
        <span><strong>₹{price}</strong> / visit</span>
        <button aria-label={`View profile for ${name}`} onClick={() => profile.current.showModal()}>
          View profile <ArrowRight size={16} />
        </button>
      </div>
      <dialog ref={profile} aria-label={name}>
        <button className="close" aria-label="Close profile" onClick={() => profile.current.close()}><X /></button>
        <img src={`/${id}.webp`} alt="" width="90" height="90" />
        <h2>{name}</h2>
        <p>{category} · {city}</p>
        <p>{services}.</p>
        <strong>₹{price} per visit</strong>
      </dialog>
    </article>
  )
}

function App() {
  const [providers, setProviders] = useState([])
  const [status, setStatus] = useState('loading')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [city, setCity] = useState('')
  const [sort, setSort] = useState('')
  const [saved, setSaved] = useState(readSaved)
  const [savedOnly, setSavedOnly] = useState(false)

  useEffect(() => {
    fetch('/api/providers')
      .then(response => {
        if (!response.ok) throw new Error('Failed to load providers')
        return response.json()
      })
      .then(list => {
        if (!Array.isArray(list) || !list.every(provider =>
          typeof provider?.name === 'string' && typeof provider.city === 'string' &&
          Object.hasOwn(icons, provider.category) && Number.isInteger(provider.id)
        )) throw new Error('Invalid provider data')
        setProviders(list)
        setStatus('ready')
      })
      .catch(() => setStatus('error'))
  }, [])

  function toggleSaved(id) {
    const next = saved.includes(id) ? saved.filter(item => item !== id) : [...saved, id]
    setSaved(next)
    writeSaved(next)
  }

  function clearFilters() {
    setSearch('')
    setCity('')
    setCategory('')
    setSavedOnly(false)
  }

  const query = search.trim().toLowerCase()
  const matches = providers.filter(provider =>
    (!savedOnly || saved.includes(provider.id)) &&
    (!city || provider.city === city) &&
    (!category || provider.category === category) &&
    [provider.name, provider.category, provider.city].some(field => field.toLowerCase().includes(query))
  )
  if (sort === 'Highest rated') matches.sort((a, b) => b.rating - a.rating)
  if (sort === 'Lowest price') matches.sort((a, b) => a.price - b.price)

  return (
    <>
      <header className="wrap">
        <a className="brand" href="/"><HouseHeart size={35} /><span>GetMy<b>Serv</b></span></a>
        <Dropdown label="City" icon={MapPin} value={city} onChange={setCity} placeholder="All cities"
          options={[...new Set(providers.map(provider => provider.city))].sort()} />
        <button className="saved" aria-pressed={savedOnly} onClick={() => setSavedOnly(!savedOnly)}>
          <Heart size={19} /> Saved {saved.length > 0 && <span>{saved.length}</span>}
        </button>
      </header>
      <main>
        <section className="hero">
          <div className="wrap">
            <h1>Service Providers</h1>
            <p>Find trusted professionals for your home.</p>
            <div className="filters">
              <label className="search">
                <Search size={21} />
                <input type="search" placeholder="Search by name, service or city" aria-label="Search providers"
                  value={search} onChange={event => setSearch(event.target.value)} />
              </label>
              <Dropdown label="Category" icon={LayoutGrid} value={category} onChange={setCategory}
                placeholder="All categories" options={Object.keys(icons).sort()} />
            </div>
          </div>
        </section>
        <div className="wrap">
          {status === 'loading' && <p role="status">Loading providers…</p>}
          {status === 'error' && <div role="alert">Couldn’t load providers. <button onClick={() => location.reload()}>Try again</button></div>}
          {status === 'ready' && <>
            <div className="toolbar">
              <strong role="status">{matches.length} {savedOnly && 'saved '}provider{matches.length !== 1 && 's'}</strong>
              {(search || category || city || savedOnly) && <button onClick={clearFilters}>Clear filters</button>}
              <Dropdown label="Sort by" icon={ArrowUpDown} value={sort} onChange={setSort}
                placeholder="Recommended" options={['Highest rated', 'Lowest price']} />
            </div>
            <div className="cards">
              {matches.map(provider => <ProviderCard key={provider.id} provider={provider}
                saved={saved.includes(provider.id)} onSave={() => toggleSaved(provider.id)} />)}
            </div>
            {!matches.length && <p className="empty">
              {savedOnly && !saved.length ? 'Tap the heart on a provider to save their profile.' : 'No matching providers. Try a different search or category.'}
            </p>}
          </>}
        </div>
      </main>
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
