import { useNavigate } from 'react-router-dom'
import {
    Search, Database, Cpu, Award,
    ArrowRight, Sparkles, Clock, DollarSign,
    Smile, Shuffle, CheckCircle
} from 'lucide-react'

function HowItWorks() {
    const navigate = useNavigate()

    const steps = [
        {
            num: '01',
            badge: 'STEP 1 · INPUT',
            badgeColor: '#1A56DB',
            badgeBg: '#EFF6FF',
            icon: Search,
            title: 'You Search',
            desc: 'Pick your corridor, date, and preferred departure time. That’s it.',
            extra: null
        },
        {
            num: '02',
            badge: 'STEP 2 · GROUND TRUTH',
            badgeColor: '#0EA5E9',
            badgeBg: '#F0F9FF',
            icon: Database,
            title: 'We Fetch Real Data',
            desc: 'TRAVERSE fetches real transport data for your selected route — buses, trains, cabs and metros — so you don’t have to look anywhere else.',
            extra: null
        },
        {
            num: '03',
            badge: 'STEP 3 · MATHEMATICAL ENGINE',
            badgeColor: '#7C3AED',
            badgeBg: '#F5F3FF',
            icon: Cpu,
            title: 'The Algorithm Decides',
            desc: 'Modified TOPSIS (Technique for Order of Preference by Similarity to Ideal Solution) evaluates every possible combination across 5 criteria simultaneously — e.g. JUIT → Delhi has 35+ possible combinations — TRAVERSE evaluates all of them.',
            extra: (
                <div style={{ marginTop: '14px' }}>
                    <div style={{
                        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                        gap: '8px', marginBottom: '12px'
                    }}>
                        {[
                            { icon: DollarSign, label: 'Total Cost', emoji: '💰' },
                            { icon: Clock, label: 'Journey Time', emoji: '⏱' },
                            { icon: Smile, label: 'Comfort Score', emoji: '😌' },
                            { icon: CheckCircle, label: 'Reliability', emoji: '✅' },
                            { icon: Shuffle, label: 'Transfers', emoji: '🔄' },
                        ].map(crit => (
                            <div key={crit.label} style={{
                                backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0',
                                borderRadius: '10px', padding: '10px', textAlign: 'center'
                            }}>
                                <div style={{ fontSize: '18px', marginBottom: '4px' }}>{crit.emoji}</div>
                                <div style={{ fontSize: '11px', fontWeight: '700', color: '#0F172A' }}>{crit.label}</div>
                            </div>
                        ))}
                    </div>
                    <p style={{ fontSize: '13px', color: '#64748B', lineHeight: '1.5', margin: 0 }}>
                        <strong>Entropy-based weights</strong> ensure no single criterion dominates unfairly. Three trigonometric similarity measures (<strong>SM1, SM2, SM3</strong>) are averaged for a robust final score.
                    </p>
                </div>
            )
        },
        {
            num: '04',
            badge: 'STEP 4 · PERSONALIZED OUTPUT',
            badgeColor: '#16A34A',
            badgeBg: '#F0FDF4',
            icon: Award,
            title: 'You Get 4 Ranked Options',
            desc: 'Instead of overwhelming you with 35 raw routes, TRAVERSE surfaces the 4 mathematically optimal options tailored to different traveller preferences:',
            extra: (
                <div style={{
                    display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                    gap: '10px', marginTop: '14px'
                }}>
                    {[
                        { title: 'Recommended', emoji: '🏆', desc: 'Best overall balance', border: '#1A56DB' },
                        { title: 'Economical', emoji: '💰', desc: 'Lowest cost route', border: '#059669' },
                        { title: 'Comfortable', emoji: '😌', desc: 'Smoothest ride', border: '#7C3AED' },
                        { title: 'Fastest', emoji: '⚡', desc: 'Minimum travel time', border: '#DC2626' },
                    ].map(opt => (
                        <div key={opt.title} style={{
                            backgroundColor: '#fff', borderRadius: '10px',
                            padding: '12px', border: `1.5px solid ${opt.border}`,
                            boxShadow: '0 2px 6px rgba(0,0,0,0.04)'
                        }}>
                            <div style={{ fontSize: '18px', marginBottom: '4px' }}>{opt.emoji}</div>
                            <div style={{ fontSize: '13px', fontWeight: '800', color: '#0F172A' }}>{opt.title}</div>
                            <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{opt.desc}</div>
                        </div>
                    ))}
                </div>
            )
        }
    ]

    return (
        <div style={{
            fontFamily: 'Inter, sans-serif',
            backgroundColor: '#FAFCFF',
            minHeight: '100vh',
            paddingBottom: '80px'
        }}>
            {/* HERO SECTION */}
            <section style={{
                background: 'linear-gradient(180deg, #EFF6FF 0%, #FAFCFF 100%)',
                borderBottom: '1px solid #E2E8F0',
                padding: '64px 24px 56px',
                textAlign: 'center'
            }}>
                <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                    <div style={{
                        display: 'inline-flex', alignItems: 'center', gap: '8px',
                        padding: '6px 16px', borderRadius: '999px',
                        backgroundColor: '#DBEAFE', color: '#1A56DB',
                        fontSize: '12px', fontWeight: '800', textTransform: 'uppercase',
                        letterSpacing: '0.06em', marginBottom: '20px'
                    }}>
                        <Sparkles size={15} /> Not Just Another Route Finder
                    </div>
                    <h1 style={{
                        fontSize: 'clamp(36px, 5vw, 54px)', fontWeight: '900',
                        color: '#0F172A', letterSpacing: '-1.5px', lineHeight: 1.15,
                        marginBottom: '18px'
                    }}>
                        How <span style={{
                            background: 'linear-gradient(135deg, #1A56DB, #0EA5E9)',
                            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
                        }}>TRAVERSE</span> Works
                    </h1>
                    <p style={{
                        fontSize: 'clamp(17px, 2.5vw, 20px)', fontWeight: '500',
                        color: '#475569', lineHeight: '1.5', maxWidth: '640px',
                        margin: '0 auto'
                    }}>
                        Not just a search engine. A mathematical decision engine built for travellers.
                    </p>
                </div>
            </section>

            {/* SECTION 2: 4 STEPS TIMELINE */}
            <section style={{
                maxWidth: '920px', margin: '0 auto',
                padding: '56px 24px 20px'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '44px' }}>
                    <span style={{
                        fontSize: '12px', fontWeight: '800', color: '#1A56DB',
                        textTransform: 'uppercase', letterSpacing: '0.08em'
                    }}>
                        From Inquiry to Itinerary
                    </span>
                    <h2 style={{
                        fontSize: '28px', fontWeight: '800', color: '#0F172A',
                        marginTop: '6px'
                    }}>
                        The 4-Step Decision Pipeline
                    </h2>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    {steps.map((s) => {
                        const Icon = s.icon
                        return (
                            <div key={s.num} style={{
                                backgroundColor: '#fff', borderRadius: '20px',
                                border: '1.5px solid #E2E8F0', padding: '28px 32px',
                                boxShadow: '0 4px 20px rgba(15,23,42,0.04)',
                                display: 'grid', gridTemplateColumns: '60px 1fr',
                                gap: '24px', alignItems: 'start'
                            }}>
                                <div style={{
                                    width: '56px', height: '56px',
                                    borderRadius: '16px', backgroundColor: s.badgeBg,
                                    border: `1.5px solid ${s.badgeColor}20`,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    color: s.badgeColor, fontWeight: '900', fontSize: '18px'
                                }}>
                                    <Icon size={26} />
                                </div>
                                <div>
                                    <div style={{
                                        display: 'inline-block', fontSize: '11px', fontWeight: '800',
                                        color: s.badgeColor, backgroundColor: s.badgeBg,
                                        padding: '4px 10px', borderRadius: '999px',
                                        letterSpacing: '0.05em', marginBottom: '8px'
                                    }}>
                                        {s.badge}
                                    </div>
                                    <h3 style={{
                                        fontSize: '22px', fontWeight: '800', color: '#0F172A',
                                        margin: '0 0 8px'
                                    }}>
                                        {s.title}
                                    </h3>
                                    <p style={{
                                        fontSize: '15px', color: '#475569', lineHeight: '1.6',
                                        margin: 0
                                    }}>
                                        {s.desc}
                                    </p>
                                    {s.extra}
                                </div>
                            </div>
                        )
                    })}
                </div>
            </section>

            {/* SECTION 3: ALGORITHM DEMO CTA */}
            <section style={{
                maxWidth: '920px', margin: '40px auto 0',
                padding: '0 24px'
            }}>
                <div style={{
                    background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
                    borderRadius: '24px', padding: '40px 36px',
                    color: '#fff', display: 'flex', justifyContent: 'space-between',
                    alignItems: 'center', flexWrap: 'wrap', gap: '24px',
                    boxShadow: '0 12px 36px rgba(15,23,42,0.18)',
                    border: '1px solid #334155'
                }}>
                    <div style={{ maxWidth: '520px' }}>
                        <div style={{
                            display: 'inline-flex', alignItems: 'center', gap: '6px',
                            color: '#38BDF8', fontSize: '12px', fontWeight: '800',
                            textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '8px'
                        }}>
                            <Cpu size={15} /> Transparent Multi-Criteria Math
                        </div>
                        <h3 style={{ fontSize: '24px', fontWeight: '800', margin: '0 0 8px' }}>
                            Want to see the full math?
                        </h3>
                        <p style={{ fontSize: '15px', color: '#94A3B8', margin: 0, lineHeight: '1.5' }}>
                            Every decision matrix, every entropy weight calculation, and every trigonometric similarity score computed live.
                        </p>
                    </div>

                    <button
                        onClick={() => navigate('/algorithm')}
                        style={{
                            backgroundColor: '#1A56DB', color: '#fff',
                            fontWeight: '700', fontSize: '15px',
                            padding: '14px 28px', borderRadius: '12px',
                            border: 'none', cursor: 'pointer',
                            display: 'inline-flex', alignItems: 'center', gap: '8px',
                            boxShadow: '0 4px 16px rgba(26,86,219,0.4)',
                            transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#1442B0'}
                        onMouseLeave={e => e.currentTarget.style.backgroundColor = '#1A56DB'}
                    >
                        Open Algorithm Demo <ArrowRight size={18} />
                    </button>
                </div>
            </section>
        </div>
    )
}

export default HowItWorks
