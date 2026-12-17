import { useNavigate } from 'react-router-dom'
import { ArrowRight, PlayCircle, Zap } from 'lucide-react'
import heroBg from '../assets/hero-bg.jpg'

function Home() {
    const navigate = useNavigate()

    return (
        <div style={{
            position: 'relative',
            minHeight: '100vh',
            width: '100%',
            backgroundImage: `url(${heroBg})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'Inter, sans-serif',
            overflow: 'hidden'
        }}>
            {/* Dark overlay: rgba(0,0,0,0.45) */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.45)',
                zIndex: 1
            }} />

            {/* Centered Content */}
            <div style={{
                position: 'relative',
                zIndex: 2,
                maxWidth: '840px',
                padding: '120px 24px 60px',
                textAlign: 'center',
                color: '#ffffff',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center'
            }}>
                {/* Tagline Badge */}
                <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    backgroundColor: 'rgba(255, 255, 255, 0.14)',
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.28)',
                    color: '#ffffff',
                    fontSize: '13px',
                    fontWeight: '700',
                    padding: '8px 20px',
                    borderRadius: '999px',
                    marginBottom: '28px',
                    letterSpacing: '0.02em',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.25)'
                }}>
                    <Zap size={15} color="#38BDF8" fill="#38BDF8" />
                    India's first complete journey planner
                </div>

                {/* Hero Title */}
                <h1 style={{
                    fontSize: 'clamp(44px, 6.5vw, 68px)',
                    fontWeight: '900',
                    color: '#ffffff',
                    lineHeight: '1.1',
                    marginBottom: '24px',
                    letterSpacing: '-1.5px',
                    textShadow: '0 4px 24px rgba(0, 0, 0, 0.55)'
                }}>
                    Plan Your Complete<br />
                    Journey, Your Way
                </h1>

                {/* Subtitle */}
                <p style={{
                    fontSize: 'clamp(17px, 2.5vw, 21px)',
                    color: 'rgba(255, 255, 255, 0.94)',
                    maxWidth: '620px',
                    margin: '0 auto 42px',
                    lineHeight: '1.6',
                    fontWeight: '400',
                    textShadow: '0 2px 16px rgba(0, 0, 0, 0.5)'
                }}>
                    From your doorstep to your destination — cab, train, bus, metro —
                    every leg planned, compared and booked in one place.
                </p>

                {/* Action Buttons */}
                <div style={{
                    display: 'flex',
                    gap: '18px',
                    justifyContent: 'center',
                    flexWrap: 'wrap'
                }}>
                    <button
                        onClick={() => navigate('/search')}
                        style={{
                            backgroundColor: '#1A56DB',
                            color: '#ffffff',
                            padding: '16px 36px',
                            borderRadius: '12px',
                            fontWeight: '700',
                            fontSize: '16px',
                            border: 'none',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '10px',
                            boxShadow: '0 6px 22px rgba(26, 86, 219, 0.5)',
                            transition: 'all 0.2s ease'
                        }}
                        onMouseEnter={e => {
                            e.currentTarget.style.backgroundColor = '#1442B0'
                            e.currentTarget.style.transform = 'translateY(-2px)'
                            e.currentTarget.style.boxShadow = '0 8px 26px rgba(26, 86, 219, 0.65)'
                        }}
                        onMouseLeave={e => {
                            e.currentTarget.style.backgroundColor = '#1A56DB'
                            e.currentTarget.style.transform = 'translateY(0)'
                            e.currentTarget.style.boxShadow = '0 6px 22px rgba(26, 86, 219, 0.5)'
                        }}
                    >
                        Plan a Journey <ArrowRight size={18} />
                    </button>

                    <button
                        onClick={() => navigate('/how-it-works')}
                        style={{
                            backgroundColor: 'rgba(255, 255, 255, 0.1)',
                            backdropFilter: 'blur(8px)',
                            WebkitBackdropFilter: 'blur(8px)',
                            color: '#ffffff',
                            padding: '16px 36px',
                            borderRadius: '12px',
                            fontWeight: '700',
                            fontSize: '16px',
                            border: '1.5px solid rgba(255, 255, 255, 0.7)',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '10px',
                            transition: 'all 0.2s ease'
                        }}
                        onMouseEnter={e => {
                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.22)'
                            e.currentTarget.style.borderColor = '#ffffff'
                            e.currentTarget.style.transform = 'translateY(-2px)'
                        }}
                        onMouseLeave={e => {
                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.7)'
                            e.currentTarget.style.transform = 'translateY(0)'
                        }}
                    >
                        <PlayCircle size={18} color="#ffffff" />
                        How It Works
                    </button>
                </div>
            </div>
        </div>
    )
}

export default Home