import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import {
    MapPin, Calendar, Clock, Edit,
    Car, Train, Bus, Landmark, Plane,
    Clock3, ArrowRight, SlidersHorizontal,
    CheckCircle
} from 'lucide-react'
import { 
  findCandidateRoutesForCorridor,
  SUPPORTED_CORRIDORS 
} from '../utils/routingEngine'
import { runTOPSIS, getTopRoutePerPersona } from '../utils/topsisEngine'
import { useJourney } from '../context/JourneyContext'

const DESTINATIONS_BY_ORIGIN = {
    'JUIT Waknaghat': [
        { label: 'New Delhi', value: 'New Delhi', corridorKey: 'juit' },
        { label: 'Rampur Bushahr', value: 'Rampur Bushahr', corridorKey: 'juit_rampur' },
        { label: 'JIIT Noida', value: 'JIIT Noida', corridorKey: 'juit_jiit' }
    ],
    'Shimla': [
        { label: 'New Delhi', value: 'New Delhi', corridorKey: 'shimla_isbt' }
    ]
}

export function getTimeWarnings(legs, departureTime) {
    if (!departureTime || typeof departureTime !== 'string' || !departureTime.trim()) {
        return { hasWarnings: false, legWarnings: {} }
    }

    const timeMatch = departureTime.match(/^(\d{1,2}):(\d{2})/)
    if (!timeMatch) {
        return { hasWarnings: false, legWarnings: {} }
    }

    const depH = parseInt(timeMatch[1], 10)
    const depM = parseInt(timeMatch[2], 10)
    const isNightDep = depH >= 22 || depH < 5

    let currentMins = depH * 60 + depM
    const legWarnings = {}
    let hasWarnings = false

    ;(legs || []).forEach((leg, idx) => {
        const mode = (leg.rawMode || leg.mode || '').toLowerCase()
        const duration = Number(leg.rawTime ?? leg.durationMinutes ?? (typeof leg.time === 'number' ? leg.time : 0)) || 0
        const legArrMins = currentMins + duration
        const arrTimeOfDay = legArrMins % (24 * 60)

        // Cab legs are always clear, no warning
        if (mode.includes('cab') || mode.includes('taxi') || mode.includes('auto')) {
            currentMins = legArrMins
            return
        }

        if (isNightDep) {
            if (mode.includes('bus')) {
                legWarnings[idx] = { warning: 'Limited or no HRTC service at night' }
                hasWarnings = true
            } else if (mode.includes('metro')) {
                legWarnings[idx] = { warning: 'Metro closed (5am–11pm only)' }
                hasWarnings = true
            }
        } else if (mode.includes('metro')) {
            // Any metro leg where arrival time goes past 23:00 (11pm) or before 5am
            if (arrTimeOfDay >= 23 * 60 || arrTimeOfDay < 5 * 60) {
                legWarnings[idx] = { warning: 'Metro may be closed at arrival time' }
                hasWarnings = true
            }
        }

        currentMins = legArrMins
    })

    return { hasWarnings, legWarnings }
}

function SearchResults() {
    const navigate = useNavigate()
    const location = useLocation()
    const [searchParams] = useSearchParams()
    const { departureDate: ctxDate, setDepartureDate: setCtxDate, departureTime: ctxTime, setDepartureTime: setCtxTime } = useJourney() || {}

    const initialCorridor = location.state?.corridor || searchParams.get('corridor') || 'juit'
    const [selectedCorridor, setSelectedCorridor] = useState(initialCorridor)

    useEffect(() => {
        const queryCorridor = location.state?.corridor || searchParams.get('corridor')
        if (queryCorridor && queryCorridor !== selectedCorridor) {
            setSelectedCorridor(queryCorridor)
        }
    }, [location.state, searchParams])

    // Search Form State
    const [isEditingSearch, setIsEditingSearch] = useState(false)
    const [searchFrom, setSearchFrom] = useState('JUIT Waknaghat')
    const [searchTo, setSearchTo] = useState('New Delhi')
    const [searchDate, setSearchDate] = useState(location.state?.date || searchParams.get('date') || ctxDate || '2026-10-24')
    const [searchTime, setSearchTime] = useState(location.state?.time || searchParams.get('time') || ctxTime || '08:30')

    // Keep context in sync if searchDate or searchTime change
    useEffect(() => {
        if (searchDate && setCtxDate) {
            setCtxDate(searchDate)
        }
    }, [searchDate, setCtxDate])

    useEffect(() => {
        if (searchTime && setCtxTime) {
            setCtxTime(searchTime)
        }
    }, [searchTime, setCtxTime])

    // Left Sidebar Filters State
    const [selectedModes, setSelectedModes] = useState({
        cab: true,
        train: true,
        bus: true,
        metro: true,
        flight: true,
    })
    const [maxTransfers, setMaxTransfers] = useState('Any')
    const [selectedDepartureTime, setSelectedDepartureTime] = useState(null)
    const [priceLimit, setPriceLimit] = useState(6000)
    const [sortBy, setSortBy] = useState('recommended')

    const [isComputing, setIsComputing] = useState(false)
    const [computingStep, setComputingStep] = useState(0)
    const prevCorridor = useRef(selectedCorridor)

    const computingSteps = [
      'Loading HRTC timetable data...',
      'Building route graph...',
      'Generating candidate routes...',
      'Computing entropy weights...',
      'Applying persona boosts...',
      'Running Modified TOPSIS...',
      'Ranking with SM1 · SM2 · SM3...',
      'Routes ranked. Showing top 4.',
    ]

    useEffect(() => {
      if (prevCorridor.current === selectedCorridor) 
        return
      prevCorridor.current = selectedCorridor
      
      setIsComputing(true)
      setComputingStep(0)
      
      let step = 0
      const interval = setInterval(() => {
        step++
        setComputingStep(step)
        if (step >= computingSteps.length - 1) {
          clearInterval(interval)
          setTimeout(() => setIsComputing(false), 600)
        }
      }, 180)
      
      return () => clearInterval(interval)
    }, [selectedCorridor])

    // Keep searchFrom and searchTo in sync with selectedCorridor
    useEffect(() => {
        if (selectedCorridor === 'shimla_isbt') {
            setSearchFrom('Shimla')
            setSearchTo('New Delhi')
        } else if (selectedCorridor === 'juit_rampur') {
            setSearchFrom('JUIT Waknaghat')
            setSearchTo('Rampur Bushahr')
        } else if (selectedCorridor === 'juit_jiit') {
            setSearchFrom('JUIT Waknaghat')
            setSearchTo('JIIT Noida')
        } else {
            setSearchFrom('JUIT Waknaghat')
            setSearchTo('New Delhi')
        }
    }, [selectedCorridor])

    const formatDateDisplay = (dateStr) => {
        if (!dateStr) return 'Thu, 24 Oct'
        try {
            const [y, m, d] = dateStr.split('-').map(Number)
            const dateObj = new Date(y, m - 1, d)
            return dateObj.toLocaleDateString('en-US', {
                weekday: 'short',
                day: 'numeric',
                month: 'short'
            })
        } catch {
            return dateStr
        }
    }

    const formatTimeDisplay = (timeStr) => {
        if (!timeStr) return '08:30 AM'
        try {
            const [h, m] = timeStr.split(':').map(Number)
            const period = h >= 12 ? 'PM' : 'AM'
            const h12 = h % 12 || 12
            return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`
        } catch {
            return timeStr
        }
    }

    const handleFromChange = (newFrom) => {
        setSearchFrom(newFrom)
        const available = DESTINATIONS_BY_ORIGIN[newFrom] || DESTINATIONS_BY_ORIGIN['JUIT Waknaghat']
        if (!available.some(d => d.value === searchTo)) {
            setSearchTo(available[0].value)
        }
    }

    const handleSearchSubmit = (e) => {
        if (e) e.preventDefault()
        if (setCtxDate) setCtxDate(searchDate)
        if (setCtxTime) setCtxTime(searchTime)
        const available = DESTINATIONS_BY_ORIGIN[searchFrom] || DESTINATIONS_BY_ORIGIN['JUIT Waknaghat']
        const matched = available.find(d => d.value === searchTo)
        const newCorridor = matched ? matched.corridorKey : (searchFrom === 'Shimla' ? 'shimla_isbt' : 'juit')

        if (newCorridor === selectedCorridor) {
            setIsComputing(true)
            setComputingStep(0)
            let step = 0
            const interval = setInterval(() => {
                step++
                setComputingStep(step)
                if (step >= computingSteps.length - 1) {
                    clearInterval(interval)
                    setTimeout(() => setIsComputing(false), 400)
                }
            }, 120)
        } else {
            setSelectedCorridor(newCorridor)
        }
        setIsEditingSearch(false)
    }

    const candidates = findCandidateRoutesForCorridor(selectedCorridor)
    const allTopRoutes = getTopRoutePerPersona(candidates)
    const computedRoutes = {
        balanced: allTopRoutes.balanced,
        cheapest: allTopRoutes.cheapest,
        comfort: allTopRoutes.comfort,
        fastest: allTopRoutes.fastest,
    }

    const allCosts = [
        computedRoutes.balanced?.totalCost || 0,
        computedRoutes.cheapest?.totalCost || 0,
        computedRoutes.comfort?.totalCost || 0,
        computedRoutes.fastest?.totalCost || 0,
    ].filter(c => c > 0)

    const allTimes = [
        computedRoutes.balanced?.totalTime || 0,
        computedRoutes.cheapest?.totalTime || 0,
        computedRoutes.comfort?.totalTime || 0,
        computedRoutes.fastest?.totalTime || 0,
    ].filter(t => t > 0)

    const maxCost = Math.max(...allCosts)
    const minCost = Math.min(...allCosts)
    const maxTime = Math.max(...allTimes)
    const minTime = Math.min(...allTimes)

    const mapJourneyLegs = (route) => {
        return (route?.legs || []).map((leg, i) => {
            const stopName = route?.stopNames?.[i] || ''
            let fromSub = ''
            if (leg.from === 'ndls' || stopName === 'New Delhi Rly') {
                fromSub = 'Railway Stn'
            } else if (leg.from === 'delhi_cp' || stopName === 'New Delhi') {
                fromSub = 'Metro Node'
            }
            return {
                from: stopName,
                fromSub,
                fromNode: leg.from,
                toNode: leg.to,
                rawMode: leg.mode,
                mode: leg.operator,
                time: Math.floor(leg.time / 60) > 0
                    ? Math.floor(leg.time / 60) + 'h ' + (leg.time % 60) + 'm'
                    : leg.time + 'm',
                price: '₹' + leg.cost,
                color: leg.mode === 'bus' ? '#D97706' : leg.mode === 'train' ? '#1A56DB' : leg.mode === 'flight' ? '#7C3AED' : '#0EA5E9',
                bg: leg.mode === 'bus' ? '#FFFBEB' : leg.mode === 'train' ? '#EFF6FF' : leg.mode === 'flight' ? '#F5F3FF' : '#F0F9FF',
            }
        })
    }

    const journeys = [
        {
            id: 1,
            badge: 'Recommended',
            badgeColor: '#1A56DB',
            badgeBg: '#EFF6FF',
            tag: 'Best Overall',
            tagColor: '#1A56DB',
            tagBg: '#EFF6FF',
            savingsBadge: computedRoutes.balanced?.totalCost === minCost
                ? '💰 Lowest Price'
                : computedRoutes.balanced?.totalTime === minTime
                ? '⚡ Fastest Option'
                : '⚖️ Best Balance',
            accentColor: (() => {
                const legs = computedRoutes.balanced?.legs || []
                const mainLeg = [...legs].sort((a, b) => 
                    (b.time || 0) - (a.time || 0))[0]
                const mode = mainLeg?.mode || 'bus'
                return mode === 'flight' ? '#7C3AED'
                    : mode === 'train' ? '#1A56DB'
                    : mode === 'walk' ? '#22C55E'
                    : mode === 'metro' ? '#8B5CF6'
                    : mode === 'cab' ? '#0EA5E9'
                    : '#D97706'
            })(),
            departs: computedRoutes.balanced?.legs?.[0]?.departs 
                && computedRoutes.balanced.legs[0].departs !== 'On demand'
                && computedRoutes.balanced.legs[0].departs !== 'Multiple'
                ? computedRoutes.balanced.legs[0].departs
                : null,
            total: '₹' + (computedRoutes.balanced?.totalCost || 1700),
            totalCost: computedRoutes.balanced?.totalCost || 0,
            totalTime: computedRoutes.balanced?.totalTime || 0,
            rawTransfers: computedRoutes.balanced?.transfers ?? 1,
            firstLegDeparts: computedRoutes.balanced?.legs?.[0]?.departs,
            duration: Math.floor((computedRoutes.balanced?.totalTime || 510) / 60) + 'h ' + ((computedRoutes.balanced?.totalTime || 510) % 60) + 'm',
            transfers: (computedRoutes.balanced?.transfers ?? 1) + ' transfers',
            topsisScore: computedRoutes.balanced?.ccFinal || 0,
            routeStops: computedRoutes.balanced?.stopNames || [],
            rawStops: computedRoutes.balanced?.stops || [],
            rawLegs: computedRoutes.balanced?.legs || [],
            legs: mapJourneyLegs(computedRoutes.balanced),
            dest: computedRoutes.balanced?.stopNames?.slice(-1)[0]
                || (selectedCorridor === 'juit_rampur' ? 'Rampur Bushahr' : selectedCorridor === 'juit_jiit' ? 'JIIT Noida' : 'New Delhi'),
            destSub: (() => {
                const stops = computedRoutes.balanced?.stopNames || []
                const dest = stops[stops.length - 1] || ''
                const secondLast = stops[stops.length - 2] || ''
                const origin = stops[0] || ''
                if (secondLast === origin) return ''
                if (secondLast === dest) return ''
                if (stops.length <= 3) return ''
                return secondLast
            })(),
        },
        {
            id: 2,
            badge: 'Economical',
            badgeColor: '#059669',
            badgeBg: '#ECFDF5',
            tag: 'Best Value',
            tagColor: '#059669',
            tagBg: '#ECFDF5',
            savingsBadge: '💰 Save ₹' + (
                maxCost - (computedRoutes.cheapest?.totalCost || 0)
            ) + ' vs costliest',
            accentColor: (() => {
                const legs = computedRoutes.cheapest?.legs || []
                const mainLeg = [...legs].sort((a, b) => 
                    (b.time || 0) - (a.time || 0))[0]
                const mode = mainLeg?.mode || 'bus'
                return mode === 'flight' ? '#7C3AED'
                    : mode === 'train' ? '#1A56DB'
                    : mode === 'walk' ? '#22C55E'
                    : mode === 'metro' ? '#8B5CF6'
                    : mode === 'cab' ? '#0EA5E9'
                    : '#D97706'
            })(),
            departs: computedRoutes.cheapest?.legs?.[0]?.departs
                && computedRoutes.cheapest.legs[0].departs !== 'On demand'
                && computedRoutes.cheapest.legs[0].departs !== 'Multiple'
                ? computedRoutes.cheapest.legs[0].departs
                : null,
            total: '₹' + (computedRoutes.cheapest?.totalCost || 1300),
            totalCost: computedRoutes.cheapest?.totalCost || 0,
            totalTime: computedRoutes.cheapest?.totalTime || 0,
            rawTransfers: computedRoutes.cheapest?.transfers ?? 1,
            firstLegDeparts: computedRoutes.cheapest?.legs?.[0]?.departs,
            duration: Math.floor((computedRoutes.cheapest?.totalTime || 510) / 60) + 'h ' + ((computedRoutes.cheapest?.totalTime || 510) % 60) + 'm',
            transfers: (computedRoutes.cheapest?.transfers ?? 1) + ' transfers',
            topsisScore: computedRoutes.cheapest?.ccFinal || 0,
            routeStops: computedRoutes.cheapest?.stopNames || [],
            rawStops: computedRoutes.cheapest?.stops || [],
            rawLegs: computedRoutes.cheapest?.legs || [],
            legs: mapJourneyLegs(computedRoutes.cheapest),
            dest: computedRoutes.cheapest?.stopNames?.slice(-1)[0]
                || (selectedCorridor === 'juit_rampur' ? 'Rampur Bushahr' : selectedCorridor === 'juit_jiit' ? 'JIIT Noida' : 'New Delhi'),
            destSub: (() => {
                const stops = computedRoutes.cheapest?.stopNames || []
                const dest = stops[stops.length - 1] || ''
                const secondLast = stops[stops.length - 2] || ''
                const origin = stops[0] || ''
                if (secondLast === origin) return ''
                if (secondLast === dest) return ''
                if (stops.length <= 3) return ''
                return secondLast
            })(),
        },
        {
            id: 3,
            badge: 'Most Comfortable',
            badgeColor: '#7C3AED',
            badgeBg: '#F5F3FF',
            tag: 'Premium',
            tagColor: '#7C3AED',
            tagBg: '#F5F3FF',
            savingsBadge: '✨ Comfort Score ' + 
                (computedRoutes.comfort?.avgComfort 
                    ? (computedRoutes.comfort.avgComfort * 10).toFixed(0) + '%'
                    : '80%'),
            accentColor: (() => {
                const legs = computedRoutes.comfort?.legs || []
                const mainLeg = [...legs].sort((a, b) => 
                    (b.time || 0) - (a.time || 0))[0]
                const mode = mainLeg?.mode || 'bus'
                return mode === 'flight' ? '#7C3AED'
                    : mode === 'train' ? '#1A56DB'
                    : mode === 'walk' ? '#22C55E'
                    : mode === 'metro' ? '#8B5CF6'
                    : mode === 'cab' ? '#0EA5E9'
                    : '#D97706'
            })(),
            departs: computedRoutes.comfort?.legs?.[0]?.departs
                && computedRoutes.comfort.legs[0].departs !== 'On demand'
                && computedRoutes.comfort.legs[0].departs !== 'Multiple'
                ? computedRoutes.comfort.legs[0].departs
                : null,
            total: '₹' + (computedRoutes.comfort?.totalCost || 4500),
            totalCost: computedRoutes.comfort?.totalCost || 0,
            totalTime: computedRoutes.comfort?.totalTime || 0,
            rawTransfers: computedRoutes.comfort?.transfers ?? 1,
            firstLegDeparts: computedRoutes.comfort?.legs?.[0]?.departs,
            duration: Math.floor((computedRoutes.comfort?.totalTime || 510) / 60) + 'h ' + ((computedRoutes.comfort?.totalTime || 510) % 60) + 'm',
            transfers: (computedRoutes.comfort?.transfers ?? 1) + ' transfers',
            topsisScore: computedRoutes.comfort?.ccFinal || 0,
            routeStops: computedRoutes.comfort?.stopNames || [],
            rawStops: computedRoutes.comfort?.stops || [],
            rawLegs: computedRoutes.comfort?.legs || [],
            legs: mapJourneyLegs(computedRoutes.comfort),
            dest: computedRoutes.comfort?.stopNames?.slice(-1)[0]
                || (selectedCorridor === 'juit_rampur' ? 'Rampur Bushahr' : selectedCorridor === 'juit_jiit' ? 'JIIT Noida' : 'New Delhi'),
            destSub: (() => {
                const stops = computedRoutes.comfort?.stopNames || []
                const dest = stops[stops.length - 1] || ''
                const secondLast = stops[stops.length - 2] || ''
                const origin = stops[0] || ''
                if (secondLast === origin) return ''
                if (secondLast === dest) return ''
                if (stops.length <= 3) return ''
                return secondLast
            })(),
        },
        {
            id: 4,
            badge: 'Fastest',
            badgeColor: '#DC2626',
            badgeBg: '#FEF2F2',
            tag: 'Save Time',
            tagColor: '#DC2626',
            tagBg: '#FFF1F2',
            savingsBadge: '⚡ Save ' + 
                Math.floor(
                    (maxTime - (computedRoutes.fastest?.totalTime || 0)) / 60
                ) + 'h ' +
                (
                    (maxTime - (computedRoutes.fastest?.totalTime || 0)) % 60
                ) + 'm vs slowest',
            accentColor: (() => {
                const legs = computedRoutes.fastest?.legs || []
                const mainLeg = [...legs].sort((a, b) => 
                    (b.time || 0) - (a.time || 0))[0]
                const mode = mainLeg?.mode || 'cab'
                return mode === 'flight' ? '#7C3AED'
                    : mode === 'train' ? '#1A56DB'
                    : mode === 'walk' ? '#22C55E'
                    : mode === 'metro' ? '#8B5CF6'
                    : mode === 'cab' ? '#0EA5E9'
                    : '#D97706'
            })(),
            departs: computedRoutes.fastest?.legs?.[0]?.departs
                && computedRoutes.fastest.legs[0].departs !== 'On demand'
                && computedRoutes.fastest.legs[0].departs !== 'Multiple'
                ? computedRoutes.fastest.legs[0].departs
                : null,
            total: '₹' + (computedRoutes.fastest?.totalCost || 5900),
            totalCost: computedRoutes.fastest?.totalCost || 0,
            totalTime: computedRoutes.fastest?.totalTime || 0,
            rawTransfers: computedRoutes.fastest?.transfers ?? 1,
            firstLegDeparts: computedRoutes.fastest?.legs?.[0]?.departs,
            duration: Math.floor((computedRoutes.fastest?.totalTime || 510) / 60) + 'h ' + ((computedRoutes.fastest?.totalTime || 510) % 60) + 'm',
            transfers: (computedRoutes.fastest?.transfers ?? 1) + ' transfers',
            topsisScore: computedRoutes.fastest?.ccFinal || 0,
            routeStops: computedRoutes.fastest?.stopNames || [],
            rawStops: computedRoutes.fastest?.stops || [],
            rawLegs: computedRoutes.fastest?.legs || [],
            legs: mapJourneyLegs(computedRoutes.fastest),
            dest: computedRoutes.fastest?.stopNames?.slice(-1)[0]
                || (selectedCorridor === 'juit_rampur' ? 'Rampur Bushahr' : selectedCorridor === 'juit_jiit' ? 'JIIT Noida' : 'New Delhi'),
            destSub: (() => {
                const stops = computedRoutes.fastest?.stopNames || []
                const dest = stops[stops.length - 1] || ''
                const secondLast = stops[stops.length - 2] || ''
                const origin = stops[0] || ''
                if (secondLast === origin) return ''
                if (secondLast === dest) return ''
                if (stops.length <= 3) return ''
                return secondLast
            })(),
        },
    ]

    const maxSliderPrice = Math.max(2000, Math.ceil(maxCost / 500) * 500 || 6000)

    const handleResetAll = () => {
        setSelectedModes({
            cab: true,
            train: true,
            bus: true,
            metro: true,
            flight: true,
        })
        setMaxTransfers('Any')
        setSelectedDepartureTime(null)
        setPriceLimit(maxSliderPrice)
    }

    const filteredJourneys = journeys.filter((journey) => {
        if (!journey.rawLegs || journey.rawLegs.length === 0) return false

        // 1. Transport Modes: when a mode is unchecked, hide any route card where route.legs contains that mode. Modes are: cab, train, bus, metro, flight.
        const modesInRoute = (journey.rawLegs || []).map(l => (l.mode || '').toLowerCase())
        const modesMatch = modesInRoute.every(m => {
            if (m === 'cab') return selectedModes.cab
            if (m === 'train') return selectedModes.train
            if (m === 'bus') return selectedModes.bus
            if (m === 'metro') return selectedModes.metro
            if (m === 'flight') return selectedModes.flight
            return true
        })
        if (!modesMatch) return false

        // 2. Max Transfers (Any / 1-2 / Direct) — filter by route.transfers:
        // Any → show all
        // 1-2 → show routes where transfers <= 2
        // Direct → show routes where transfers === 0
        const transfers = journey.rawTransfers ?? 0
        if (maxTransfers === 'Direct' && transfers !== 0) return false
        if (maxTransfers === '1-2' && transfers > 2) return false

        // 3. Departure Time (Early Morning / Morning / Afternoon / Evening) — filter by first leg’s departs field:
        // Early Morning → before 06:00
        // Morning → 06:00–12:00
        // Afternoon → 12:00–18:00
        // Evening → after 18:00
        // Skip filter for legs where departs === 'On demand' or departs === 'Frequent'
        if (selectedDepartureTime) {
            const firstDeparts = journey.firstLegDeparts || ''
            if (firstDeparts !== 'On demand' && firstDeparts !== 'Frequent' && firstDeparts !== 'Multiple') {
                const match = firstDeparts.match(/^(\d{1,2}):(\d{2})/)
                if (match) {
                    const mins = parseInt(match[1], 10) * 60 + parseInt(match[2], 10)
                    if (selectedDepartureTime === 'Early Morning' && mins >= 6 * 60) return false
                    if (selectedDepartureTime === 'Morning' && (mins < 6 * 60 || mins >= 12 * 60)) return false
                    if (selectedDepartureTime === 'Afternoon' && (mins < 12 * 60 || mins >= 18 * 60)) return false
                    if (selectedDepartureTime === 'Evening' && mins < 18 * 60) return false
                }
            }
        }

        // 4. Price Range slider — filter so only routes where route.totalCost <= sliderValue are shown.
        if (priceLimit !== null && journey.totalCost > priceLimit) return false

        return true
    })

    const sortedJourneys = [...filteredJourneys].sort((a, b) => {
        if (sortBy === 'cheapest') return (a.totalCost || 0) - (b.totalCost || 0)
        if (sortBy === 'fastest') return (a.totalTime || 0) - (b.totalTime || 0)
        return 0
    })

    return (
        <div style={{
            fontFamily: 'Inter, sans-serif',
            backgroundColor: '#ffffff', minHeight: '100vh'
        }}>
            {isComputing && (
              <div style={{
                position: 'fixed',
                top: 0, left: 0, right: 0,
                zIndex: 9999,
                height: '3px',
                backgroundColor: '#E2E8F0',
              }}>
                <div style={{
                  height: '100%',
                  backgroundColor: '#1A56DB',
                  borderRadius: '0 999px 999px 0',
                  width: ((computingStep + 1) / 
                    computingSteps.length * 100) + '%',
                  transition: 'width 0.18s ease',
                  boxShadow: '0 0 8px #1A56DB',
                }} />
              </div>
            )}

            <style>{`
                @keyframes pulse {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.3; }
                }
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>

            {/* TOP SEARCH BAR */}
            <section style={{
                backgroundColor: '#F8FAFC',
                borderBottom: '1px solid #E2E8F0',
                padding: '16px 24px'
            }}>
                <div style={{
                    maxWidth: '1200px', margin: '0 auto'
                }}>
                    {!isEditingSearch ? (
                        <div style={{
                            backgroundColor: '#fff', borderRadius: '12px',
                            padding: '14px 20px', border: '1px solid #E2E8F0',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                            display: 'flex', alignItems: 'center',
                            justifyContent: 'space-between', flexWrap: 'wrap',
                            gap: '12px'
                        }}>
                            <div style={{
                                display: 'flex', alignItems: 'center',
                                gap: '20px', flexWrap: 'wrap'
                            }}>
                                <div style={{
                                    display: 'flex', alignItems: 'center',
                                    gap: '8px'
                                }}>
                                    <MapPin size={18} color="#1A56DB" />
                                    <span style={{
                                        fontWeight: '800', fontSize: '16px',
                                        color: '#0F172A'
                                    }}>
                                        {searchFrom}
                                    </span>
                                    <ArrowRight size={16} color="#94A3B8" />
                                    <span style={{
                                        fontWeight: '800', fontSize: '16px',
                                        color: '#0F172A'
                                    }}>
                                        {searchTo}
                                    </span>
                                </div>
                                <div style={{
                                    display: 'flex', alignItems: 'center',
                                    gap: '6px'
                                }}>
                                    <Calendar size={16} color="#1A56DB" />
                                    <span style={{
                                        fontSize: '14px', fontWeight: '600',
                                        color: '#0F172A'
                                    }}>{formatDateDisplay(searchDate)}</span>
                                </div>
                                <div style={{
                                    display: 'flex', alignItems: 'center',
                                    gap: '6px'
                                }}>
                                    <Clock size={16} color="#1A56DB" />
                                    <span style={{
                                        fontSize: '14px', fontWeight: '600',
                                        color: '#0F172A'
                                    }}>{formatTimeDisplay(searchTime)}</span>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsEditingSearch(true)}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '6px',
                                    color: '#1A56DB', fontWeight: '600', fontSize: '14px',
                                    background: 'none', border: 'none', cursor: 'pointer'
                                }}
                            >
                                <Edit size={16} /> Edit Search
                            </button>
                        </div>
                    ) : (
                        <form
                            onSubmit={handleSearchSubmit}
                            style={{
                                backgroundColor: '#fff', borderRadius: '16px',
                                padding: '20px 24px', border: '1.5px solid #1A56DB',
                                boxShadow: '0 4px 16px rgba(26,86,219,0.08)',
                                display: 'flex', flexDirection: 'column', gap: '16px'
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Edit size={16} color="#1A56DB" />
                                    <span style={{ fontSize: '15px', fontWeight: '800', color: '#0F172A' }}>
                                        Edit Journey Details
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setIsEditingSearch(false)}
                                    style={{
                                        background: 'none', border: 'none', cursor: 'pointer',
                                        color: '#64748B', fontSize: '13px', fontWeight: '600'
                                    }}
                                >
                                    ✕ Close
                                </button>
                            </div>

                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                                gap: '14px', alignItems: 'end'
                            }}>
                                {/* FROM */}
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>
                                        From
                                    </label>
                                    <div style={{ position: 'relative' }}>
                                        <select
                                            value={searchFrom}
                                            onChange={(e) => handleFromChange(e.target.value)}
                                            style={{
                                                width: '100%', height: '42px', padding: '8px 32px 8px 12px',
                                                borderRadius: '10px', border: '1.5px solid #E2E8F0',
                                                backgroundColor: '#F8FAFC', color: '#0F172A',
                                                fontWeight: '700', fontSize: '14px', outline: 'none',
                                                appearance: 'none', cursor: 'pointer'
                                            }}
                                        >
                                            <option value="JUIT Waknaghat">JUIT Waknaghat</option>
                                            <option value="Shimla">Shimla</option>
                                        </select>
                                        <div style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#64748B', fontSize: '11px' }}>▼</div>
                                    </div>
                                </div>

                                {/* TO */}
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>
                                        To
                                    </label>
                                    <div style={{ position: 'relative' }}>
                                        <select
                                            value={searchTo}
                                            onChange={(e) => setSearchTo(e.target.value)}
                                            style={{
                                                width: '100%', height: '42px', padding: '8px 32px 8px 12px',
                                                borderRadius: '10px', border: '1.5px solid #E2E8F0',
                                                backgroundColor: '#F8FAFC', color: '#0F172A',
                                                fontWeight: '700', fontSize: '14px', outline: 'none',
                                                appearance: 'none', cursor: 'pointer'
                                            }}
                                        >
                                            {(DESTINATIONS_BY_ORIGIN[searchFrom] || DESTINATIONS_BY_ORIGIN['JUIT Waknaghat']).map(opt => (
                                                <option key={opt.value} value={opt.value}>
                                                    {opt.label}
                                                </option>
                                            ))}
                                        </select>
                                        <div style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#64748B', fontSize: '11px' }}>▼</div>
                                    </div>
                                </div>

                                {/* DATE */}
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>
                                        Departure Date
                                    </label>
                                    <input
                                        type="date"
                                        value={searchDate}
                                        onChange={(e) => {
                                            const newDate = e.target.value
                                            setSearchDate(newDate)
                                            if (setCtxDate) setCtxDate(newDate)
                                            try {
                                                const saved = localStorage.getItem('selectedRoute')
                                                if (saved) {
                                                    const parsed = JSON.parse(saved)
                                                    parsed.departureDate = newDate
                                                    localStorage.setItem('selectedRoute', JSON.stringify(parsed))
                                                }
                                            } catch (err) {}
                                        }}
                                        style={{
                                            width: '100%', height: '42px', padding: '8px 12px',
                                            borderRadius: '10px', border: '1.5px solid #E2E8F0',
                                            backgroundColor: '#F8FAFC', color: '#0F172A',
                                            fontWeight: '600', fontSize: '14px', outline: 'none',
                                            cursor: 'pointer'
                                        }}
                                    />
                                </div>

                                {/* TIME */}
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>
                                        Time
                                    </label>
                                    <input
                                        type="time"
                                        value={searchTime}
                                        onChange={(e) => {
                                            const newTime = e.target.value
                                            setSearchTime(newTime)
                                            if (setCtxTime) setCtxTime(newTime)
                                            try {
                                                const saved = localStorage.getItem('selectedRoute')
                                                if (saved) {
                                                    const parsed = JSON.parse(saved)
                                                    parsed.departureTime = newTime
                                                    localStorage.setItem('selectedRoute', JSON.stringify(parsed))
                                                }
                                            } catch (err) {}
                                        }}
                                        style={{
                                            width: '100%', height: '42px', padding: '8px 12px',
                                            borderRadius: '10px', border: '1.5px solid #E2E8F0',
                                            backgroundColor: '#F8FAFC', color: '#0F172A',
                                            fontWeight: '600', fontSize: '14px', outline: 'none',
                                            cursor: 'pointer'
                                        }}
                                    />
                                </div>

                                {/* BUTTONS */}
                                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                    <button
                                        type="submit"
                                        style={{
                                            height: '42px', flex: 1,
                                            backgroundColor: '#1A56DB', color: '#fff',
                                            padding: '0 20px', borderRadius: '10px',
                                            fontWeight: '700', fontSize: '14px',
                                            border: 'none', cursor: 'pointer',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                                            boxShadow: '0 1px 3px rgba(26,86,219,0.3)',
                                            transition: 'all 0.15s ease'
                                        }}
                                    >
                                        Search
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setIsEditingSearch(false)}
                                        style={{
                                            height: '42px',
                                            backgroundColor: '#F1F5F9', color: '#475569',
                                            padding: '0 14px', borderRadius: '10px',
                                            fontWeight: '600', fontSize: '14px',
                                            border: 'none', cursor: 'pointer'
                                        }}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        </form>
                    )}
                </div>
            </section>

            {/* MAIN CONTENT */}
            <div style={{
                maxWidth: '1200px', margin: '0 auto',
                padding: '32px 24px',
                display: 'grid', gridTemplateColumns: '280px minmax(0, 1fr)',
                gap: '32px', alignItems: 'start'
            }}>

                {/* LEFT SIDEBAR */}
                <aside style={{
                    backgroundColor: '#fff', borderRadius: '16px',
                    border: '1px solid #E2E8F0', padding: '24px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                    position: 'sticky', top: '80px'
                }}>
                    <div style={{
                        display: 'flex', justifyContent: 'space-between',
                        alignItems: 'center', marginBottom: '20px',
                        paddingBottom: '16px',
                        borderBottom: '1px solid #F1F5F9'
                    }}>
                        <div style={{
                            display: 'flex', alignItems: 'center',
                            gap: '8px'
                        }}>
                            <SlidersHorizontal size={18} color="#1A56DB" />
                            <span style={{
                                fontWeight: '800', fontSize: '16px',
                                color: '#0F172A'
                            }}>Filters</span>
                        </div>
                        <button
                            onClick={handleResetAll}
                            style={{
                                color: '#1A56DB', fontWeight: '600',
                                fontSize: '13px', background: 'none', border: 'none',
                                cursor: 'pointer'
                            }}
                        >
                            Reset all
                        </button>
                    </div>

                    {/* Transport Modes */}
                    <div style={{ marginBottom: '20px' }}>
                        <span style={{
                            fontSize: '11px', fontWeight: '700',
                            color: '#475569', textTransform: 'uppercase',
                            letterSpacing: '0.08em'
                        }}>Transport Modes</span>
                        <div style={{
                            display: 'flex', flexDirection: 'column',
                            gap: '10px', marginTop: '12px'
                        }}>
                            {[
                                { icon: Car, label: 'Cab', key: 'cab' },
                                { icon: Train, label: 'Train', key: 'train' },
                                { icon: Bus, label: 'Bus', key: 'bus' },
                                { icon: Landmark, label: 'Metro', key: 'metro' },
                                { icon: Plane, label: 'Flight', key: 'flight' },
                            ].map(({ icon: Icon, label, key }) => (
                                <label key={label} style={{
                                    display: 'flex', alignItems: 'center',
                                    gap: '10px', cursor: 'pointer'
                                }}>
                                    <input
                                        type="checkbox"
                                        checked={selectedModes[key]}
                                        onChange={(e) => setSelectedModes(prev => ({
                                            ...prev,
                                            [key]: e.target.checked
                                        }))}
                                        style={{
                                            accentColor: '#1A56DB', width: '16px',
                                            height: '16px', cursor: 'pointer'
                                        }}
                                    />
                                    <Icon size={16} color="#1A56DB" />
                                    <span style={{
                                        fontSize: '14px', fontWeight: '500',
                                        color: '#0F172A'
                                    }}>{label}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div style={{
                        height: '1px', backgroundColor: '#F1F5F9',
                        margin: '16px 0'
                    }} />

                    {/* Max Transfers */}
                    <div style={{ marginBottom: '20px' }}>
                        <span style={{
                            fontSize: '11px', fontWeight: '700',
                            color: '#475569', textTransform: 'uppercase',
                            letterSpacing: '0.08em'
                        }}>Max Transfers</span>
                        <div style={{
                            display: 'grid', gridTemplateColumns:
                                'repeat(3,1fr)', gap: '8px', marginTop: '12px'
                        }}>
                            {['Any', '1-2', 'Direct'].map((t) => {
                                const isSelected = maxTransfers === t
                                return (
                                    <button
                                        key={t}
                                        onClick={() => setMaxTransfers(t)}
                                        style={{
                                            padding: '8px', textAlign: 'center',
                                            borderRadius: '8px', fontSize: '13px',
                                            fontWeight: '600', cursor: 'pointer',
                                            border: isSelected
                                                ? 'none' : '1px solid #E2E8F0',
                                            backgroundColor: isSelected ? '#1A56DB' : '#fff',
                                            color: isSelected ? '#fff' : '#64748B',
                                            transition: 'all 0.15s ease'
                                        }}
                                    >
                                        {t}
                                    </button>
                                )
                            })}
                        </div>
                    </div>

                    <div style={{
                        height: '1px', backgroundColor: '#F1F5F9',
                        margin: '16px 0'
                    }} />

                    {/* Departure Time */}
                    <div style={{ marginBottom: '20px' }}>
                        <span style={{
                            fontSize: '11px', fontWeight: '700',
                            color: '#475569', textTransform: 'uppercase',
                            letterSpacing: '0.08em'
                        }}>Departure Time</span>
                        <div style={{
                            display: 'grid', gridTemplateColumns:
                                '1fr 1fr', gap: '8px', marginTop: '12px'
                        }}>
                            {[
                                {
                                    label: 'Early Morning', sub: 'Before 6 AM',
                                    key: 'Early Morning'
                                },
                                {
                                    label: 'Morning', sub: '6 AM - 12 PM',
                                    key: 'Morning'
                                },
                                {
                                    label: 'Afternoon', sub: '12 PM - 6 PM',
                                    key: 'Afternoon'
                                },
                                {
                                    label: 'Evening', sub: 'After 6 PM',
                                    key: 'Evening'
                                },
                            ].map(({ label, sub, key }) => {
                                const isActive = selectedDepartureTime === key
                                return (
                                    <div
                                        key={label}
                                        onClick={() => setSelectedDepartureTime(prev => prev === key ? null : key)}
                                        style={{
                                            padding: '10px', borderRadius: '8px',
                                            border: isActive
                                                ? '2px solid #1A56DB'
                                                : '1px solid #E2E8F0',
                                            backgroundColor: isActive ? '#EFF6FF' : '#fff',
                                            cursor: 'pointer',
                                            userSelect: 'none',
                                            transition: 'all 0.15s ease'
                                        }}
                                    >
                                        <div style={{
                                            fontSize: '12px', fontWeight: '700',
                                            color: isActive ? '#1A56DB' : '#0F172A'
                                        }}>
                                            {label}
                                        </div>
                                        <div style={{
                                            fontSize: '11px',
                                            color: isActive ? '#1A56DB' : '#94A3B8'
                                        }}>
                                            {sub}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>

                    <div style={{
                        height: '1px', backgroundColor: '#F1F5F9',
                        margin: '16px 0'
                    }} />

                    {/* Price Range */}
                    <div style={{ marginBottom: '20px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{
                                fontSize: '11px', fontWeight: '700',
                                color: '#475569', textTransform: 'uppercase',
                                letterSpacing: '0.08em'
                            }}>Price Range</span>
                            <span style={{
                                fontSize: '12px', fontWeight: '700',
                                color: '#1A56DB'
                            }}>
                                Up to ₹{Math.min(priceLimit, maxSliderPrice).toLocaleString('en-IN')}
                            </span>
                        </div>
                        <div style={{ marginTop: '16px', padding: '0 4px' }}>
                            <input
                                type="range"
                                min={500}
                                max={maxSliderPrice}
                                step={50}
                                value={Math.min(priceLimit, maxSliderPrice)}
                                onChange={(e) => setPriceLimit(Number(e.target.value))}
                                style={{
                                    width: '100%',
                                    accentColor: '#1A56DB',
                                    cursor: 'pointer'
                                }}
                            />
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between', marginTop: '10px'
                            }}>
                                <span style={{
                                    fontSize: '13px', fontWeight: '700',
                                    color: '#1A56DB'
                                }}>₹500</span>
                                <span style={{
                                    fontSize: '13px', fontWeight: '700',
                                    color: '#1A56DB'
                                }}>₹{maxSliderPrice.toLocaleString('en-IN')}</span>
                            </div>
                        </div>
                    </div>

                    {/* Student Pass */}
                    <div style={{
                        background: 'linear-gradient(135deg, #EFF6FF, #EEF2FF)',
                        borderRadius: '12px', padding: '16px',
                        border: '1px solid #BFDBFE', marginTop: '8px'
                    }}>
                        <div style={{
                            fontWeight: '700', fontSize: '13px',
                            color: '#1A56DB', marginBottom: '4px'
                        }}>
                            Student Pass Active
                        </div>
                        <div style={{
                            fontSize: '12px', color: '#475569',
                            lineHeight: '1.5'
                        }}>
                            Extra 15-25% off IRCTC & Metro legs auto-applied.
                        </div>
                    </div>
                </aside>

                {/* RESULTS */}
                <main style={{ minWidth: 0, width: '100%' }}>
                    {/* Header */}
                    <div style={{
                        display: 'flex', alignItems: 'center',
                        justifyContent: 'space-between', marginBottom: '24px',
                        flexWrap: 'wrap', gap: '12px'
                    }}>
                        <div>
                            <h1 style={{
                                fontSize: '22px', fontWeight: '800',
                                color: '#0F172A', margin: '0 0 4px'
                            }}>
                                {`${sortedJourneys.length} ${sortedJourneys.length === 1 ? 'journey' : 'journeys'} found for ${searchFrom} → ${searchTo}`}
                            </h1>
                            <div style={{
                                display: 'flex', alignItems: 'center',
                                gap: '6px'
                            }}>
                                <CheckCircle size={14} color="#22C55E" />
                                <span style={{ fontSize: '13px', color: '#64748B' }}>
                                    All connecting legs guaranteed
                                </span>
                            </div>
                        </div>
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            style={{
                                padding: '10px 16px', borderRadius: '10px',
                                border: '1px solid #E2E8F0', fontSize: '13px',
                                fontWeight: '600', color: '#0F172A',
                                backgroundColor: '#fff', cursor: 'pointer',
                                outline: 'none'
                            }}
                        >
                            <option value="recommended">Sort: Recommended</option>
                            <option value="cheapest">Cheapest First</option>
                            <option value="fastest">Fastest First</option>
                        </select>
                    </div>

                    {/* Journey Cards */}
                    <div style={{
                        display: 'flex', flexDirection: 'column',
                        gap: '20px', width: '100%', minWidth: 0
                    }}>
                        <div style={{
                            backgroundColor: '#0F172A',
                            borderRadius: '16px',
                            padding: '16px 20px',
                            marginBottom: '16px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: '12px',
                        }}>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center', gap: '8px'
                            }}>
                                <div style={{
                                    width: '8px', height: '8px',
                                    backgroundColor: '#22C55E',
                                    borderRadius: '50%',
                                    boxShadow: '0 0 6px #22C55E',
                                    animation: 'pulse 2s infinite',
                                }} />
                                <span style={{
                                    color: '#F8FAFC',
                                    fontSize: '13px', fontWeight: '700'
                                }}>
                                    {searchFrom} → {searchTo}
                                </span>
                            </div>

                            <div style={{
                                display: 'flex',
                                alignItems: 'center', gap: '20px',
                                flexWrap: 'wrap'
                            }}>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{
                                        color: '#22C55E',
                                        fontSize: '18px', fontWeight: '800'
                                    }}>
                                        {candidates.length}
                                    </div>
                                    <div style={{
                                        color: '#94A3B8',
                                        fontSize: '10px', fontWeight: '600',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.05em'
                                    }}>
                                        Routes Evaluated
                                    </div>
                                </div>

                                <div style={{
                                    width: '1px', height: '32px',
                                    backgroundColor: '#334155'
                                }} />

                                <div style={{ textAlign: 'center' }}>
                                    <div style={{
                                        color: '#60A5FA',
                                        fontSize: '18px', fontWeight: '800'
                                    }}>
                                        {selectedCorridor === 'juit' ? '21'
                                            : selectedCorridor === 'shimla_isbt'
                                                ? '23' : '15'}
                                    </div>
                                    <div style={{
                                        color: '#94A3B8',
                                        fontSize: '10px', fontWeight: '600',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.05em'
                                    }}>
                                        HRTC Services
                                    </div>
                                </div>

                                <div style={{
                                    width: '1px', height: '32px',
                                    backgroundColor: '#334155'
                                }} />

                                <div style={{ textAlign: 'center' }}>
                                    <div style={{
                                        color: '#F59E0B',
                                        fontSize: '18px', fontWeight: '800'
                                    }}>
                                        3
                                    </div>
                                    <div style={{
                                        color: '#94A3B8',
                                        fontSize: '10px', fontWeight: '600',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.05em'
                                    }}>
                                        SM Measures
                                    </div>
                                </div>

                                <div style={{
                                    width: '1px', height: '32px',
                                    backgroundColor: '#334155'
                                }} />

                                <div style={{ textAlign: 'center' }}>
                                    <div style={{
                                        color: '#A78BFA',
                                        fontSize: '18px', fontWeight: '800'
                                    }}>
                                        5
                                    </div>
                                    <div style={{
                                        color: '#94A3B8',
                                        fontSize: '10px', fontWeight: '600',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.05em'
                                    }}>
                                        Criteria
                                    </div>
                                </div>
                            </div>

                            <div style={{
                                fontSize: '11px',
                                color: '#64748B',
                                fontWeight: '600',
                            }}>
                                Modified TOPSIS · hrtcbustime.com
                            </div>
                        </div>

                        {sortedJourneys.length > 0 ? (
                            sortedJourneys.map((journey) => {
                                const isCompact = journey.legs.length >= 3
                                const { hasWarnings: cardHasWarnings, legWarnings } = getTimeWarnings(journey.legs, searchTime)

                                return (
                            <article key={journey.id} style={{
                                backgroundColor: '#fff', borderRadius: '16px',
                                padding: isCompact ? '20px' : '24px',
                                border: '1px solid #E2E8F0',
                                borderLeft: '4px solid ' + (cardHasWarnings ? '#EAB308' : journey.accentColor),
                                boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                                width: '100%',
                                maxWidth: '100%',
                                boxSizing: 'border-box',
                                overflow: 'hidden'
                            }}>
                                {/* Time Availability Warning Banner */}
                                {cardHasWarnings && (
                                    <div style={{
                                        backgroundColor: '#FEFCE8',
                                        border: '1px solid #FEF08A',
                                        borderRadius: '10px',
                                        padding: '10px 14px',
                                        marginBottom: '16px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        color: '#854D0E',
                                        fontSize: '13px',
                                        fontWeight: '600'
                                    }}>
                                        <span style={{ fontSize: '15px' }}>⚠️</span>
                                        <span>Some legs may not be available at your selected time. Verify before travelling.</span>
                                    </div>
                                )}

                                {/* Badges */}
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center', marginBottom: '20px',
                                    flexWrap: 'wrap', gap: '8px'
                                }}>
                                    <div style={{
                                        display: 'flex', gap: '8px',
                                        alignItems: 'center'
                                    }}>
                                        <span style={{
                                            padding: '4px 10px', borderRadius: '6px',
                                            fontSize: '12px', fontWeight: '700',
                                            backgroundColor: journey.badgeBg,
                                            color: journey.badgeColor
                                        }}>
                                            {journey.badge}
                                        </span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center' }}>
                                        <span style={{
                                            padding: '4px 10px', borderRadius: '6px',
                                            fontSize: '12px', fontWeight: '700',
                                            backgroundColor: journey.tagBg,
                                            color: journey.tagColor
                                        }}>
                                            {journey.tag}
                                        </span>
                                        <span style={{
                                            fontSize: '11px',
                                            fontWeight: '700',
                                            padding: '3px 10px',
                                            borderRadius: '999px',
                                            backgroundColor: journey.accentColor + '15',
                                            color: journey.accentColor,
                                            border: '1px solid ' + journey.accentColor + '40',
                                            marginLeft: '6px',
                                        }}>
                                            {computedRoutes[
                                                journey.id === 1 ? 'balanced'
                                                : journey.id === 2 ? 'cheapest'
                                                : journey.id === 3 ? 'comfort'
                                                : 'fastest'
                                            ]?.modes?.includes('flight') ? '✈ Flight'
                                            : computedRoutes[
                                                journey.id === 1 ? 'balanced'
                                                : journey.id === 2 ? 'cheapest'
                                                : journey.id === 3 ? 'comfort'
                                                : 'fastest'
                                            ]?.modes?.includes('train') ? '🚆 Train'
                                            : computedRoutes[
                                                journey.id === 1 ? 'balanced'
                                                : journey.id === 2 ? 'cheapest'
                                                : journey.id === 3 ? 'comfort'
                                                : 'fastest'
                                            ]?.modes?.includes('bus') ? '🚌 Bus'
                                            : '🚖 Cab'}
                                        </span>
                                    </div>
                                </div>

                                {/* Journey Path */}
                                <div style={{
                                    overflowX: 'auto',
                                    maxWidth: '100%',
                                    paddingBottom: '8px', marginBottom: '20px'
                                }}>
                                    <div style={{
                                        minWidth: '100%',
                                        width: 'max-content',
                                        display: 'flex',
                                        alignItems: 'flex-start',
                                        justifyContent: 'space-between',
                                        position: 'relative',
                                        padding: '8px 4px'
                                    }}>

                                        {/* Origin node */}
                                        <div style={{
                                            display: 'flex',
                                            flexDirection: 'column', alignItems: 'center',
                                            textAlign: 'center',
                                            minWidth: isCompact ? '80px' : '92px',
                                            maxWidth: '112px',
                                            padding: '0 6px',
                                            flexShrink: 0,
                                            zIndex: 1
                                        }}>
                                            <div style={{
                                                width: isCompact ? '32px' : '40px',
                                                height: isCompact ? '32px' : '40px',
                                                borderRadius: '999px', backgroundColor: '#F1F5F9',
                                                border: '1px solid #E2E8F0', display: 'flex',
                                                alignItems: 'center', justifyContent: 'center'
                                            }}>
                                                <MapPin size={isCompact ? 15 : 18} color="#1A56DB" />
                                            </div>
                                            <span style={{
                                                fontSize: isCompact ? '11px' : '12px', fontWeight: '800',
                                                color: '#0F172A', marginTop: '6px',
                                                lineHeight: '1.25'
                                            }}>
                                                {journey.legs[0].from}
                                            </span>
                                            <span style={{
                                                fontSize: isCompact ? '10px' : '11px',
                                                color: '#94A3B8',
                                                lineHeight: '1.25'
                                            }}>
                                                {journey.legs[0].fromSub}
                                            </span>
                                        </div>

                                        {journey.legs.map((leg, i) => {
                                            const prevLeg = journey.legs[i - 1]
                                            const nextLeg = journey.legs[i + 1]
                                            const legWarning = legWarnings[i]

                                            // Condition: Transfer indicator appears when two consecutive legs share the same hub with different modes
                                            const isSameHub = (
                                                (leg.fromNode === 'ndls' && leg.toNode === 'delhi_cp') ||
                                                (leg.fromNode === 'delhi_cp' && leg.toNode === 'ndls') ||
                                                (leg.from && leg.from.includes('Delhi') && (nextLeg?.from?.includes('Delhi') || journey.dest?.includes('Delhi')))
                                            )
                                            const prevMode = prevLeg?.rawMode
                                            const nextMode = nextLeg?.rawMode || leg.rawMode
                                            const hasDifferentModes = Boolean(prevMode && nextMode && prevMode !== nextMode)
                                            const isTransfer = isSameHub && (hasDifferentModes || (leg.fromNode === 'ndls' && leg.toNode === 'delhi_cp'))

                                            return (
                                            <div key={`step-${i}`} style={{
                                                display: 'flex', alignItems: 'flex-start',
                                                flex: '1 0 auto'
                                            }}>
                                                {/* Leg connector */}
                                                <div style={{
                                                    flex: '1 0 auto',
                                                    minWidth: isTransfer
                                                        ? (isCompact ? '136px' : '152px')
                                                        : (legWarning
                                                            ? (isCompact ? '178px' : '192px')
                                                            : (isCompact ? '122px' : '142px')),
                                                    display: 'flex', flexDirection: 'column',
                                                    alignItems: 'center', position: 'relative',
                                                    padding: '0 10px'
                                                }}>
                                                    <div style={{
                                                        position: 'absolute',
                                                        top: isCompact ? '16px' : '20px', left: 0, right: 0,
                                                        height: '2px',
                                                        borderTop: legWarning
                                                            ? '2px solid #DC2626'
                                                            : (isTransfer ? '2px dotted #94A3B8' : `2px solid ${leg.color}`),
                                                        zIndex: 0
                                                    }} />
                                                    {isTransfer ? (
                                                        <div
                                                            title="Transfer Connection"
                                                            style={{
                                                                zIndex: 1,
                                                                marginTop: isCompact ? '5px' : '8px',
                                                                backgroundColor: '#F8FAFC',
                                                                border: '1px solid #CBD5E1',
                                                                color: '#64748B',
                                                                padding: isCompact ? '2px 8px' : '3px 10px',
                                                                borderRadius: '999px',
                                                                fontSize: isCompact ? '9px' : '10px',
                                                                fontWeight: '600',
                                                                whiteSpace: 'nowrap',
                                                                boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
                                                                textAlign: 'center'
                                                            }}
                                                        >
                                                            Transfer · Walk ~5 min
                                                        </div>
                                                    ) : (
                                                        <>
                                                            <div
                                                                title={leg.mode}
                                                                style={{
                                                                    zIndex: 1, backgroundColor: leg.bg,
                                                                    marginTop: isCompact ? '5px' : '8px',
                                                                    border: `1px solid ${leg.color}30`,
                                                                    color: leg.color,
                                                                    padding: isCompact ? '2px 8px' : '3px 10px',
                                                                    borderRadius: '999px',
                                                                    fontSize: isCompact ? '10px' : '11px',
                                                                    fontWeight: '700', marginBottom: '4px',
                                                                    whiteSpace: 'nowrap',
                                                                    maxWidth: '185px',
                                                                    overflow: 'hidden',
                                                                    textOverflow: 'ellipsis'
                                                                }}
                                                            >
                                                                {leg.mode}
                                                            </div>
                                                            {legWarning && (
                                                                <div
                                                                    title={legWarning.warning}
                                                                    style={{
                                                                        zIndex: 1,
                                                                        backgroundColor: '#FEF2F2',
                                                                        border: '1px solid #FECACA',
                                                                        color: '#DC2626',
                                                                        padding: isCompact ? '1px 6px' : '2px 7px',
                                                                        borderRadius: '999px',
                                                                        fontSize: isCompact ? '9px' : '10px',
                                                                        fontWeight: '700',
                                                                        marginBottom: '4px',
                                                                        whiteSpace: 'nowrap',
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        gap: '3px'
                                                                    }}
                                                                >
                                                                    ⚠️ Limited/No service at this time
                                                                </div>
                                                            )}
                                                            <div style={{
                                                                fontSize: isCompact ? '10px' : '11px',
                                                                color: '#64748B', fontWeight: '600',
                                                                backgroundColor: '#fff',
                                                                padding: isCompact ? '1px 5px' : '2px 6px',
                                                                borderRadius: '4px', zIndex: 1,
                                                                whiteSpace: 'nowrap'
                                                            }}>
                                                                {leg.price} · {leg.time}
                                                            </div>
                                                        </>
                                                    )}
                                                </div>

                                                {/* Stop node */}
                                                <div style={{
                                                    display: 'flex', flexDirection: 'column',
                                                    alignItems: 'center', textAlign: 'center',
                                                    minWidth: isCompact ? '80px' : '92px',
                                                    maxWidth: '112px',
                                                    padding: '0 6px',
                                                    flexShrink: 0,
                                                    zIndex: 1
                                                }}>
                                                    <div style={{
                                                        width: isCompact ? '32px' : '40px',
                                                        height: isCompact ? '32px' : '40px',
                                                        borderRadius: '999px',
                                                        backgroundColor: '#F1F5F9',
                                                        border: '1px solid #E2E8F0',
                                                        display: 'flex', alignItems: 'center',
                                                        justifyContent: 'center'
                                                    }}>
                                                        <MapPin
                                                            size={isCompact ? 15 : 18}
                                                            color={i === journey.legs.length - 1 ? '#1A56DB' : '#64748B'}
                                                        />
                                                    </div>
                                                    {i === journey.legs.length - 1 ? (
                                                        <>
                                                            <div style={{
                                                                fontWeight: '800', color: '#0F172A',
                                                                fontSize: isCompact ? '11px' : '13px',
                                                                marginTop: '6px',
                                                                lineHeight: '1.25'
                                                            }}>
                                                                {journey.dest}
                                                            </div>
                                                            <div style={{
                                                                fontSize: isCompact ? '10px' : '11px',
                                                                color: '#94A3B8',
                                                                lineHeight: '1.25'
                                                            }}>
                                                                {journey.destSub}
                                                            </div>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <span style={{
                                                                fontSize: isCompact ? '10px' : '11px',
                                                                fontWeight: '800', color: '#0F172A',
                                                                marginTop: '6px',
                                                                lineHeight: '1.25'
                                                            }}>
                                                                {journey.legs[i + 1].from}
                                                            </span>
                                                            <span style={{
                                                                fontSize: isCompact ? '9px' : '10px',
                                                                color: '#94A3B8',
                                                                lineHeight: '1.25'
                                                            }}>
                                                                {journey.legs[i + 1].fromSub}
                                                            </span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        )})}
                                    </div>
                                </div>

                                {/* Bottom row */}
                                <div style={{
                                    display: 'flex', alignItems: 'center',
                                    justifyContent: 'space-between',
                                    paddingTop: '16px',
                                    borderTop: '1px solid #F1F5F9',
                                    flexWrap: 'wrap', gap: '12px'
                                }}>
                                    <div style={{
                                        display: 'flex', gap: '24px',
                                        alignItems: 'center', flexWrap: 'wrap'
                                    }}>
                                        {journey.departs && (
                                            <div style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '4px',
                                                fontSize: '13px',
                                                fontWeight: '700',
                                                color: '#1A56DB',
                                                backgroundColor: '#EFF6FF',
                                                padding: '4px 10px',
                                                borderRadius: '999px',
                                                border: '1px solid #BFDBFE',
                                            }}>
                                                <span>🕐</span>
                                                Departs {journey.departs}
                                            </div>
                                        )}
                                        <div style={{
                                            display: 'flex',
                                            alignItems: 'center', gap: '6px'
                                        }}>
                                            <Clock3 size={16} color="#94A3B8" />
                                            <span style={{
                                                fontSize: '14px',
                                                fontWeight: '700', color: '#0F172A'
                                            }}>
                                                {journey.duration}
                                            </span>
                                        </div>
                                        <div>
                                            <span style={{
                                                fontSize: '24px',
                                                fontWeight: '900', color: '#0EA5E9',
                                                letterSpacing: '-1px'
                                            }}>
                                                {journey.total}
                                            </span>
                                            <span style={{
                                                fontSize: '11px',
                                                color: '#94A3B8', marginLeft: '4px'
                                            }}>
                                                / person
                                            </span>
                                            <div style={{
                                              display: 'flex',
                                              alignItems: 'center',
                                              gap: '8px',
                                              padding: '6px 0',
                                            }}>
                                              <div style={{
                                                fontSize: '11px',
                                                fontWeight: '700',
                                                color: '#64748B',
                                                textTransform: 'uppercase',
                                                letterSpacing: '0.06em',
                                                whiteSpace: 'nowrap',
                                                flexShrink: 0,
                                              }}>
                                                Match score
                                              </div>
                                              <div style={{
                                                flex: 1,
                                                height: '6px',
                                                backgroundColor: '#E2E8F0',
                                                borderRadius: '999px',
                                                overflow: 'hidden',
                                                minWidth: '60px',
                                              }}>
                                                <div style={{
                                                  height: '100%',
                                                  width: (journey.topsisScore >= 0.99
                                                    ? 95
                                                    : Math.round(journey.topsisScore * 100)
                                                  ) + '%',
                                                  backgroundColor: journey.topsisScore >= 0.8
                                                    ? '#22C55E'
                                                    : journey.topsisScore >= 0.6
                                                    ? '#1A56DB'
                                                    : journey.topsisScore >= 0.5
                                                    ? '#F59E0B'
                                                    : '#94A3B8',
                                                  borderRadius: '999px',
                                                  transition: 'width 0.3s ease',
                                                }} />
                                              </div>
                                              <div style={{
                                                fontSize: '12px',
                                                fontWeight: '800',
                                                color: journey.topsisScore >= 0.8
                                                  ? '#22C55E'
                                                  : journey.topsisScore >= 0.6
                                                  ? '#1A56DB'
                                                  : journey.topsisScore >= 0.5
                                                  ? '#F59E0B'
                                                  : '#94A3B8',
                                                whiteSpace: 'nowrap',
                                                flexShrink: 0,
                                              }}>
                                                {journey.topsisScore >= 0.99
                                                  ? '95%'
                                                  : Math.round(journey.topsisScore * 100) + '%'
                                                }
                                              </div>
                                            </div>
                                        </div>
                                        <div style={{
                                            padding: '6px 12px', borderRadius: '999px',
                                            backgroundColor: '#F1F5F9', fontSize: '12px',
                                            fontWeight: '600', color: '#475569'
                                        }}>
                                            {journey.transfers}
                                        </div>
                                        {journey.savingsBadge && (
                                            <div style={{
                                                fontSize: '11px',
                                                fontWeight: '700',
                                                color: '#059669',
                                                backgroundColor: '#ECFDF5',
                                                border: '1px solid #A7F3D0',
                                                padding: '3px 10px',
                                                borderRadius: '999px',
                                                marginTop: '4px',
                                                display: 'inline-block',
                                            }}>
                                                {journey.savingsBadge}
                                            </div>
                                        )}
                                    </div>
                                    <button
                                        onClick={() => {
                                            const routeData = {
                                                label: journey.badge,
                                                total: journey.total,
                                                duration: journey.duration,
                                                topsisScore: journey.topsisScore,
                                                corridor: selectedCorridor,
                                                from: searchFrom,
                                                to: searchTo,
                                                dest: journey.dest,
                                                departureTime: searchTime,
                                                departureDate: searchDate,
                                                stops: journey.rawStops || (journey.rawLegs && journey.rawLegs.length > 0 ? [journey.rawLegs[0].from, ...journey.rawLegs.map(l => l.to)] : []),
                                                routeStops: journey.routeStops || [],
                                                fullLegs: (journey.rawLegs || []).map(leg => ({
                                                    id: leg.id,
                                                    mode: leg.mode,
                                                    operator: leg.operator,
                                                    from: leg.from || '',
                                                    to: leg.to || '',
                                                    cost: leg.cost || 0,
                                                    time: leg.time || 0,
                                                    serviceNo: leg.serviceNo || null,
                                                    departs: leg.departs || null,
                                                    arrives: leg.arrives || null,
                                                }))
                                            }
                                            if (setCtxDate) setCtxDate(searchDate)
                                            if (setCtxTime) setCtxTime(searchTime)
                                            localStorage.setItem('selectedRoute', JSON.stringify(routeData))
                                            navigate('/journey-builder', {
                                                state: {
                                                    ...routeData,
                                                    departureTime: searchTime,
                                                    departureDate: searchDate
                                                }
                                            })
                                        }}
                                        style={{
                                            backgroundColor: '#1A56DB', color: '#fff',
                                            padding: '12px 24px', borderRadius: '10px',
                                            fontWeight: '700', fontSize: '14px',
                                            border: 'none', cursor: 'pointer',
                                            display: 'flex', alignItems: 'center', gap: '8px'
                                        }}>
                                        View Details <ArrowRight size={16} />
                                    </button>
                                </div>
                            </article>
                                )
                            })
                    ) : (
                        <div style={{
                            backgroundColor: '#fff',
                            borderRadius: '16px',
                            border: '1px solid #E2E8F0',
                            padding: '56px 24px',
                            textAlign: 'center',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.06)'
                        }}>
                            <div style={{
                                width: '48px', height: '48px',
                                borderRadius: '50%', backgroundColor: '#EFF6FF',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                margin: '0 auto 16px', color: '#1A56DB'
                            }}>
                                <SlidersHorizontal size={24} />
                            </div>
                            <h3 style={{
                                fontSize: '18px', fontWeight: '800',
                                color: '#0F172A', margin: '0 0 8px'
                            }}>
                                No routes match your filters — try adjusting them
                            </h3>
                            <p style={{
                                fontSize: '14px', color: '#64748B',
                                margin: '0 0 20px'
                            }}>
                                Try enabling more transport modes or increasing your price range limit.
                            </p>
                            <button
                                onClick={handleResetAll}
                                style={{
                                    backgroundColor: '#1A56DB',
                                    color: '#fff',
                                    fontSize: '13px',
                                    fontWeight: '700',
                                    padding: '10px 22px',
                                    borderRadius: '10px',
                                    border: 'none',
                                    cursor: 'pointer',
                                    boxShadow: '0 1px 2px rgba(26,86,219,0.2)'
                                }}
                            >
                                Reset all filters
                            </button>
                        </div>
                    )}
                    </div>

                    {/* Pagination */}
                    <div style={{
                        textAlign: 'center', padding: '40px 0',
                        color: '#94A3B8', fontSize: '13px'
                    }}>
                        Showing {sortedJourneys.length} of {journeys.length} results
                    </div>
                </main>
            </div>
        </div>
    )
}

export default SearchResults