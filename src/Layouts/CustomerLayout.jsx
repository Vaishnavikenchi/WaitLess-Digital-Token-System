import { Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import './CustomerLayout.css'

/**
 * Shared frame for all customer-facing pages.
 * <Outlet /> renders whichever child route matches the current URL.
 */
function CustomerLayout() {
  return (
    <div className="customer-layout">
      <Navbar />
      <main className="customer-layout__main">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export default CustomerLayout
