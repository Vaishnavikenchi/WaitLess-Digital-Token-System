import './PlaceholderPage.css'

// Temporary component: every page uses it until its real design is built.
// It will disappear page by page as we complete the phases.
function PlaceholderPage({ title, phase, description }) {
  return (
    <div className="container placeholder">
      <h1>{title}</h1>
      <p className="placeholder__text">{description}</p>
      <span className="placeholder__badge">Built in Phase {phase}</span>
    </div>
  )
}

export default PlaceholderPage
