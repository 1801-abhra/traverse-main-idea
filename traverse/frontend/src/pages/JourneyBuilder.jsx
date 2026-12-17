import { useState, useEffect } from 'react'
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import {
    MapPin, Train, Car, Bus, ArrowRight,
    Clock, ChevronLeft, CheckCircle, Plane,
    FootprintsIcon, ChevronDown, ChevronUp
} from 'lucide-react'
import { useJourney, legOptions } from '../context/JourneyContext'
import { getLegAlternatives, findCandidateRoutesForCorridor, getTimeWarnings } from '../utils/routingEngine'

function JourneyBuilder(props = {}) {
    const navigate = useNavigate()
    const location = useLocation()
    const [searchParams] = useSearchParams()
    const { journey, updateLeg, totalCost, departureTime: ctxTime, departureDate: ctxDate } = useJourney() || {}
    const [routeStops, setRouteStops] = useState([])
    const [dynamicLegs, setDynamicLegs] = useState([])
    const [dynamicLegOptions, setDynamicLegOptions] = useState({})
    const [selectedRouteInfo, setSelectedRouteInfo] = useState(null)
    const [activeLegSelections, setActiveLegSelections] = useState({})
    const [expandedLegs, setExpandedLegs] = useState({})

    const propTime = props.departureTime || props.searchTime || props.travelTime || props.time || props.selectedTime
    const propDate = props.departureDate || props.searchDate || props.travelDate || props.date || props.selectedDate

    const queryTime = searchParams.get('time')
    const queryDate = searchParams.get('date')

    // Read directly from prop / query / context (search bar state) before stale location.state or selectedRoute
    const effectiveDepartureTime = propTime || queryTime || ctxTime || location.state?.departureTime || location.state?.time || '08:30'
    const effectiveDepartureDate = propDate || queryDate || ctxDate || location.state?.departureDate || location.state?.date || '2026-10-24'

    const parseTimeToMinutes = (timeStr) => {
        if (!timeStr || typeof timeStr !== 'string') return 8 * 60 + 30
        const str = timeStr.trim()
        const ampmMatch = str.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i)
        if (!ampmMatch) return 8 * 60 + 30
        let h = parseInt(ampmMatch[1], 10)
        const m = parseInt(ampmMatch[2], 10)
        const ampm = ampmMatch[3]?.toUpperCase()
        if (ampm === 'PM' && h < 12) h += 12
        if (ampm === 'AM' && h === 12) h = 0
        return h * 60 + m
    }

    const formatMinutesTo12 = (totalMinutes) => {
        const minsInDay = ((totalMinutes % (24 * 60)) + (24 * 60)) % (24 * 60)
        const h24 = Math.floor(minsInDay / 60)
        const m = minsInDay % 60
        const period = h24 >= 12 ? 'PM' : 'AM'
        const h12 = h24 % 12 || 12
        return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`
    }

    const formatMinutesToDuration = (mins) => {
        const h = Math.floor(mins / 60)
        const m = mins % 60
        if (h > 0) {
            return `${h}h ${m}m`
        }
        return `${m}m`
    }

    const formatDateDisplay = (dateStr) => {
        if (!dateStr) return 'Thu, 24 Oct'
        try {
            const [y, m, d] = dateStr.split('-').map(Number)
            if (!y || !m || !d) return dateStr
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

    const getDateAndTimeFromMinutes = (baseDateStr, totalMinutesFromMidnight) => {
        let y = 2026, m = 10, d = 24
        if (baseDateStr) {
            const parts = String(baseDateStr).split('-').map(Number)
            if (parts.length === 3 && !isNaN(parts[0])) {
                y = parts[0]
                m = parts[1]
                d = parts[2]
            }
        }

        const dayOffset = Math.floor(totalMinutesFromMidnight / (24 * 60))
        const minutesInDay = ((totalMinutesFromMidnight % (24 * 60)) + (24 * 60)) % (24 * 60)

        const dateObj = new Date(y, m - 1, d + dayOffset)

        const formattedDate = dateObj.toLocaleDateString('en-US', {
            weekday: 'short',
            day: 'numeric',
            month: 'short'
        })

        const h24 = Math.floor(minutesInDay / 60)
        const mins = minutesInDay % 60
        const period = h24 >= 12 ? 'PM' : 'AM'
        const h12 = h24 % 12 || 12
        const formattedTime = `${String(h12).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${period}`

        return {
            dateObj,
            formattedDate,
            formattedTime,
            dayOffset,
            isNextDay: dayOffset > 0,
            isoDate: `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(dateObj.getDate()).padStart(2, '0')}`
        }
    }

    const NODE_NAMES = {
        'juit': 'JUIT Campus',
        'waknaghat': 'Waknaghat Bus Stand',
        'solan': 'Solan Bus Stand',
        'chandigarh_isbt': 'Chandigarh ISBT 43',
        'chandigarh_railway': 'Chandigarh Railway Station',
        'chandigarh_airport': 'Chandigarh Airport (IXC)',
        'ndls': 'New Delhi Railway Station',
        'delhi_isbt': 'Delhi ISBT Kashmere Gate',
        'igi': 'IGI Airport T3',
        'delhi_cp': 'New Delhi',
        'rampur_bushahr': 'Rampur Bushahr Bus Stand',
        'narkanda': 'Narkanda Bus Stand',
        'shimla_isbt': 'Shimla ISBT Tutikandi',
        'shimla_railway': 'Shimla Railway Station',
        'kalka': 'Kalka Railway Station',
        'parwanoo': 'Parwanoo Bus Stand',
        'delhi_isbt_kashmere': 'Delhi ISBT Kashmere Gate',
        'jiit_noida': 'JIIT Noida (Sector 62)',
        'noida_sec62_metro': 'Noida Sec 62 Metro (Aqua Line)',
    }

    const formatStopName = (stop) => {
        if (!stop) return ''
        if (NODE_NAMES[stop]) return NODE_NAMES[stop]
        const clean = String(stop).trim()
        const lower = clean.toLowerCase()
        if (lower === 'jiit_noida' || lower === 'jiit noida' || lower === 'jiit noida (sector 62)') {
            return 'JIIT Noida (Sector 62)'
        }
        if (lower === 'juit' || lower === 'juit campus' || lower === 'juit waknaghat') {
            return 'JUIT Campus'
        }
        if (lower === 'delhi_cp' || lower === 'connaught place, new delhi' || lower === 'new delhi') {
            return 'New Delhi'
        }
        if (lower === 'delhi_isbt' || lower === 'delhi isbt kashmere gate') {
            return 'Delhi ISBT Kashmere Gate'
        }
        if (lower === 'rampur_bushahr' || lower === 'rampur bushahr') {
            return 'Rampur Bushahr Bus Stand'
        }
        if (lower === 'shimla_isbt' || lower === 'shimla isbt tutikandi') {
            return 'Shimla ISBT Tutikandi'
        }
        if (lower === 'chandigarh_isbt') return 'Chandigarh ISBT 43'
        if (lower === 'chandigarh_railway') return 'Chandigarh Railway Station'
        if (lower === 'waknaghat') return 'Waknaghat Bus Stand'

        const foundKey = Object.keys(NODE_NAMES).find(
            k => k.toLowerCase() === lower
        )
        if (foundKey) return NODE_NAMES[foundKey]
        return cleanDesc(clean)
    }

    const cleanDesc = (desc) => {
        if (!desc) return desc
        let result = String(desc)
        Object.entries(NODE_NAMES).forEach(([key, name]) => {
            result = result.replace(
                new RegExp('\\b' + key + '\\b', 'gi'), name
            )
        })
        result = result.replace(/jiit_noida/gi, 'JIIT Noida (Sector 62)')
        return result
    }

    const formatLegDesc = (fromNode, toNode) => {
        return `${formatStopName(fromNode)} → ${formatStopName(toNode)}`
    }

    useEffect(() => {
        const saved = localStorage.getItem('selectedRoute')
        let route = null
        if (saved) {
            try {
                route = JSON.parse(saved)
            } catch (e) {
                console.error('Route load error', e)
            }
        }

        // Determine corridor from route info or stops
        let corridor = route?.corridor
        if (!corridor) {
            if (route?.stops?.includes('jiit_noida') || route?.to === 'JIIT Noida' || route?.dest === 'JIIT Noida') {
                corridor = 'juit_jiit'
            } else if (route?.stops?.includes('rampur_bushahr') || route?.to === 'Rampur Bushahr' || route?.dest === 'Rampur Bushahr') {
                corridor = 'juit_rampur'
            } else if (route?.from === 'Shimla' || (route?.stops?.includes('shimla_isbt') && !route?.stops?.includes('juit'))) {
                corridor = 'shimla_isbt'
            } else {
                corridor = 'juit'
            }
        }

        let fullLegs = route?.fullLegs || []
        let stops = route?.stops || []

        // If no legs, do not fall back to JUIT->Delhi; fetch candidates for the selected corridor
        if (!fullLegs || fullLegs.length === 0) {
            const candidates = findCandidateRoutesForCorridor(corridor)
            if (candidates && candidates.length > 0) {
                fullLegs = candidates[0].legs
                stops = candidates[0].stops
                if (!route) {
                    route = {
                        label: 'Recommended',
                        total: '₹' + candidates[0].totalCost,
                        duration: Math.floor(candidates[0].totalTime / 60) + 'h ' + (candidates[0].totalTime % 60) + 'm',
                        corridor,
                        from: corridor === 'shimla_isbt' ? 'Shimla' : 'JUIT Waknaghat',
                        to: corridor === 'juit_jiit' ? 'JIIT Noida' : corridor === 'juit_rampur' ? 'Rampur Bushahr' : 'New Delhi',
                        stops,
                        fullLegs
                    }
                }
            }
        }

        // Ensure stops match legs
        if ((!stops || stops.length === 0) && fullLegs.length > 0) {
            stops = [fullLegs[0].from, ...fullLegs.map(l => l.to)]
        }

        if (route) {
            route.departureTime = effectiveDepartureTime
            route.departureDate = effectiveDepartureDate
        }

        setSelectedRouteInfo(route)
        setRouteStops(stops)

        // Process dynamic legs and alternative options
        if (fullLegs && fullLegs.length > 0) {
            const legs = fullLegs.map((leg, i) => ({
                key: 'leg' + (i + 1),
                mode: leg.mode,
                operator: leg.operator,
                from: leg.from,
                to: leg.to,
                cost: leg.cost,
                time: leg.time,
                desc: formatLegDesc(leg.from, leg.to),
                price: leg.cost,
                label: leg.operator,
                serviceNo: leg.serviceNo,
                departs: leg.departs,
                arrives: leg.arrives,
            }))
            setDynamicLegs(legs)

            const dynOpts = {}
            const initial = {}

            fullLegs.forEach((leg, i) => {
                const legKey = 'leg' + (i + 1)
                const realAlts = getLegAlternatives(leg.from, leg.to)

                if (realAlts.length > 0) {
                    dynOpts[legKey] = realAlts.map(alt => ({
                        key: alt.key || `${alt.mode}_${alt.operator}_${alt.cost}`,
                        label: alt.label + (alt.departs &&
                            alt.departs !== 'On demand' &&
                            alt.departs !== 'Multiple' &&
                            alt.departs !== 'Frequent'
                            ? ' · ' + alt.departs
                            : ''),
                        price: alt.price,
                        cost: alt.price,
                        time: alt.time,
                        desc: formatLegDesc(leg.from, leg.to),
                        mode: alt.mode,
                        operator: alt.operator,
                        serviceNo: alt.serviceNo,
                        departs: alt.departs,
                    }))
                } else {
                    dynOpts[legKey] = [{
                        key: leg.mode || `leg_${i}`,
                        label: leg.operator,
                        price: leg.cost,
                        cost: leg.cost,
                        time: leg.time,
                        desc: formatLegDesc(leg.from, leg.to),
                        mode: leg.mode,
                        operator: leg.operator,
                        serviceNo: leg.serviceNo,
                        departs: leg.departs,
                    }]
                }

                // Match active selection from real alternatives
                const opts = dynOpts[legKey]
                const matched = opts.find(o =>
                    (leg.serviceNo && o.serviceNo === leg.serviceNo) ||
                    (o.operator === leg.operator && o.cost === leg.cost) ||
                    (o.mode === leg.mode && o.cost === leg.cost)
                ) || opts[0]

                initial[legKey] = matched
                updateLeg(legKey, matched)
            })

            setDynamicLegOptions(dynOpts)
            setActiveLegSelections(initial)
        }
    }, [effectiveDepartureTime, effectiveDepartureDate, location.state, location.search])

    const dynamicTotal = Object.values(activeLegSelections)
        .reduce((sum, leg) => sum + (leg.price || 0), 0)

    const finalTotal = dynamicLegs.length > 0 && dynamicTotal > 0 ? dynamicTotal : totalCost

    const getIcon = (key) => {
        if (key === 'walk') return <FootprintsIcon size={20} color="#1A56DB" />
        if (key === 'flight') return <Plane size={20} color="#1A56DB" />
        if (key === 'train' || key === 'shatabdi' || key === 'vande') return <Train size={20} color="#1A56DB" />
        if (key === 'bus') return <Bus size={20} color="#1A56DB" />
        return <Car size={20} color="#1A56DB" />
    }

    const originName = routeStops[0]
        ? formatStopName(routeStops[0])
        : (selectedRouteInfo?.from || 'JUIT Campus')

    const destinationName = routeStops.length > 0
        ? formatStopName(routeStops[routeStops.length - 1])
        : (selectedRouteInfo?.to ? formatStopName(selectedRouteInfo.to) : 'New Delhi')

    const startMinutes = parseTimeToMinutes(effectiveDepartureTime)

    const baseRawLegs = dynamicLegs.length > 0
        ? dynamicLegs
        : [
            { key: 'leg1', mode: 'cab', operator: 'Cab', time: 30, price: 300, desc: 'JUIT → Waknaghat Bus Stand' },
            { key: 'leg2', mode: 'bus', operator: 'HRTC Ordinary Bus', time: 105, price: 300, desc: 'Waknaghat → Chandigarh Railway Station' },
            { key: 'leg3', mode: 'train', operator: 'Intercity Train', time: 330, price: 400, desc: 'Chandigarh → New Delhi' },
            { key: 'leg4', mode: 'cab', operator: 'Cab', time: 30, price: 300, desc: 'New Delhi Station → Destination' },
        ]

    let rollingMins = startMinutes

    const legs = baseRawLegs.map((rawLeg, i) => {
        const legKey = rawLeg.key || `leg${i + 1}`
        const opts = dynamicLegOptions[legKey] || (legOptions[legKey] ? legOptions[legKey] : [
            {
                key: rawLeg.mode,
                label: rawLeg.operator || rawLeg.mode,
                price: rawLeg.price ?? rawLeg.cost ?? 300,
                cost: rawLeg.price ?? rawLeg.cost ?? 300,
                time: rawLeg.time || 30,
                desc: rawLeg.desc
            }
        ])

        const currentSelectedOpt = activeLegSelections[legKey] || opts[0]
        const durationMins = Number(currentSelectedOpt?.time ?? rawLeg.time ?? 30) || 30

        // Leg 1 departure = user selected departure time
        // Leg 2+ departure = Leg (i-1) arrival + transfer time (default 15 min buffer)
        const transferMins = i === 0 ? 0 : (Number(rawLeg.transferTime || rawLeg.buffer) || 15)
        rollingMins += transferMins

        const depMins = rollingMins
        const arrMins = depMins + durationMins
        rollingMins = arrMins // advance rolling pointer for next leg

        const depInfo = getDateAndTimeFromMinutes(effectiveDepartureDate, depMins)
        const arrInfo = getDateAndTimeFromMinutes(effectiveDepartureDate, arrMins)

        return {
            ...rawLeg,
            key: legKey,
            options: opts,
            durationMins,
            duration: formatMinutesToDuration(durationMins),
            transferMins,
            departureMinutes: depMins,
            arrivalMinutes: arrMins,
            departure: depInfo.formattedTime,
            arrival: arrInfo.formattedTime,
            departureDate: depInfo.formattedDate,
            arrivalDate: arrInfo.formattedDate,
            isNextDayArrival: arrInfo.dayOffset > depInfo.dayOffset,
            dayOffset: arrInfo.dayOffset,
            mode: currentSelectedOpt?.mode || rawLeg.mode || 'cab',
            rawMode: currentSelectedOpt?.mode || rawLeg.mode || 'cab',
            time: durationMins,
            rawTime: durationMins,
            price: currentSelectedOpt?.price ?? rawLeg.price ?? rawLeg.cost ?? 300,
            cost: currentSelectedOpt?.price ?? rawLeg.price ?? rawLeg.cost ?? 300,
            desc: currentSelectedOpt?.desc || rawLeg.desc
        }
    })

    const finalArrivalInfo = getDateAndTimeFromMinutes(effectiveDepartureDate, rollingMins)
    const finalArrivalTime = finalArrivalInfo.formattedTime
    const finalArrivalDate = finalArrivalInfo.formattedDate
    const finalDayOffset = finalArrivalInfo.dayOffset

    const totalJourneyMinutes = rollingMins - startMinutes
    const formattedTotalDuration = formatMinutesToDuration(totalJourneyMinutes)

    const { hasWarnings, legWarnings } = getTimeWarnings(legs, effectiveDepartureTime)

    const nodes = routeStops.length > 0
        ? routeStops.map((stop, i) => {
            const isStart = i === 0
            const isEnd = i === routeStops.length - 1
            const legBefore = legs[i - 1]
            const legAfter = legs[i]

            let subText = 'Transfer Point'
            if (isStart) {
                subText = `Starting Point · Departs ${legs[0]?.departure || formatMinutesTo12(startMinutes)} (${legs[0]?.departureDate || formatDateDisplay(effectiveDepartureDate)})`
            } else if (isEnd) {
                subText = `Final Destination · Arrives ~${finalArrivalTime}${finalDayOffset > 0 ? ` (${finalArrivalDate} · +${finalDayOffset}d)` : ''}`
            } else {
                subText = legBefore && legAfter 
                    ? `Arrives ${legBefore.arrival}${legBefore.isNextDayArrival ? ' (+1d)' : ''} · ${legAfter.transferMins}m buffer · Departs ${legAfter.departure}`
                    : 'Transfer Point'
            }

            return {
                label: formatStopName(stop),
                sub: subText,
                color: isStart ? '#1A56DB'
                    : isEnd ? '#22C55E'
                    : '#0EA5E9',
                tag: isStart ? 'START'
                    : isEnd ? 'DESTINATION'
                    : 'CONNECTION'
            }
        })
        : [
            { 
                label: 'JUIT Campus', 
                sub: `Starting Point · Departs ${legs[0]?.departure || formatMinutesTo12(startMinutes)} (${legs[0]?.departureDate || formatDateDisplay(effectiveDepartureDate)})`, 
                color: '#1A56DB', 
                tag: 'START' 
            },
            { 
                label: 'Waknaghat Bus Stand', 
                sub: `Arrives ${legs[0]?.arrival || '09:00 AM'} · 15m buffer · Departs ${legs[1]?.departure || '09:15 AM'}`, 
                color: '#1A56DB', 
                tag: 'TRANSFER' 
            },
            { 
                label: 'Chandigarh Railway Station', 
                sub: `Arrives ${legs[1]?.arrival || '11:00 AM'} · 15m buffer · Departs ${legs[2]?.departure || '11:15 AM'}`, 
                color: '#0EA5E9', 
                tag: 'CONNECTION' 
            },
            { 
                label: 'New Delhi Railway Station', 
                sub: `Arrives ${legs[2]?.arrival || '04:45 PM'} · 15m buffer · Departs ${legs[3]?.departure || '05:00 PM'}`, 
                color: '#0EA5E9', 
                tag: 'LAST MILE' 
            },
            { 
                label: 'New Delhi', 
                sub: `Final Destination · Arrives ~${finalArrivalTime}${finalDayOffset > 0 ? ` (${finalArrivalDate})` : ''}`, 
                color: '#22C55E', 
                tag: 'DESTINATION' 
            },
        ]

    const toggleExpand = (legKey) => {
        setExpandedLegs(prev => ({
            ...prev,
            [legKey]: !prev[legKey]
        }))
    }

    return (
        <div style={{
            fontFamily: 'Inter, sans-serif',
            backgroundColor: '#ffffff', minHeight: '100vh',
            paddingBottom: '100px'
        }}>

            {/* TOP BAR */}
            <section style={{
                backgroundColor: '#EFF6FF',
                borderBottom: '1px solid #BFDBFE',
                padding: '16px 24px'
            }}>
                <div style={{
                    maxWidth: '900px', margin: '0 auto',
                    display: 'flex', alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap', gap: '16px'
                }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center', gap: '12px'
                    }}>
                        <div style={{
                            width: '44px', height: '44px',
                            backgroundColor: '#1A56DB', borderRadius: '12px',
                            display: 'flex', alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <MapPin size={22} color="#fff" />
                        </div>
                        <div>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center', gap: '8px',
                                fontSize: '18px', fontWeight: '800',
                                color: '#0F172A'
                            }}>
                                <span>{originName}</span>
                                <ArrowRight size={18} color="#94A3B8" />
                                <span>{destinationName}</span>
                            </div>
                            <div style={{
                                fontSize: '13px',
                                color: '#64748B'
                            }}>
                                {formatDateDisplay(effectiveDepartureDate)} · {formatMinutesTo12(startMinutes)} departure
                                {finalDayOffset > 0 && (
                                    <span style={{
                                        marginLeft: '8px',
                                        color: '#B45309',
                                        backgroundColor: '#FEF3C7',
                                        padding: '2px 8px',
                                        borderRadius: '4px',
                                        fontSize: '11px',
                                        fontWeight: '700'
                                    }}>
                                        Arrives {finalArrivalDate} (+{finalDayOffset}d)
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center', gap: '24px',
                        flexWrap: 'wrap'
                    }}>
                        <div>
                            <div style={{
                                fontSize: '32px',
                                fontWeight: '900', color: '#0EA5E9',
                                letterSpacing: '-1px'
                            }}>
                                ₹{finalTotal}
                            </div>
                            <div style={{
                                fontSize: '11px',
                                fontWeight: '700', color: '#94A3B8',
                                textTransform: 'uppercase'
                            }}>
                                Total
                            </div>
                        </div>
                        <div style={{
                            width: '1px', height: '40px',
                            backgroundColor: '#CBD5E1'
                        }} />
                        <div>
                            <div style={{
                                fontSize: '18px',
                                fontWeight: '700', color: '#0F172A'
                            }}>
                                {formattedTotalDuration || selectedRouteInfo?.duration || '~7h 30m'}
                            </div>
                            <div style={{
                                fontSize: '11px',
                                fontWeight: '700', color: '#94A3B8',
                                textTransform: 'uppercase'
                            }}>
                                Est. Duration
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CONTENT */}
            <div style={{
                maxWidth: '760px', margin: '0 auto',
                padding: '32px 24px'
            }}>

                {/* Breadcrumb */}
                <div style={{
                    display: 'flex', alignItems: 'center',
                    gap: '6px', fontSize: '13px', color: '#94A3B8',
                    marginBottom: '20px'
                }}>
                    <button onClick={() => navigate('/search')}
                        style={{
                            display: 'flex', alignItems: 'center',
                            gap: '4px', color: '#94A3B8', background: 'none',
                            border: 'none', cursor: 'pointer',
                            fontSize: '13px', fontWeight: '600'
                        }}>
                        <ChevronLeft size={16} /> Search Results
                    </button>
                    <span>/</span>
                    <span style={{ color: '#0F172A', fontWeight: '700' }}>
                        Journey Builder
                    </span>
                </div>

                {/* Title */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start', flexWrap: 'wrap',
                    gap: '12px', marginBottom: '32px'
                }}>
                    <div>
                        <h1 style={{
                            fontSize: '36px', fontWeight: '800',
                            color: '#0F172A', letterSpacing: '-1px',
                            margin: '0 0 4px'
                        }}>
                            Customise Your Journey
                        </h1>
                        {selectedRouteInfo && (
                            <div style={{
                                backgroundColor: '#DCFCE7',
                                borderRadius: '12px',
                                padding: '12px 16px',
                                marginBottom: '16px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                border: '1px solid #BBF7D0'
                            }}>
                                <span style={{
                                    fontSize: '13px',
                                    fontWeight: '700', color: '#16A34A'
                                }}>
                                    ✓ {selectedRouteInfo.label} Route Selected
                                </span>
                                <span style={{ fontSize: '13px', color: '#64748B' }}>
                                    {selectedRouteInfo.total} · {selectedRouteInfo.duration} · TOPSIS Score: {selectedRouteInfo.topsisScore?.toFixed(3)}
                                </span>
                            </div>
                        )}
                        <p style={{
                            fontSize: '15px', color: '#64748B',
                            margin: 0
                        }}>
                            Swap any leg — total updates instantly across
                            all pages
                        </p>
                    </div>
                    <div style={{
                        display: 'inline-flex',
                        alignItems: 'center', gap: '6px',
                        padding: '8px 14px', borderRadius: '999px',
                        backgroundColor: '#DCFCE7', color: '#166534',
                        fontSize: '12px', fontWeight: '700',
                        border: '1px solid #BBF7D0'
                    }}>
                        <CheckCircle size={14} />
                        Real-time cost updates
                    </div>
                </div>

                {/* Time Availability Warning Banner */}
                {hasWarnings && (
                    <div style={{
                        backgroundColor: '#FEFCE8',
                        border: '1px solid #FEF08A',
                        borderRadius: '12px',
                        padding: '14px 18px',
                        marginBottom: '24px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        color: '#854D0E',
                        fontSize: '14px',
                        fontWeight: '600',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
                    }}>
                        <span style={{ fontSize: '18px' }}>⚠️</span>
                        <div>
                            <div>Some legs may not be available at your selected departure time ({formatMinutesTo12(startMinutes)}).</div>
                            <div style={{ fontSize: '12px', fontWeight: '500', color: '#A16207', marginTop: '2px' }}>
                                Limited night service or metro closures may apply. Please review the highlighted legs below.
                            </div>
                        </div>
                    </div>
                )}

                {/* TIMELINE */}
                <div style={{
                    position: 'relative',
                    paddingLeft: '56px'
                }}>
                    <div style={{
                        position: 'absolute', left: '20px',
                        top: '24px', bottom: '24px', width: '4px',
                        background:
                            'linear-gradient(to bottom, #1A56DB, #0EA5E9, #22C55E)',
                        borderRadius: '4px'
                    }} />

                    {legs.map((leg, i) => {
                        const currentSelectedOpt = activeLegSelections[leg.key] || leg.options?.[0]
                        const isExpanded = !!expandedLegs[leg.key]
                        const hasAlternatives = leg.options && leg.options.length > 1
                        const legWarning = legWarnings[i]
                        const currentNode = nodes[i] || {
                            label: formatStopName(leg.from),
                            sub: i === 0 ? 'Starting Point' : 'Transfer Point',
                            color: i === 0 ? '#1A56DB' : '#0EA5E9',
                            tag: i === 0 ? 'START' : 'CONNECTION'
                        }

                        return (
                            <div key={`item-${leg.key || i}`}>
                                {/* NODE */}
                                <div key={`node-${i}`} style={{
                                    position: 'relative', marginBottom: '8px',
                                    paddingTop: '4px', paddingLeft: '20px'
                                }}>
                                    <div style={{
                                        position: 'absolute',
                                        left: '-36px', width: '44px', height: '44px',
                                        backgroundColor: currentNode.color,
                                        borderRadius: '999px', display: 'flex',
                                        alignItems: 'center', justifyContent: 'center',
                                        boxShadow: '0 0 0 4px #ffffff, 0 2px 8px rgba(0,0,0,0.12)',
                                        zIndex: 1
                                    }}>
                                        <MapPin size={20} color="#fff" />
                                    </div>
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center', gap: '8px',
                                        flexWrap: 'wrap', fontSize: '16px',
                                        fontWeight: '800', color: '#0F172A'
                                    }}>
                                        {currentNode.label}
                                        <span style={{
                                            display: 'inline-block',
                                            padding: '3px 10px', borderRadius: '999px',
                                            fontSize: '11px', fontWeight: '700',
                                            backgroundColor: i === 0 ? '#EFF6FF' : '#FFFBEB',
                                            color: i === 0 ? '#1A56DB' : '#D97706',
                                            border: `1px solid ${i === 0 ? '#BFDBFE' : '#FDE68A'}`
                                        }}>
                                            {currentNode.tag}
                                        </span>
                                    </div>
                                    <div style={{
                                        fontSize: '13px',
                                        color: '#94A3B8', marginTop: '2px'
                                    }}>
                                        {currentNode.sub}
                                    </div>
                                </div>

                                {/* LEG CARD */}
                                <div key={`leg-${i}`} style={{
                                    margin: '16px 0 24px',
                                    backgroundColor: '#fff', borderRadius: '16px',
                                    border: '1px solid #E2E8F0',
                                    borderLeft: legWarning ? '4px solid #DC2626' : '4px solid #1A56DB',
                                    padding: '20px',
                                    boxShadow: '0 1px 4px rgba(0,0,0,0.06)'
                                }}>
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'flex-start',
                                        flexWrap: 'wrap', gap: '16px'
                                    }}>

                                        {/* Left — current selection */}
                                        <div style={{
                                            display: 'flex',
                                            alignItems: 'flex-start', gap: '12px'
                                        }}>
                                            <div style={{
                                                width: '40px', height: '40px',
                                                borderRadius: '999px',
                                                backgroundColor: '#EFF6FF',
                                                display: 'flex', alignItems: 'center',
                                                justifyContent: 'center', flexShrink: 0
                                            }}>
                                                {getIcon(currentSelectedOpt?.mode || leg.mode || 'cab')}
                                            </div>
                                            <div>
                                                <div style={{
                                                    display: 'flex',
                                                    alignItems: 'center', gap: '8px',
                                                    flexWrap: 'wrap'
                                                }}>
                                                    <span style={{
                                                        fontSize: '16px',
                                                        fontWeight: '800', color: '#0F172A'
                                                    }}>
                                                        {currentSelectedOpt?.desc || leg.desc}
                                                    </span>
                                                    <span style={{
                                                        fontSize: '18px',
                                                        fontWeight: '900', color: '#0EA5E9'
                                                    }}>
                                                        ₹{currentSelectedOpt?.price ?? leg.price}
                                                    </span>
                                                </div>
                                                <div style={{
                                                    fontSize: '13px',
                                                    color: '#64748B', marginTop: '6px',
                                                    display: 'flex', alignItems: 'center',
                                                    gap: '8px', flexWrap: 'wrap'
                                                }}>
                                                    <span style={{
                                                        backgroundColor: legWarning ? '#FEF2F2' : '#EFF6FF',
                                                        color: legWarning ? '#DC2626' : '#1A56DB',
                                                        fontWeight: '700',
                                                        padding: '3px 10px',
                                                        borderRadius: '6px',
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        gap: '5px'
                                                    }}>
                                                        <Clock size={13} color={legWarning ? '#DC2626' : '#1A56DB'} />
                                                        <span>{leg.departure} → {leg.arrival}</span>
                                                        {leg.isNextDayArrival && (
                                                            <span style={{
                                                                fontSize: '10px',
                                                                backgroundColor: '#DC2626',
                                                                color: '#fff',
                                                                padding: '1px 5px',
                                                                borderRadius: '4px',
                                                                fontWeight: '800',
                                                                marginLeft: '4px'
                                                            }}>
                                                                Next Day ({leg.arrivalDate})
                                                            </span>
                                                        )}
                                                    </span>
                                                    <span>·</span>
                                                    <span style={{ fontWeight: '600', color: '#475569' }}>
                                                        {leg.duration}
                                                    </span>
                                                    {i > 0 && leg.transferMins > 0 && (
                                                        <>
                                                            <span>·</span>
                                                            <span style={{ color: '#059669', fontSize: '12px', fontWeight: '600' }}>
                                                                {leg.transferMins}m buffer
                                                            </span>
                                                        </>
                                                    )}
                                                    {currentSelectedOpt?.departs && currentSelectedOpt.departs !== 'On demand' && currentSelectedOpt.departs !== 'Multiple' && currentSelectedOpt.departs !== 'Frequent' && (
                                                        <>
                                                            <span>·</span>
                                                            <span style={{ color: '#64748B' }}>
                                                                Sched: {currentSelectedOpt.departs}
                                                            </span>
                                                        </>
                                                    )}
                                                </div>
                                                {legWarning && (
                                                    <div style={{
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        gap: '6px',
                                                        backgroundColor: '#FEF2F2',
                                                        border: '1px solid #FECACA',
                                                        color: '#DC2626',
                                                        padding: '3px 8px',
                                                        borderRadius: '999px',
                                                        fontSize: '11px',
                                                        fontWeight: '700',
                                                        marginTop: '6px'
                                                    }}>
                                                        <span>⚠️</span>
                                                        <span>{legWarning.warning}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Right — switch options */}
                                        <div style={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'flex-end', gap: '8px',
                                            flexShrink: 0, maxWidth: '420px'
                                        }}>
                                            <div style={{
                                                fontSize: '11px',
                                                fontWeight: '700', color: '#94A3B8',
                                                textTransform: 'uppercase',
                                                letterSpacing: '0.08em'
                                            }}>
                                                Service Option
                                            </div>

                                            {/* Currently selected option pill & switch button */}
                                            <div style={{
                                                display: 'flex', alignItems: 'center', gap: '8px',
                                                flexWrap: 'wrap', justifyContent: 'flex-end'
                                            }}>
                                                <div style={{
                                                    padding: '6px 12px',
                                                    borderRadius: '999px',
                                                    fontSize: '12px',
                                                    fontWeight: '700',
                                                    backgroundColor: '#1A56DB',
                                                    color: '#fff',
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '6px',
                                                    boxShadow: '0 1px 3px rgba(26,86,219,0.25)'
                                                }}>
                                                    <CheckCircle size={13} color="#fff" />
                                                    <span>{currentSelectedOpt?.label || leg.label}</span>
                                                    <span style={{ opacity: 0.9 }}>₹{currentSelectedOpt?.price ?? leg.price}</span>
                                                </div>

                                                {hasAlternatives && (
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleExpand(leg.key)}
                                                        style={{
                                                            padding: '6px 12px',
                                                            borderRadius: '999px',
                                                            fontSize: '12px',
                                                            fontWeight: '700',
                                                            backgroundColor: isExpanded ? '#EFF6FF' : '#F8FAFC',
                                                            color: '#1A56DB',
                                                            border: isExpanded ? '1.5px solid #1A56DB' : '1.5px solid #CBD5E1',
                                                            cursor: 'pointer',
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            gap: '4px',
                                                            transition: 'all 0.15s ease'
                                                        }}
                                                    >
                                                        {isExpanded ? 'Hide alternatives ▴' : 'Switch leg mode ▾'}
                                                    </button>
                                                )}
                                            </div>

                                            {/* Alternative options expanded only on click */}
                                            {isExpanded && hasAlternatives && (
                                                <div style={{
                                                    display: 'flex', gap: '6px',
                                                    flexWrap: 'wrap',
                                                    justifyContent: 'flex-end',
                                                    maxWidth: '420px',
                                                    padding: '10px 12px',
                                                    backgroundColor: '#F8FAFC',
                                                    borderRadius: '12px',
                                                    border: '1.5px solid #BFDBFE',
                                                    marginTop: '4px'
                                                }}>
                                                    <div style={{
                                                        width: '100%',
                                                        fontSize: '11px',
                                                        fontWeight: '700',
                                                        color: '#64748B',
                                                        textAlign: 'right',
                                                        marginBottom: '2px'
                                                    }}>
                                                        Select an alternative ({leg.options.length} options):
                                                    </div>
                                                    {leg.options.map(opt => {
                                                        const active = (currentSelectedOpt?.key === opt.key)
                                                        return (
                                                            <button
                                                                key={opt.key}
                                                                type="button"
                                                                onClick={() => {
                                                                    setActiveLegSelections(prev => ({
                                                                        ...prev,
                                                                        [leg.key]: opt
                                                                    }))
                                                                    updateLeg(leg.key, opt)
                                                                }}
                                                                style={{
                                                                    padding: '6px 10px',
                                                                    borderRadius: '999px',
                                                                    fontSize: '12px',
                                                                    fontWeight: '700',
                                                                    backgroundColor: active ? '#1A56DB' : '#fff',
                                                                    color: active ? '#fff' : '#475569',
                                                                    border: active ? '1.5px solid #1A56DB' : '1.5px solid #CBD5E1',
                                                                    cursor: 'pointer',
                                                                    display: 'inline-flex',
                                                                    alignItems: 'center',
                                                                    gap: '4px',
                                                                    transition: 'all 0.15s ease'
                                                                }}
                                                            >
                                                                {active && <CheckCircle size={12} color="#fff" />}
                                                                {opt.label} ₹{opt.price}
                                                            </button>
                                                        )
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )
                    })}

                    {/* FINAL DESTINATION NODE */}
                    <div style={{
                        position: 'relative',
                        marginBottom: '8px', paddingTop: '4px',
                        paddingLeft: '20px'
                    }}>
                        <div style={{
                            position: 'absolute',
                            left: '-36px', width: '44px', height: '44px',
                            backgroundColor: '#22C55E', borderRadius: '999px',
                            display: 'flex', alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 0 0 4px #ffffff, 0 2px 8px rgba(0,0,0,0.12)',
                            zIndex: 1
                        }}>
                            <MapPin size={20} color="#fff" />
                        </div>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center', gap: '8px',
                            fontSize: '16px', fontWeight: '800',
                            color: '#0F172A'
                        }}>
                            {destinationName}
                            <span style={{
                                display: 'inline-block',
                                padding: '3px 10px', borderRadius: '999px',
                                fontSize: '11px', fontWeight: '700',
                                backgroundColor: '#DCFCE7', color: '#166534',
                                border: '1px solid #BBF7D0'
                            }}>
                                DESTINATION
                            </span>
                        </div>
                        <div style={{
                            fontSize: '13px',
                            color: '#94A3B8', marginTop: '2px'
                        }}>
                            Final Destination · Estimated arrival: ~{finalArrivalTime}{finalDayOffset > 0 ? ` (${finalArrivalDate} · +${finalDayOffset}d)` : ''} ({formattedTotalDuration} total)
                        </div>
                    </div>

                    {/* STATS */}
                    <div style={{
                        backgroundColor: '#F8FAFC',
                        borderRadius: '16px', border: '1px solid #E2E8F0',
                        padding: '24px', marginTop: '32px'
                    }}>
                        <div style={{
                            fontSize: '11px', fontWeight: '700',
                            color: '#94A3B8', textTransform: 'uppercase',
                            letterSpacing: '0.08em', marginBottom: '16px'
                        }}>
                            Journey Summary
                        </div>
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(4,1fr)', gap: '16px'
                        }}>
                            {[
                                {
                                    label: 'Distance',
                                    value: selectedRouteInfo?.corridor === 'juit_rampur' ? '~160 km'
                                        : selectedRouteInfo?.corridor === 'juit_jiit' ? '~330 km'
                                        : selectedRouteInfo?.corridor === 'shimla_isbt' ? '~348 km'
                                        : '~310 km',
                                    sub: 'Approx'
                                },
                                {
                                    label: 'Duration',
                                    value: formattedTotalDuration || selectedRouteInfo?.duration || '~7h 30m',
                                    sub: 'Incl. buffer'
                                },
                                {
                                    label: 'Total Cost',
                                    value: `₹${finalTotal}`,
                                    sub: 'Updates live', highlight: true
                                },
                                {
                                    label: 'Transfers',
                                    value: `${legs.length > 1 ? legs.length - 1 : 0}`,
                                    sub: 'Legs'
                                },
                            ].map(({ label, value, sub, highlight }) => (
                                <div key={label} style={{
                                    borderRight: '1px solid #E2E8F0',
                                    paddingRight: '16px'
                                }}>
                                    <div style={{
                                        fontSize: '11px',
                                        color: '#94A3B8', marginBottom: '4px'
                                    }}>
                                        {label}
                                    </div>
                                    <div style={{
                                        fontSize: '22px',
                                        fontWeight: '800',
                                        color: highlight ? '#0EA5E9' : '#0F172A',
                                        marginBottom: '2px'
                                    }}>
                                        {value}
                                    </div>
                                    <div style={{
                                        fontSize: '12px',
                                        color: highlight ? '#22C55E' : '#94A3B8',
                                        fontWeight: highlight ? '700' : '400'
                                    }}>
                                        {sub}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* STICKY BOTTOM */}
            <div style={{
                position: 'fixed', bottom: 0,
                left: 0, right: 0, backgroundColor: '#fff',
                borderTop: '1px solid #E2E8F0',
                boxShadow: '0 -4px 20px rgba(0,0,0,0.06)',
                padding: '16px 24px', zIndex: 50
            }}>
                <div style={{
                    maxWidth: '900px', margin: '0 auto',
                    display: 'flex', alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap', gap: '12px'
                }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center', gap: '12px'
                    }}>
                        <div style={{
                            width: '44px', height: '44px',
                            backgroundColor: '#EFF6FF', borderRadius: '12px',
                            display: 'flex', alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <CheckCircle size={22} color="#1A56DB" />
                        </div>
                        <div>
                            <div>
                                <span style={{
                                    fontSize: '16px',
                                    fontWeight: '700', color: '#0F172A'
                                }}>
                                    Total:{' '}
                                </span>
                                <span style={{
                                    fontSize: '22px',
                                    fontWeight: '900', color: '#0EA5E9'
                                }}>
                                    ₹{finalTotal}
                                </span>
                                <span style={{
                                    fontSize: '14px',
                                    color: '#94A3B8', marginLeft: '8px'
                                }}>
                                    · {formattedTotalDuration || selectedRouteInfo?.duration || '~7h 30m'} · {legs.length > 1 ? legs.length - 1 : 0} transfers
                                </span>
                            </div>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center', gap: '4px',
                                marginTop: '2px'
                            }}>
                                <CheckCircle size={13} color="#22C55E" />
                                <span style={{
                                    fontSize: '12px',
                                    color: '#94A3B8'
                                }}>
                                    All legs combined into 1 booking
                                </span>
                            </div>
                        </div>
                    </div>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center', gap: '12px'
                    }}>
                        <button onClick={() => navigate('/search')}
                            style={{
                                fontSize: '14px', fontWeight: '600',
                                color: '#94A3B8', background: 'none',
                                border: 'none', cursor: 'pointer'
                            }}>
                            ← Back
                        </button>
                        <button
                            onClick={() => navigate('/order-summary')}
                            style={{
                                backgroundColor: '#1A56DB',
                                color: '#fff', padding: '14px 32px',
                                borderRadius: '12px', fontWeight: '700',
                                fontSize: '15px', border: 'none',
                                cursor: 'pointer', display: 'flex',
                                alignItems: 'center', gap: '8px',
                                boxShadow: '0 4px 16px rgba(26,86,219,0.3)'
                            }}>
                            Confirm Journey <ArrowRight size={18} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default JourneyBuilder