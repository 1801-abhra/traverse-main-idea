import { useNavigate } from 'react-router-dom'
import {
    GraduationCap, ArrowRight, Sparkles,
    CheckCircle2, XCircle
} from 'lucide-react'

function ForStudents() {
    const navigate = useNavigate()

    const features = [
        {
            emoji: '🎒',
            title: 'Semester travel sorted',
            desc: 'Plan your end-of-sem journey weeks in advance. See all options at once without calling 5 different bus depots or asking seniors.'
        },
        {
            emoji: '💸',
            title: 'Never overpay',
            desc: 'Economical mode finds the cheapest combination across all transport types — combining HRTC ordinary buses with local shuttles.'
        },
        {
            emoji: '⚡',
            title: 'Late for home?',
            desc: 'Fastest mode finds routes that get you there in minimum time, prioritizing express trains or direct cabs even if it costs a bit more.'
        },
        {
            emoji: '🔄',
            title: 'Build your own journey',
            desc: 'Swap any leg in Journey Builder. Don’t like the bus? Switch to cab. Hate the metro? Take an Uber. Total cost updates instantly.'
        }
    ]

    const corridors = [
        {
            id: 'juit_delhi',
            corridorKey: 'juit',
            from: 'JUIT Waknaghat',
            to: 'New Delhi',
            distance: '~310 km',
            tag: 'Most Popular',
            tagColor: '#1A56DB',
            tagBg: '#EFF6FF',
            modes: 'Bus · Train · Metro · Cab',
            timing: 'From 06:05 AM'
        },
        {
            id: 'juit_rampur',
            corridorKey: 'juit_rampur',
            from: 'JUIT Waknaghat',
            to: 'Rampur Bushahr',
            distance: '~160 km',
            tag: 'Upper HP',
            tagColor: '#D97706',
            tagBg: '#FFFBEB',
            modes: 'HRTC Ordinary · AC Bus · Cab',
            timing: 'From 04:30 AM'
        },
        {
            id: 'juit_jiit',
            corridorKey: 'juit_jiit',
            from: 'JUIT Waknaghat',
            to: 'JIIT Noida',
            distance: '~330 km',
            tag: 'Inter-Campus',
            tagColor: '#7C3AED',
            tagBg: '#F5F3FF',
            modes: 'HRTC + Delhi Metro / Cab',
            timing: 'Sector 62 Direct'
        },
        {
            id: 'shimla_delhi',
            corridorKey: 'shimla_isbt',
            from: 'Shimla',
            to: 'New Delhi',
            distance: '~348 km',
            tag: 'State Capital',
            tagColor: '#059669',
            tagBg: '#ECFDF5',
            modes: 'Volvo · Shatabdi · Express',
            timing: 'Frequent Services'
        }
    ]

    const handleSelectCorridor = (corridorKey) => {
        navigate(`/search?corridor=${corridorKey}`, {
            state: { corridor: corridorKey }
        })
    }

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
                        <GraduationCap size={16} /> Campus Travel Hub
                    </div>
                    <h1 style={{
                        fontSize: 'clamp(36px, 5vw, 54px)', fontWeight: '900',
                        color: '#0F172A', letterSpacing: '-1.5px', lineHeight: 1.15,
                        marginBottom: '18px'
                    }}>
                        Built for every traveller.{' '}
                        <span style={{
                            background: 'linear-gradient(135deg, #1A56DB, #0EA5E9)',
                            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
                        }}>
                            Starting with the routes that matter most.
                        </span>
                    </h1>
                    <p style={{
                        fontSize: 'clamp(17px, 2.5vw, 20px)', fontWeight: '500',
                        color: '#475569', lineHeight: '1.5', maxWidth: '640px',
                        margin: '0 auto'
                    }}>
                        Everything you need to plan your journey home — and back.
                    </p>
                </div>
            </section>

            {/* PLAN SMARTER, NOT HARDER */}
            <section style={{
                maxWidth: '920px', margin: '0 auto',
                padding: '56px 24px 20px'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '36px' }}>
                    <span style={{
                        fontSize: '12px', fontWeight: '800', color: '#1A56DB',
                        textTransform: 'uppercase', letterSpacing: '0.08em'
                    }}>
                        A Better Way to Travel
                    </span>
                    <h2 style={{
                        fontSize: '32px', fontWeight: '900', color: '#0F172A',
                        marginTop: '6px', letterSpacing: '-0.5px'
                    }}>
                        Plan smarter, not harder
                    </h2>
                    <p style={{
                        fontSize: '16px', color: '#475569', maxWidth: '640px',
                        margin: '12px auto 0', lineHeight: '1.6'
                    }}>
                        One search shows all transport combinations, ranked by what matters to you. No more asking seniors. No more 3 tabs open at once.
                    </p>
                </div>

                <div style={{
                    display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: '20px', marginBottom: '20px'
                }}>
                    <div style={{
                        backgroundColor: '#FEF2F2', border: '1.5px solid #FECACA',
                        borderRadius: '20px', padding: '28px 24px', display: 'flex',
                        flexDirection: 'column', gap: '12px'
                    }}>
                        <div style={{
                            display: 'inline-flex', alignItems: 'center', gap: '6px',
                            color: '#DC2626', fontWeight: '800', fontSize: '12px',
                            textTransform: 'uppercase', letterSpacing: '0.06em'
                        }}>
                            <XCircle size={16} /> The Old Way
                        </div>
                        <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#991B1B', margin: 0 }}>
                            Guesswork & 3 Open Tabs
                        </h3>
                        <ul style={{
                            margin: 0, paddingLeft: '18px', color: '#7F1D1D',
                            fontSize: '14px', lineHeight: '1.7', display: 'flex',
                            flexDirection: 'column', gap: '6px'
                        }}>
                            <li>Asking 4 seniors in hostel WhatsApp groups for bus timings</li>
                            <li>Juggling RedBus, IRCTC, and Google Maps simultaneously</li>
                            <li>Arriving at ISBT only to realize the connecting bus left 10 mins ago</li>
                            <li>Overpaying for last-minute cabs when plans fall through</li>
                        </ul>
                    </div>

                    <div style={{
                        backgroundColor: '#EFF6FF', border: '1.5px solid #BFDBFE',
                        borderRadius: '20px', padding: '28px 24px', display: 'flex',
                        flexDirection: 'column', gap: '12px'
                    }}>
                        <div style={{
                            display: 'inline-flex', alignItems: 'center', gap: '6px',
                            color: '#1A56DB', fontWeight: '800', fontSize: '12px',
                            textTransform: 'uppercase', letterSpacing: '0.06em'
                        }}>
                            <CheckCircle2 size={16} /> With TRAVERSE
                        </div>
                        <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#1E40AF', margin: 0 }}>
                            One Connected Itinerary
                        </h3>
                        <ul style={{
                            margin: 0, paddingLeft: '18px', color: '#1E3A8A',
                            fontSize: '14px', lineHeight: '1.7', display: 'flex',
                            flexDirection: 'column', gap: '6px'
                        }}>
                            <li>One search calculates all end-to-end combinations across bus, train, metro & cab</li>
                            <li>Real HRTC timetables and official notified tariffs</li>
                            <li>4 ranked recommendations: Cheapest, Fastest, Balanced, or Comfortable</li>
                            <li>Swap any leg in Journey Builder — cost and time update instantly</li>
                        </ul>
                    </div>
                </div>
            </section>

            {/* 4 FEATURE CARDS */}
            <section style={{
                maxWidth: '920px', margin: '0 auto',
                padding: '24px 24px 40px'
            }}>
                <div style={{
                    display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                    gap: '20px'
                }}>
                    {features.map(f => (
                        <div key={f.title} style={{
                            backgroundColor: '#fff', borderRadius: '20px',
                            border: '1.5px solid #E2E8F0', padding: '28px 24px',
                            boxShadow: '0 4px 16px rgba(15,23,42,0.04)',
                            display: 'flex', flexDirection: 'column', gap: '10px'
                        }}>
                            <div style={{
                                width: '48px', height: '48px', borderRadius: '14px',
                                backgroundColor: '#EFF6FF', display: 'flex', alignItems: 'center',
                                justifyContent: 'center', fontSize: '24px'
                            }}>
                                {f.emoji}
                            </div>
                            <h3 style={{
                                fontSize: '18px', fontWeight: '800', color: '#0F172A',
                                margin: 0
                            }}>
                                {f.title}
                            </h3>
                            <p style={{
                                fontSize: '14px', color: '#64748B', lineHeight: '1.6',
                                margin: 0
                            }}>
                                {f.desc}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* CORRIDORS AVAILABLE NOW */}
            <section style={{
                maxWidth: '920px', margin: '0 auto',
                padding: '16px 24px 40px'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '36px' }}>
                    <span style={{
                        fontSize: '12px', fontWeight: '800', color: '#0EA5E9',
                        textTransform: 'uppercase', letterSpacing: '0.08em'
                    }}>
                        Verified Routes
                    </span>
                    <h2 style={{
                        fontSize: '28px', fontWeight: '800', color: '#0F172A',
                        marginTop: '6px'
                    }}>
                        Corridors Available Now
                    </h2>
                </div>

                <div style={{
                    display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                    gap: '20px'
                }}>
                    {corridors.map(c => (
                        <div key={c.id} style={{
                            backgroundColor: '#fff', borderRadius: '20px',
                            border: '1.5px solid #E2E8F0', padding: '24px',
                            boxShadow: '0 4px 18px rgba(15,23,42,0.05)',
                            display: 'flex', flexDirection: 'column',
                            justifyContent: 'space-between', gap: '18px'
                        }}>
                            <div>
                                <div style={{
                                    display: 'flex', justifyContent: 'space-between',
                                    alignItems: 'center', marginBottom: '12px'
                                }}>
                                    <span style={{
                                        fontSize: '11px', fontWeight: '800',
                                        color: c.tagColor, backgroundColor: c.tagBg,
                                        padding: '4px 10px', borderRadius: '999px',
                                        letterSpacing: '0.04em'
                                    }}>
                                        {c.tag}
                                    </span>
                                    <span style={{
                                        fontSize: '12px', fontWeight: '700',
                                        color: '#64748B'
                                    }}>
                                        {c.distance}
                                    </span>
                                </div>

                                <div style={{
                                    fontSize: '17px', fontWeight: '800', color: '#0F172A',
                                    display: 'flex', alignItems: 'center', gap: '6px',
                                    flexWrap: 'wrap', marginBottom: '8px'
                                }}>
                                    <span>{c.from}</span>
                                    <ArrowRight size={15} color="#94A3B8" />
                                    <span>{c.to}</span>
                                </div>

                                <div style={{
                                    fontSize: '12px', color: '#64748B', display: 'flex',
                                    flexDirection: 'column', gap: '4px'
                                }}>
                                    <div>⚡ {c.modes}</div>
                                    <div>🕒 {c.timing}</div>
                                </div>
                            </div>

                            <button
                                onClick={() => handleSelectCorridor(c.corridorKey)}
                                style={{
                                    width: '100%',
                                    backgroundColor: '#EFF6FF',
                                    color: '#1A56DB',
                                    fontWeight: '700',
                                    fontSize: '13px',
                                    padding: '10px 16px',
                                    borderRadius: '10px',
                                    border: '1.5px solid #BFDBFE',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '6px',
                                    transition: 'all 0.15s ease'
                                }}
                                onMouseEnter={e => {
                                    e.currentTarget.style.backgroundColor = '#1A56DB'
                                    e.currentTarget.style.color = '#fff'
                                }}
                                onMouseLeave={e => {
                                    e.currentTarget.style.backgroundColor = '#EFF6FF'
                                    e.currentTarget.style.color = '#1A56DB'
                                }}
                            >
                                Search this route <ArrowRight size={14} />
                            </button>
                        </div>
                    ))}
                </div>
            </section>

            {/* SECTION 5: CTA */}
            <section style={{
                maxWidth: '920px', margin: '0 auto',
                padding: '0 24px'
            }}>
                <div style={{
                    background: 'linear-gradient(135deg, #1A56DB 0%, #0EA5E9 100%)',
                    borderRadius: '24px', padding: '44px 36px',
                    color: '#fff', textAlign: 'center',
                    boxShadow: '0 12px 36px rgba(26,86,219,0.25)'
                }}>
                    <h2 style={{
                        fontSize: 'clamp(26px, 4vw, 36px)', fontWeight: '900',
                        margin: '0 0 12px', letterSpacing: '-0.5px'
                    }}>
                        Ready to plan your next journey?
                    </h2>
                    <p style={{
                        fontSize: '16px', color: '#DBEAFE', margin: '0 auto 28px',
                        maxWidth: '540px'
                    }}>
                        Compare real schedules, trains, and cabs in seconds. Zero guesswork, guaranteed connecting legs.
                    </p>
                    <button
                        onClick={() => navigate('/search')}
                        style={{
                            backgroundColor: '#fff',
                            color: '#1A56DB',
                            fontWeight: '800',
                            fontSize: '16px',
                            padding: '16px 36px',
                            borderRadius: '12px',
                            border: 'none',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                            transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.03)'}
                        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                    >
                        Search Routes <ArrowRight size={18} />
                    </button>
                </div>
            </section>
        </div>
    )
}

export default ForStudents
