import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Bell,
  Building2,
  CheckCircle2,
  Clock,
  Layers,
  MapPin,
  Search,
  ShieldCheck,
  Smartphone,
  Ticket,
  Users,
} from 'lucide-react'
import { BUSINESS_CATEGORIES } from '../data/businesses'
import { useQueue } from '../data/queueStore'
import BusinessCard from '../components/BusinessCard'
import SearchBar from '../components/SearchBar'
import StatusBadge from '../components/StatusBadge'
import './Home.css'

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    icon: Search,
    title: 'Find a Business',
    description:
      'Search nearby clinics, diagnostic centres, salons, hospitals or service centres by name or category.',
  },
  {
    step: '02',
    icon: Ticket,
    title: 'Choose a Service & Book',
    description:
      'Pick the exact service you need, enter basic details and receive a digital token number in seconds.',
  },
  {
    step: '03',
    icon: Clock,
    title: 'Track Your Queue Position',
    description:
      'Check how many people are ahead of you and your estimated waiting time before leaving home.',
  },
  {
    step: '04',
    icon: CheckCircle2,
    title: 'Arrive Right on Time',
    description:
      'Walk in close to your turn instead of spending an hour standing in a crowded waiting room.',
  },
]

const BENEFITS = [
  {
    icon: Clock,
    title: 'Save Valuable Time',
    description:
      'Wait comfortably at home, in your car or at work while keeping an eye on your place in line.',
  },
  {
    icon: Layers,
    title: 'One Fair Shared Queue',
    description:
      'Online bookings and walk-in desk tokens join the exact same queue in strict order for every service.',
  },
  {
    icon: Smartphone,
    title: 'Simple for Everyone',
    description:
      'Clear token numbers, readable wait estimates and minimal steps—easy even for first-time users.',
  },
  {
    icon: MapPin,
    title: 'Multi-Industry Ready',
    description:
      'Built for clinics, hospitals, diagnostic labs, salons and device service centres under one roof.',
  },
  {
    icon: Bell,
    title: 'Turn Alerts Ready',
    description:
      'UI flow designed for timely reminders when your turn approaches once Firebase notifications are connected.',
  },
  {
    icon: ShieldCheck,
    title: 'Clear Booking Records',
    description:
      'Review active and past tokens in My Bookings so your visit details are always in one place.',
  },
]

/**
 * Customer-facing landing page for WaitLess.
 * Immediately explains the value proposition and connects visitors to Explore,
 * Booking, and Track Token flows.
 */
function Home() {
  const [searchQuery, setSearchQuery] = useState('')
  const { businesses, getTokenByIdOrNumber, getQueueMetricsForToken, getBusinessById, getServiceById } =
    useQueue()
  const navigate = useNavigate()
  const location = useLocation()

  const popularBusinesses = businesses.filter((b) => b.isPopular).slice(0, 4)
  const previewToken = getTokenByIdOrNumber('GC-105')
  const previewMetrics = getQueueMetricsForToken(previewToken)
  const previewBusiness = previewToken
    ? getBusinessById(previewToken.businessId)
    : null
  const previewService = previewToken
    ? getServiceById(previewToken.serviceId)
    : null

  // Smooth-scroll when arriving at "/#how-it-works" from another page.
  useEffect(() => {
    if (location.hash === '#how-it-works') {
      const target = document.getElementById('how-it-works')
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' })
      }
    }
  }, [location.hash])

  function handleSearchSubmit(query) {
    const trimmed = query.trim()
    navigate(trimmed ? `/explore?q=${encodeURIComponent(trimmed)}` : '/explore')
  }

  return (
    <div className="home">
      {/* 1. Hero Section */}
      <section className="hero">
        <div className="container hero__grid">
          <div className="hero__content">
            <span className="hero__badge">
              <Ticket size={14} aria-hidden="true" />
              <span>Digital Token &amp; Queue Management</span>
            </span>

            <h1 className="hero__title">
              Skip the waiting line.{' '}
              <span>Keep your place digitally.</span>
            </h1>

            <p className="hero__subtitle">
              WaitLess helps you book digital tokens for clinics, salons,
              diagnostic centres, hospitals and service centres—so you arrive
              when it is actually your turn.
            </p>

            <div className="hero__actions">
              <Link to="/explore" className="btn btn--accent btn--lg">
                <span>Book Your Token</span>
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link to="/explore" className="btn btn--secondary btn--lg">
                Explore Businesses
              </Link>
            </div>

            <div className="hero__trust">
              <div className="hero__trust-item">
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>Online &amp; walk-in in one queue</span>
              </div>
              <div className="hero__trust-item">
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>Clear estimated wait times</span>
              </div>
              <div className="hero__trust-item">
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>No app install required</span>
              </div>
            </div>
          </div>

          {/* Right-side sample token preview card */}
          <div className="hero__visual" aria-label="Sample digital token preview">
            <div className="preview-card card">
              <div className="preview-card__top">
                <div>
                  <span className="preview-card__eyebrow">
                    Sample Queue Preview
                  </span>
                  <h2 className="preview-card__biz">
                    {previewBusiness?.name || 'Arogya Care Clinic'}
                  </h2>
                  <p className="preview-card__svc">
                    {previewService?.name || 'General Consultation'}
                  </p>
                </div>
                <StatusBadge status={previewToken?.status || 'waiting'} />
              </div>

              <div className="preview-card__ticket">
                <div>
                  <span className="preview-card__label">Your Token</span>
                  <div className="preview-card__token">
                    {previewToken?.tokenNumber || 'GC-105'}
                  </div>
                </div>
                <div className="preview-card__serving">
                  <span className="preview-card__label">Now Serving</span>
                  <div className="preview-card__now">
                    {previewMetrics.currentlyServing?.tokenNumber || 'GC-103'}
                  </div>
                </div>
              </div>

              <div className="preview-card__metrics">
                <div className="preview-card__stat">
                  <Users size={16} aria-hidden="true" />
                  <div>
                    <strong>{previewMetrics.positionAhead} ahead</strong>
                    <span>In shared queue</span>
                  </div>
                </div>
                <div className="preview-card__stat">
                  <Clock size={16} aria-hidden="true" />
                  <div>
                    <strong>~{previewMetrics.estimatedWaitMinutes} min</strong>
                    <span>Estimated wait</span>
                  </div>
                </div>
              </div>

              <div className="preview-card__progress">
                <div className="preview-card__progress-labels">
                  <span>Queue progress</span>
                  <span>Almost your turn</span>
                </div>
                <div className="preview-card__bar" aria-hidden="true">
                  <div className="preview-card__bar-fill" />
                </div>
              </div>

              <div className="preview-card__footer">
                <span className="preview-card__note">
                  Demo data only · Firebase sync planned
                </span>
                <Link
                  to={`/track/${previewToken?.tokenNumber || 'GC-105'}`}
                  className="preview-card__link"
                >
                  Open Tracker <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Search Section */}
      <section className="home-search">
        <div className="container">
          <div className="home-search__box card">
            <div className="home-search__text">
              <h2>Find a service near you</h2>
              <p>Search by business name, area or service type.</p>
            </div>
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              onSubmit={handleSearchSubmit}
              placeholder="Try Arogya Care, Dental, Diagnostics or Baner..."
              buttonLabel="Search"
              size="lg"
            />
            <div className="home-search__categories" aria-label="Quick categories">
              {BUSINESS_CATEGORIES.filter((cat) => cat !== 'All').map(
                (category) => (
                  <Link
                    key={category}
                    to={`/explore?category=${encodeURIComponent(category)}`}
                    className="category-chip"
                  >
                    {category}
                  </Link>
                )
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Popular Businesses */}
      <section className="section">
        <div className="container">
          <div className="home-section-head">
            <div className="section-header">
              <span className="eyebrow">Popular Businesses</span>
              <h2>Ready for digital token booking</h2>
              <p className="section-subtitle">
                Explore sample clinics, labs, salons and hospitals already using
                structured token queues.
              </p>
            </div>
            <Link to="/explore" className="btn btn--secondary">
              <span>View All Businesses</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="business-grid">
            {popularBusinesses.map((business) => (
              <BusinessCard key={business.id} business={business} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. How It Works */}
      <section id="how-it-works" className="section section--surface">
        <div className="container">
          <div className="section-header section-header--center">
            <span className="eyebrow">How It Works</span>
            <h2>Four simple steps from booking to your turn</h2>
            <p className="section-subtitle">
              Designed so anyone can reserve a token quickly without confusion
              or waiting at a reception desk.
            </p>
          </div>

          <div className="steps-grid">
            {HOW_IT_WORKS_STEPS.map((item) => {
              const Icon = item.icon
              return (
                <article key={item.step} className="step-card">
                  <div className="step-card__top">
                    <span className="step-card__icon" aria-hidden="true">
                      <Icon size={20} strokeWidth={2} />
                    </span>
                    <span className="step-card__num">{item.step}</span>
                  </div>
                  <h3 className="step-card__title">{item.title}</h3>
                  <p className="step-card__desc">{item.description}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* 5. Benefits */}
      <section className="section">
        <div className="container">
          <div className="section-header section-header--center">
            <span className="eyebrow">Why WaitLess</span>
            <h2>Built for calmer visits and smoother counters</h2>
            <p className="section-subtitle">
              A clear queue experience that benefits both waiting customers and
              front-desk teams.
            </p>
          </div>

          <div className="benefits-grid">
            {BENEFITS.map((benefit) => {
              const Icon = benefit.icon
              return (
                <article key={benefit.title} className="benefit-card card">
                  <span className="benefit-card__icon" aria-hidden="true">
                    <Icon size={20} strokeWidth={2} />
                  </span>
                  <h3 className="benefit-card__title">{benefit.title}</h3>
                  <p className="benefit-card__desc">{benefit.description}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* 6. Call To Action */}
      <section className="section">
        <div className="container">
          <div className="cta-banner">
            <div className="cta-banner__content">
              <span className="cta-banner__eyebrow">Ready to skip the queue?</span>
              <h2>Book your next visit in less than a minute</h2>
              <p>
                Try the full frontend booking flow with sample businesses, or
                explore the separate Business Dashboard to see how online and
                walk-in tokens share one queue.
              </p>
            </div>
            <div className="cta-banner__actions">
              <Link to="/explore" className="btn btn--accent btn--lg">
                <span>Book Your Token</span>
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link
                to="/business/dashboard"
                className="btn cta-banner__secondary btn--lg"
              >
                <Building2 size={17} aria-hidden="true" />
                <span>Business Dashboard</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home
