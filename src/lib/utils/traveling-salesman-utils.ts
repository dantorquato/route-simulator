import calcBearing from '@turf/bearing'
import calcDistance from '@turf/distance'
import { point } from '@turf/helpers'

import { IPosition } from '@/domain/entities/order.entity'

type Location = number[]
export type TravelingConfig = {
    maxOrdersPerRoute: number
    maxDistanceBetweenOrders: number
    returnToBase: boolean
    originator: IPosition
    firstOriginator: boolean
    angleThresholdDeg?: number
}

function findRoute(orders: IPosition[], baseLocation: Location, configs: TravelingConfig): any[] {
    if (!orders || orders.length === 0) return []

    const basePoint = point(baseLocation)
    const distanceMap = new Map<number, number>()
    let nearest: IPosition | null = null
    let nearestDist = Infinity
    for (let i = 0; i < orders.length; i += 1) {
        const o = orders[i]
        const d = calcDistance(basePoint, point(o.location))
        distanceMap.set(o.id, d)
        if (d < nearestDist) {
            nearestDist = d
            nearest = o
        }
    }

    if (!nearest) return []

    const first = nearest
    const remaining = orders.filter(o => o.id !== first.id)
    const route: number[] = [first.id]
    let current = first
    let prevHeading = calcBearing(point(baseLocation), point(first.location))
    if (prevHeading < 0) prevHeading += 360

    function angularDiff(a: number, b: number) {
        let d = Math.abs(a - b)
        if (d > 180) d = 360 - d
        return d
    }

    while (remaining.length > 0) {
        const currPt = point(current.location)
        const candidates = remaining.map((cand, idx) => {
            let b = calcBearing(currPt, point(cand.location))
            if (b < 0) b += 360
            const diff = angularDiff(prevHeading, b)
            const dist = calcDistance(currPt, point(cand.location))
            return { idx, cand, bearing: b, diff, dist }
        })

        const threshold = configs.angleThresholdDeg ?? 45
        const closeByAngle = candidates.filter(c => c.diff <= threshold)

        let chosenIdxInRemaining: number
        if (closeByAngle.length > 0) {
            let best = closeByAngle[0]
            for (let i = 1; i < closeByAngle.length; i += 1) {
                if (closeByAngle[i].dist < best.dist) best = closeByAngle[i]
            }
            chosenIdxInRemaining = best.idx
        } else {
            let best = candidates[0]
            for (let i = 1; i < candidates.length; i += 1) {
                const c = candidates[i]
                if (c.dist < best.dist) best = c
                else if (c.dist === best.dist && c.diff < best.diff) best = c
            }
            chosenIdxInRemaining = best.idx
        }

        const next = remaining.splice(chosenIdxInRemaining, 1)[0]
        route.push(next.id)
        prevHeading = calcBearing(point(current.location), point(next.location))
        if (prevHeading < 0) prevHeading += 360
        current = next
    }

    // Reorder route to start with closest order and progress to farthest
    const routeOrdersMap = new Map(orders.map(o => [o.id, o]))
    const routeOrdersWithDist = route.map(id => ({
        id,
        dist: distanceMap.get(id) ?? 0,
    }))

    routeOrdersWithDist.sort((a, b) => a.dist - b.dist)

    return routeOrdersWithDist.map(item => item.id)
}

export { findRoute }
