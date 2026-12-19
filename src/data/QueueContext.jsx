import { useCallback, useEffect, useMemo, useState } from 'react'
import { initialBusinesses } from './businesses'
import { initialServices } from './services'
import { initialBookings } from './sampleBookings'
import { QueueContext } from './queueStore'

const STORAGE_KEY = 'waitless_demo_state_v1'
// Default business shown in the demo Business Dashboard.
// When Firebase Auth is added, this will come from the signed-in owner's profile.
const DEFAULT_BUSINESS_ID = 'biz-1'

function loadInitialState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (
        Array.isArray(parsed.businesses) &&
        Array.isArray(parsed.services) &&
        Array.isArray(parsed.bookings)
      ) {
        return parsed
      }
    }
  } catch {
    // Ignore invalid localStorage payloads and fall back to mock data.
  }

  return {
    businesses: initialBusinesses,
    services: initialServices,
    bookings: initialBookings,
  }
}

function isSameCalendarDay(isoDate, referenceDate = new Date()) {
  const date = new Date(isoDate)
  return (
    date.getFullYear() === referenceDate.getFullYear() &&
    date.getMonth() === referenceDate.getMonth() &&
    date.getDate() === referenceDate.getDate()
  )
}

/**
 * Generates the next readable token number for a service (e.g. GC-107).
 * In Firebase, use a Firestore transaction or Cloud Function counter to keep
 * numbers strictly unique under concurrent bookings.
 */
function generateTokenNumber(service, existingBookings) {
  const prefix = (service?.tokenPrefix || 'TK').toUpperCase()
  const serviceTokens = existingBookings.filter(
    (b) => b.serviceId === service?.id
  )
  const highestNumber = serviceTokens.reduce((max, item) => {
    const parts = String(item.tokenNumber).split('-')
    const num = Number.parseInt(parts[1], 10)
    return Number.isFinite(num) && num > max ? num : max
  }, 100)

  return `${prefix}-${highestNumber + 1}`
}

export function QueueProvider({ children }) {
  const [state, setState] = useState(loadInitialState)
  const [activeBusinessId, setActiveBusinessId] = useState(DEFAULT_BUSINESS_ID)

  // Save demo changes in localStorage so refreshing keeps your booked tokens.
  // Firebase replacement: Firestore handles persistence automatically.
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore storage quota errors in restricted browsing modes.
    }
  }, [state])

  // ---------- Actions (swap these for Firestore calls later) ----------

  const createToken = useCallback(
    ({
      businessId,
      serviceId,
      customerName,
      phone,
      email = '',
      notes = '',
      bookingType = 'online',
    }) => {
      const service = state.services.find((s) => s.id === serviceId)
      const tokenNumber = generateTokenNumber(service, state.bookings)
      const newToken = {
        id: `tok-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        tokenNumber,
        businessId,
        serviceId,
        customerName: customerName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        notes: notes.trim(),
        bookingType,
        status: 'waiting',
        createdAt: new Date().toISOString(),
        isUserBooking: bookingType === 'online',
      }

      setState((prev) => ({
        ...prev,
        bookings: [...prev.bookings, newToken],
      }))

      // Firebase replacement: await addDoc(collection(db, 'tokens'), newToken)
      return newToken
    },
    [state.bookings, state.services]
  )

  const updateTokenStatus = useCallback((tokenId, nextStatus) => {
    // Firebase replacement: await updateDoc(doc(db, 'tokens', tokenId), { status: nextStatus })
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((booking) =>
        booking.id === tokenId ? { ...booking, status: nextStatus } : booking
      ),
    }))
  }, [])

  const callNextToken = useCallback(
    (businessId, serviceId = null) => {
      const candidates = state.bookings
        .filter(
          (b) =>
            b.businessId === businessId &&
            (serviceId ? b.serviceId === serviceId : true) &&
            b.status === 'waiting'
        )
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))

      if (candidates.length === 0) return null
      const calledToken = candidates[0]

      setState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) => {
          // If someone is already serving for that same service, mark them completed first.
          if (
            b.businessId === businessId &&
            b.serviceId === calledToken.serviceId &&
            b.status === 'serving'
          ) {
            return { ...b, status: 'completed' }
          }
          if (b.id === calledToken.id) {
            return { ...b, status: 'serving' }
          }
          return b
        }),
      }))

      // Firebase replacement: run a Firestore batch/transaction updating both tokens.
      return calledToken
    },
    [state.bookings]
  )

  const addService = useCallback((serviceData) => {
    const newService = {
      id: `svc-${Date.now()}`,
      isActive: true,
      maxDailyTokens: 30,
      ...serviceData,
      name: serviceData.name.trim(),
      description: serviceData.description.trim(),
      tokenPrefix: serviceData.tokenPrefix.trim().toUpperCase(),
      durationMinutes: Number(serviceData.durationMinutes) || 15,
      price: Number(serviceData.price) || 0,
    }
    // Firebase replacement: await addDoc(collection(db, 'services'), newService)
    setState((prev) => ({
      ...prev,
      services: [...prev.services, newService],
    }))
    return newService
  }, [])

  const updateService = useCallback((serviceId, updates) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.map((svc) =>
        svc.id === serviceId
          ? {
              ...svc,
              ...updates,
              durationMinutes:
                updates.durationMinutes !== undefined
                  ? Number(updates.durationMinutes)
                  : svc.durationMinutes,
              price:
                updates.price !== undefined ? Number(updates.price) : svc.price,
              tokenPrefix:
                updates.tokenPrefix !== undefined
                  ? updates.tokenPrefix.trim().toUpperCase()
                  : svc.tokenPrefix,
            }
          : svc
      ),
    }))
  }, [])

  const toggleServiceActive = useCallback((serviceId) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.map((svc) =>
        svc.id === serviceId ? { ...svc, isActive: !svc.isActive } : svc
      ),
    }))
  }, [])

  const updateBusiness = useCallback((businessId, updates) => {
    setState((prev) => ({
      ...prev,
      businesses: prev.businesses.map((biz) =>
        biz.id === businessId ? { ...biz, ...updates } : biz
      ),
    }))
  }, [])

  const resetDemoData = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY)
    setState({
      businesses: initialBusinesses,
      services: initialServices,
      bookings: initialBookings,
    })
  }, [])

  // ---------- Read helpers (selectors) ----------

  const getBusinessById = useCallback(
    (businessId) => state.businesses.find((b) => b.id === businessId) || null,
    [state.businesses]
  )

  const getServicesByBusiness = useCallback(
    (businessId) => state.services.filter((s) => s.businessId === businessId),
    [state.services]
  )

  const getServiceById = useCallback(
    (serviceId) => state.services.find((s) => s.id === serviceId) || null,
    [state.services]
  )

  const getTokenByIdOrNumber = useCallback(
    (identifier) => {
      if (!identifier) return null
      const normalized = identifier.trim().toLowerCase()
      return (
        state.bookings.find(
          (b) =>
            b.id.toLowerCase() === normalized ||
            b.tokenNumber.toLowerCase() === normalized
        ) || null
      )
    },
    [state.bookings]
  )

  // Returns BOTH online and walk-in tokens together in queue order (FIFO).
  const getQueueForService = useCallback(
    (businessId, serviceId) =>
      state.bookings
        .filter(
          (b) =>
            b.businessId === businessId &&
            b.serviceId === serviceId &&
            isSameCalendarDay(b.createdAt)
        )
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)),
    [state.bookings]
  )

  const getTokensForBusiness = useCallback(
    (businessId, { todayOnly = false } = {}) =>
      state.bookings
        .filter(
          (b) =>
            b.businessId === businessId &&
            (todayOnly ? isSameCalendarDay(b.createdAt) : true)
        )
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)),
    [state.bookings]
  )

  const getQueueMetricsForToken = useCallback(
    (token) => {
      if (!token) {
        return {
          positionAhead: 0,
          estimatedWaitMinutes: 0,
          currentlyServing: null,
          totalActiveInQueue: 0,
          completedBefore: 0,
        }
      }

      const service = state.services.find((s) => s.id === token.serviceId)
      const duration = service?.durationMinutes || 15
      const serviceQueue = state.bookings
        .filter(
          (b) =>
            b.businessId === token.businessId &&
            b.serviceId === token.serviceId &&
            isSameCalendarDay(b.createdAt)
        )
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))

      const currentlyServing =
        serviceQueue.find((b) => b.status === 'serving') || null
      const waitingAhead = serviceQueue.filter(
        (b) =>
          b.status === 'waiting' &&
          new Date(b.createdAt) < new Date(token.createdAt)
      ).length
      const hasSomeoneServingAhead =
        token.status === 'waiting' &&
        currentlyServing &&
        currentlyServing.id !== token.id
          ? 1
          : 0

      const positionAhead =
        token.status === 'waiting' ? waitingAhead + hasSomeoneServingAhead : 0
      const estimatedWaitMinutes =
        token.status === 'waiting' ? positionAhead * duration : 0

      return {
        positionAhead,
        estimatedWaitMinutes,
        currentlyServing,
        totalActiveInQueue: serviceQueue.filter(
          (b) => b.status === 'waiting' || b.status === 'serving'
        ).length,
        completedBefore: serviceQueue.filter((b) => b.status === 'completed')
          .length,
      }
    },
    [state.bookings, state.services]
  )

  const getBusinessStats = useCallback(
    (businessId) => {
      const todayTokens = state.bookings.filter(
        (b) => b.businessId === businessId && isSameCalendarDay(b.createdAt)
      )
      return {
        totalToday: todayTokens.length,
        waiting: todayTokens.filter((b) => b.status === 'waiting').length,
        serving: todayTokens.filter((b) => b.status === 'serving').length,
        completed: todayTokens.filter((b) => b.status === 'completed').length,
        skipped: todayTokens.filter((b) => b.status === 'skipped').length,
        noShow: todayTokens.filter((b) => b.status === 'no-show').length,
        onlineCount: todayTokens.filter((b) => b.bookingType === 'online')
          .length,
        walkInCount: todayTokens.filter((b) => b.bookingType === 'walk-in')
          .length,
        currentlyServingToken:
          todayTokens.find((b) => b.status === 'serving') || null,
      }
    },
    [state.bookings]
  )

  const value = useMemo(
    () => ({
      businesses: state.businesses,
      services: state.services,
      bookings: state.bookings,
      activeBusinessId,
      setActiveBusinessId,
      createToken,
      updateTokenStatus,
      callNextToken,
      addService,
      updateService,
      toggleServiceActive,
      updateBusiness,
      resetDemoData,
      getBusinessById,
      getServicesByBusiness,
      getServiceById,
      getTokenByIdOrNumber,
      getQueueForService,
      getTokensForBusiness,
      getQueueMetricsForToken,
      getBusinessStats,
    }),
    [
      state,
      activeBusinessId,
      createToken,
      updateTokenStatus,
      callNextToken,
      addService,
      updateService,
      toggleServiceActive,
      updateBusiness,
      resetDemoData,
      getBusinessById,
      getServicesByBusiness,
      getServiceById,
      getTokenByIdOrNumber,
      getQueueForService,
      getTokensForBusiness,
      getQueueMetricsForToken,
      getBusinessStats,
    ]
  )

  return <QueueContext.Provider value={value}>{children}</QueueContext.Provider>
}
