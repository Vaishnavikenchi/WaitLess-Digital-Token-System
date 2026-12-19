import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import CustomerLayout from '../Layouts/CustomerLayout'
import AdminLayout from '../Layouts/AdminLayout'
import Home from '../Pages/Home'
import ExploreBusinesses from '../Pages/ExploreBusinesses'
import BusinessDetails from '../Pages/BusinessDetails'
import BookingPage from '../Pages/BookingPage'
import TrackToken from '../Pages/TrackToken'
import MyBookings from '../Pages/MyBookings'
import Login from '../Pages/Login'
import Register from '../Pages/Register'
import NotFound from '../Pages/NotFound'
import DashboardOverview from '../Pages/business/DashboardOverview'
import QueueManagement from '../Pages/business/QueueManagement'
import WalkInToken from '../Pages/business/WalkInToken'
import ManageServices from '../Pages/business/ManageServices'
import DailyStatistics from '../Pages/business/DailyStatistics'
import BusinessProfile from '../Pages/business/BusinessProfile'

function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
  }, [pathname, hash])

  return null
}

/**
 * Central route configuration for WaitLess.
 *
 * Notice the two nested layout groups:
 * 1. CustomerLayout — public website (Navbar + Footer)
 * 2. AdminLayout    — business dashboard (Sidebar + Workspace)
 */
function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Customer-facing routes */}
        <Route element={<CustomerLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<ExploreBusinesses />} />
          <Route path="/businesses/:businessId" element={<BusinessDetails />} />
          <Route path="/book/:businessId" element={<BookingPage />} />
          <Route path="/track" element={<TrackToken />} />
          <Route path="/track/:tokenId" element={<TrackToken />} />
          <Route path="/my-bookings" element={<MyBookings />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Business dashboard routes */}
        <Route path="/business" element={<AdminLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<DashboardOverview />} />
          <Route path="queue" element={<QueueManagement />} />
          <Route path="walk-in" element={<WalkInToken />} />
          <Route path="services" element={<ManageServices />} />
          <Route path="statistics" element={<DailyStatistics />} />
          <Route path="profile" element={<BusinessProfile />} />
        </Route>
      </Routes>
    </>
  )
}

export default AppRoutes
