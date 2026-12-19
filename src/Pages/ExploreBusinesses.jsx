import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SearchX, SlidersHorizontal } from 'lucide-react'
import { BUSINESS_CATEGORIES } from '../data/businesses'
import { useQueue } from '../data/queueStore'
import BusinessCard from '../components/BusinessCard'
import EmptyState from '../components/EmptyState'
import SearchBar from '../components/SearchBar'
import './ExploreBusinesses.css'

/**
 * Search and filter directory of businesses offering digital token queues.
 * Filter state lives in the URL query string (?q=...&category=...&open=true)
 * so links are shareable and survive page refreshes.
 */
function ExploreBusinesses() {
  const { businesses, services } = useQueue()
  const [searchParams, setSearchParams] = useSearchParams()

  const searchQuery = searchParams.get('q') || ''
  const selectedCategory = searchParams.get('category') || 'All'
  const openOnly = searchParams.get('open') === 'true'

  function updateParam(key, value, defaultValue = '') {
    const next = new URLSearchParams(searchParams)
    if (!value || value === defaultValue) {
      next.delete(key)
    } else {
      next.set(key, value)
    }
    setSearchParams(next, { replace: true })
  }

  function clearFilters() {
    setSearchParams({}, { replace: true })
  }

  const filteredBusinesses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    return businesses.filter((business) => {
      if (selectedCategory !== 'All' && business.category !== selectedCategory) {
        return false
      }
      if (openOnly && !business.acceptingTokens) {
        return false
      }
      if (!query) {
        return true
      }

      const businessServices = services
        .filter((s) => s.businessId === business.id)
        .map((s) => s.name.toLowerCase())

      const matchesBusiness =
        business.name.toLowerCase().includes(query) ||
        business.category.toLowerCase().includes(query) ||
        business.area.toLowerCase().includes(query) ||
        business.city.toLowerCase().includes(query) ||
        business.shortDescription.toLowerCase().includes(query)

      const matchesService = businessServices.some((name) =>
        name.includes(query)
      )

      return matchesBusiness || matchesService
    })
  }, [businesses, services, searchQuery, selectedCategory, openOnly])

  const hasActiveFilters =
    Boolean(searchQuery.trim()) || selectedCategory !== 'All' || openOnly

  return (
    <div className="explore-page">
      <section className="page-header">
        <div className="container">
          <span className="eyebrow">Explore Businesses</span>
          <h1>Find a queue &amp; book your token</h1>
          <p className="page-header__subtitle">
            Browse clinics, diagnostic centres, salons, hospitals and service
            centres. Check availability and current waiting counts before you
            visit.
          </p>
        </div>
      </section>

      <section className="section explore-page__body">
        <div className="container">
          {/* Search & filter controls */}
          <div className="filter-panel card">
            <div className="filter-panel__top">
              <SearchBar
                value={searchQuery}
                onChange={(val) => updateParam('q', val)}
                placeholder="Search by business name, area or service (e.g. Blood, Dental, Baner)..."
                label="Search businesses and services"
              />
              <label className="filter-toggle">
                <input
                  type="checkbox"
                  checked={openOnly}
                  onChange={(event) =>
                    updateParam('open', event.target.checked ? 'true' : '')
                  }
                />
                <span>Tokens open only</span>
              </label>
            </div>

            <div className="filter-panel__bottom">
              <div
                className="filter-chips"
                role="group"
                aria-label="Filter by business category"
              >
                <span className="filter-chips__label">
                  <SlidersHorizontal size={14} aria-hidden="true" />
                  <span>Category:</span>
                </span>
                {BUSINESS_CATEGORIES.map((category) => {
                  const isActive = selectedCategory === category
                  return (
                    <button
                      key={category}
                      type="button"
                      className={`filter-chip ${isActive ? 'filter-chip--active' : ''}`}
                      aria-pressed={isActive}
                      onClick={() => updateParam('category', category, 'All')}
                    >
                      {category}
                    </button>
                  )
                })}
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={clearFilters}
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>

          <div className="explore-results-bar">
            <p className="explore-results-bar__count">
              Showing <strong>{filteredBusinesses.length}</strong> of{' '}
              {businesses.length} businesses
              {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
              {searchQuery.trim() ? ` matching "${searchQuery.trim()}"` : ''}
            </p>
            <span className="demo-notice">
              Sample businesses &amp; queue counts (demo data)
            </span>
          </div>

          {filteredBusinesses.length > 0 ? (
            <div className="explore-grid">
              {filteredBusinesses.map((business) => (
                <BusinessCard key={business.id} business={business} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={SearchX}
              title="No matching businesses found"
              description="Try a different search keyword, switch back to All categories, or turn off the Tokens open only filter."
              action={
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={clearFilters}
                >
                  Reset All Filters
                </button>
              }
            />
          )}
        </div>
      </section>
    </div>
  )
}

export default ExploreBusinesses
