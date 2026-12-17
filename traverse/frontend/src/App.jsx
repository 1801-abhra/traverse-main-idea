import { BrowserRouter, Routes, Route, useLocation, useSearchParams } from 'react-router-dom'
import { JourneyProvider, useJourney } from './context/JourneyContext'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import SearchResults from './pages/SearchResults'
import JourneyBuilder from './pages/JourneyBuilder'
import OrderSummary from './pages/OrderSummary'
import Payment from './pages/Payment'
import Confirmation from './pages/Confirmation'
import MyTrips from './pages/MyTrips'
import Profile from './pages/Profile'
import AlgorithmDemo from './pages/AlgorithmDemo'
import HowItWorks from './pages/HowItWorks'
import About from './pages/About'
import ForStudents from './pages/ForStudents'

function JourneyBuilderRoute() {
  const { departureTime, departureDate } = useJourney()
  const location = useLocation()
  const [searchParams] = useSearchParams()

  const queryTime = searchParams.get('time')
  const queryDate = searchParams.get('date')

  const effectiveTime = queryTime || departureTime || location.state?.departureTime || location.state?.time || '08:30'
  const effectiveDate = queryDate || departureDate || location.state?.departureDate || location.state?.date || '2026-10-24'

  return <JourneyBuilder departureTime={effectiveTime} departureDate={effectiveDate} />
}

function AlgoButton() {
  const location = useLocation()
  
  // Hide on algorithm page and home page
  if (location.pathname === '/algorithm' || location.pathname === '/') 
    return null

  return (
    <div
      onClick={() => window.location.href = '/algorithm'}
      style={{
        position: 'fixed',
        bottom: '28px',
        right: '28px',
        zIndex: 9999,
        backgroundColor: '#0F172A',
        color: '#fff',
        padding: '12px 20px',
        borderRadius: '999px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        cursor: 'pointer',
        boxShadow: '0 4px 24px rgba(0,0,0,0.25)',
        fontSize: '13px',
        fontWeight: '700',
        border: '1px solid #334155',
        transition: 'all 0.2s ease',
        userSelect: 'none',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.backgroundColor = '#1A56DB'
        e.currentTarget.style.transform = 'scale(1.05)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.backgroundColor = '#0F172A'
        e.currentTarget.style.transform = 'scale(1)'
      }}
    >
      <span style={{ fontSize: '16px' }}>🧮</span>
      <span>Algorithm Demo</span>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <JourneyProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/search" element={<SearchResults />} />
          <Route path="/algorithm" element={<AlgorithmDemo />} />
          <Route path="/journey-builder"
            element={<JourneyBuilderRoute />} />
          <Route path="/order-summary"
            element={<OrderSummary />} />
          <Route path="/payment" element={<Payment />} />
          <Route path="/confirmation"
            element={<Confirmation />} />
          <Route path="/my-trips" element={<MyTrips />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/about" element={<About />} />
          <Route path="/for-students" element={<ForStudents />} />
        </Routes>
        <AlgoButton />
      </JourneyProvider>
    </BrowserRouter>
  )
}

export default App