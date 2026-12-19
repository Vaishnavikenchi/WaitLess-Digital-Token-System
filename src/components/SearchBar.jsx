import { Search, X } from 'lucide-react'
import './SearchBar.css'

/**
 * Reusable search input.
 * - Pass `onChange` for instant filtering (e.g. Explore Businesses).
 * - Pass `onSubmit` and `buttonLabel` for form-style search (e.g. Homepage).
 */
function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = 'Search businesses by name, area or service...',
  label = 'Search businesses',
  buttonLabel = '',
  size = 'md',
}) {
  function handleFormSubmit(event) {
    event.preventDefault()
    if (onSubmit) {
      onSubmit(value)
    }
  }

  return (
    <form
      className={`search-bar search-bar--${size}`}
      onSubmit={handleFormSubmit}
      role="search"
    >
      <label htmlFor="waitless-search-input" className="sr-only">
        {label}
      </label>
      <div className="search-bar__field">
        <Search
          size={18}
          className="search-bar__icon"
          aria-hidden="true"
        />
        <input
          id="waitless-search-input"
          type="search"
          className="search-bar__input"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
        />
        {value && (
          <button
            type="button"
            className="search-bar__clear"
            aria-label="Clear search"
            onClick={() => onChange('')}
          >
            <X size={16} />
          </button>
        )}
      </div>

      {buttonLabel && (
        <button type="submit" className="btn btn--accent search-bar__btn">
          {buttonLabel}
        </button>
      )}
    </form>
  )
}

export default SearchBar
