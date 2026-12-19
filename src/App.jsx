import { db, auth } from './firebase/firebase'
import { BrowserRouter } from 'react-router-dom'
import { QueueProvider } from './data/QueueContext'
import AppRoutes from './Routes/AppRoutes'

/**
 * Root application component.
 *
 * - BrowserRouter enables client-side navigation using the browser URL.
 * - QueueProvider shares mock businesses, services and tokens across every page.
 */
function App() {

  console.log("Firebase Database:", db);
  console.log("Firebase Authentication:", auth);
  
  return (
    <BrowserRouter>
      <QueueProvider>
        <AppRoutes />
      </QueueProvider>
    </BrowserRouter>
  )
  
}

export default App
