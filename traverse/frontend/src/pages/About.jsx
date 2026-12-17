import { useNavigate } from 'react-router-dom'
import {
    Target, Calculator, Mountain, Mail,
    Heart, Sparkles, GraduationCap
} from 'lucide-react'

function About() {
    const navigate = useNavigate()

    const pillars = [
        {
            icon: Target,
            emoji: '🎯',
            title: 'Accuracy over approximation',
            desc: 'Every fare, every timing is from official sources — scraped directly from verified state transport timetables, not ballpark guesses.',
            color: '#1A56DB',
            bg: '#EFF6FF'
        },
        {
            icon: Calculator,
            emoji: '🧮',
            title: 'Math over intuition',
            desc: 'TOPSIS doesn’t guess, it calculates. Entropy weighting balances conflicting priorities like travel cost vs time without bias.',
            color: '#7C3AED',
            bg: '#F5F3FF'
        },
        {
            icon: Mountain,
            emoji: '🏔',
            title: 'Hills first',
            desc: 'We serve the underserved corridors the big platforms ignore, understanding transfers between mountain roads and plains.',
            color: '#059669',
            bg: '#ECFDF5'
        }
    ]

    return (
        <div style={{
            fontFamily: 'Inter, sans-serif',
            backgroundColor: '#FAFCFF',
            minHeight: '100vh',
            paddingBottom: '80px'
        }}>
            {/* HERO */}
            <section style={{
                background: 'linear-gradient(180deg, #EFF6FF 0%, #FAFCFF 100%)',
                borderBottom: '1px solid #E2E8F0',
                padding: '64px 24px 56px',
                textAlign: 'center'
            }}>
                <div style={{ maxWidth: '820px', margin: '0 auto' }}>
                    <div style={{
                        display: 'inline-flex', alignItems: 'center', gap: '8px',
                        padding: '6px 16px', borderRadius: '999px',
                        backgroundColor: '#DBEAFE', color: '#1A56DB',
                        fontSize: '12px', fontWeight: '800', textTransform: 'uppercase',
                        letterSpacing: '0.06em', marginBottom: '20px'
                    }}>
                        <GraduationCap size={16} /> Campus Built · Solan, HP
                    </div>
                    <h1 style={{
                        fontSize: 'clamp(36px, 5vw, 52px)', fontWeight: '900',
                        color: '#0F172A', letterSpacing: '-1.5px', lineHeight: 1.15,
                        marginBottom: '18px'
                    }}>
                        Built by people who were{' '}
                        <span style={{
                            background: 'linear-gradient(135deg, #1A56DB, #0EA5E9)',
                            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
                        }}>
                            never punctual
                        </span>
                    </h1>
                    <p style={{
                        fontSize: 'clamp(17px, 2.5vw, 20px)', fontWeight: '500',
                        color: '#475569', lineHeight: '1.5', maxWidth: '640px',
                        margin: '0 auto'
                    }}>
                        Turns out, missing buses is great motivation to build something.
                    </p>
                </div>
            </section>

            {/* THE STORY */}
            <section style={{
                maxWidth: '860px', margin: '0 auto',
                padding: '56px 24px 40px'
            }}>
                <div style={{
                    backgroundColor: '#fff', borderRadius: '24px',
                    border: '1.5px solid #E2E8F0', padding: '36px 40px',
                    boxShadow: '0 8px 32px rgba(15,23,42,0.05)',
                    position: 'relative'
                }}>
                    <div style={{
                        display: 'flex', alignItems: 'center', gap: '10px',
                        marginBottom: '20px'
                    }}>
                        <div style={{
                            width: '40px', height: '40px', borderRadius: '12px',
                            backgroundColor: '#EFF6FF', display: 'flex',
                            alignItems: 'center', justifyContent: 'center', color: '#1A56DB'
                        }}>
                            <Heart size={20} />
                        </div>
                        <div>
                            <span style={{
                                fontSize: '11px', fontWeight: '800', color: '#1A56DB',
                                textTransform: 'uppercase', letterSpacing: '0.08em'
                            }}>
                                The Origin
                            </span>
                            <h2 style={{
                                fontSize: '24px', fontWeight: '800', color: '#0F172A',
                                margin: 0
                            }}>
                                The Story
                            </h2>
                        </div>
                    </div>

                    <div style={{
                        fontSize: '16px', color: '#334155', lineHeight: '1.8',
                        display: 'flex', flexDirection: 'column', gap: '16px'
                    }}>
                        <p style={{ margin: 0 }}>
                            Getting between campus and home was always a mess. At colleges across Himachal Pradesh, everyone has the same routine: call home, ask seniors on WhatsApp, check two different bus apps, and hope the shared cab actually shows up on time.
                        </p>
                        <p style={{ margin: 0 }}>
                            Google Maps doesn't know local HP bus timetables. State portals are hard to navigate on mobile. We didn't build TRAVERSE because we saw an underserved market opportunity — we built it because we were genuinely tired of standing by the roadside at 6 AM guessing when the next bus to ISBT would pass by.
                        </p>
                        <p style={{
                            margin: 0, padding: '16px 20px',
                            backgroundColor: '#F8FAFC', borderRadius: '14px',
                            borderLeft: '4px solid #1A56DB', color: '#0F172A',
                            fontWeight: '500'
                        }}>
                            We’re students at JUIT Waknaghat. Our co-founder’s research in multi-criteria decision making gave us the math (TOPSIS), real timetable scraping gave us ground truth, and our own daily commute gave us the frustration to keep hacking on it until it worked.
                        </p>
                        <p style={{
                            margin: 0, padding: '14px 18px',
                            backgroundColor: '#EFF6FF', borderRadius: '12px',
                            border: '1px solid #BFDBFE',
                            fontSize: '15px', color: '#1A56DB', fontWeight: '600'
                        }}>
                            TRAVERSE is built for everyone. We’re starting with the corridors students use most — because that’s where the gap is biggest.
                        </p>
                    </div>
                </div>
            </section>

            {/* WHAT WE STAND FOR */}
            <section style={{
                maxWidth: '860px', margin: '0 auto',
                padding: '16px 24px 40px'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <span style={{
                        fontSize: '12px', fontWeight: '800', color: '#1A56DB',
                        textTransform: 'uppercase', letterSpacing: '0.08em'
                    }}>
                        Our Core Values
                    </span>
                    <h2 style={{
                        fontSize: '28px', fontWeight: '800', color: '#0F172A',
                        marginTop: '6px'
                    }}>
                        What We Stand For
                    </h2>
                </div>

                <div style={{
                    display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                    gap: '20px'
                }}>
                    {pillars.map(p => (
                        <div key={p.title} style={{
                            backgroundColor: '#fff', borderRadius: '20px',
                            border: '1.5px solid #E2E8F0', padding: '28px 24px',
                            boxShadow: '0 4px 16px rgba(15,23,42,0.04)',
                            display: 'flex', flexDirection: 'column', gap: '12px'
                        }}>
                            <div style={{
                                width: '48px', height: '48px', borderRadius: '14px',
                                backgroundColor: p.bg, display: 'flex', alignItems: 'center',
                                justifyContent: 'center', fontSize: '22px'
                            }}>
                                {p.emoji}
                            </div>
                            <h3 style={{
                                fontSize: '18px', fontWeight: '800', color: '#0F172A',
                                margin: 0
                            }}>
                                {p.title}
                            </h3>
                            <p style={{
                                fontSize: '14px', color: '#64748B', lineHeight: '1.6',
                                margin: 0
                            }}>
                                {p.desc}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* CONTACT / CONNECT */}
            <section style={{
                maxWidth: '860px', margin: '0 auto',
                padding: '0 24px'
            }}>
                <div style={{
                    backgroundColor: '#fff', borderRadius: '24px',
                    border: '1.5px solid #E2E8F0', padding: '36px 32px',
                    boxShadow: '0 4px 20px rgba(15,23,42,0.04)',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    flexWrap: 'wrap', gap: '20px'
                }}>
                    <div style={{ maxWidth: '520px' }}>
                        <div style={{
                            display: 'inline-flex', alignItems: 'center', gap: '6px',
                            color: '#1A56DB', fontSize: '11px', fontWeight: '800',
                            textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '8px'
                        }}>
                            <Sparkles size={14} /> Open Feedback
                        </div>
                        <h3 style={{ fontSize: '22px', fontWeight: '800', color: '#0F172A', margin: '0 0 6px' }}>
                            Contact & Connect
                        </h3>
                        <p style={{ fontSize: '15px', color: '#64748B', margin: 0 }}>
                            We’re students building in public. Reach us directly for questions, timetable additions, or partnerships.
                        </p>
                    </div>

                    <a
                        href="mailto:251030034@juitsolan.in"
                        style={{
                            backgroundColor: '#1A56DB', color: '#fff',
                            fontWeight: '700', fontSize: '14px',
                            padding: '12px 24px', borderRadius: '12px',
                            textDecoration: 'none', display: 'inline-flex',
                            alignItems: 'center', gap: '8px',
                            boxShadow: '0 4px 14px rgba(26,86,219,0.3)',
                            transition: 'all 0.15s ease'
                        }}
                    >
                        <Mail size={16} /> 251030034@juitsolan.in
                    </a>
                </div>
            </section>
        </div>
    )
}

export default About
