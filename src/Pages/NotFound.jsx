import { Link } from 'react-router-dom'
import { ArrowLeft, Compass } from 'lucide-react'
import './NotFound.css'

function NotFound() {
  return (
    <section className="not-found">
      <div className="container container--narrow">
        <div className="not-found__card card">
          <span className="not-found__code">404</span>
          <h1>Page not found</h1>
          <p>
            The link you followed may be broken or the page may have moved. Head
            back home or browse available businesses to book a token.
          </p>
          <div className="not-found__actions">
            <Link to="/" className="btn btn--primary">
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Back to Home</span>
            </Link>
            <Link to="/explore" className="btn btn--secondary">
              <Compass size={16} aria-hidden="true" />
              <span>Explore Businesses</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default NotFound
