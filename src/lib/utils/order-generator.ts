import { subMinutes } from 'date-fns'

import { MapLocation } from '@/domain/entities/config.entity'
import { Order } from '@/domain/entities/order.entity'
import { DISTRIBUTION_RADIUS_KM, INITIAL_ORDER_ID, MERCHANT_NAMES } from '@/lib/constants'

let orderIdCounter = INITIAL_ORDER_ID

function randomBetween(min: number, max: number): number {
    return Math.random() * (max - min) + min
}

function generateRandomLocation(baseLocation: MapLocation): { lat: number; lng: number } {
    const latDegreePerKm = 1 / 111.32
    const lngDegreePerKm = 1 / (111.32 * Math.cos((baseLocation.lat * Math.PI) / 180))

    const angle = Math.random() * 2 * Math.PI

    const u1 = Math.random()
    const u2 = Math.random()
    const gaussianRandom = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2)

    const radius = Math.abs(gaussianRandom) * (DISTRIBUTION_RADIUS_KM / 2)

    const latOffset = radius * Math.cos(angle) * latDegreePerKm
    const lngOffset = radius * Math.sin(angle) * lngDegreePerKm

    return {
        lat: baseLocation.lat + latOffset,
        lng: baseLocation.lng + lngOffset,
    }
}

export function generateMockOrder(
    baseLocation: MapLocation,
    options?: {
        priorityChance?: number
        satelliteChance?: number
        minutesBeforeProduction?: number
    },
): Order {
    const { priorityChance = 0.2, satelliteChance = 0.1, minutesBeforeProduction = 7 } = options || {}

    const location = generateRandomLocation(baseLocation)
    const isPriority = Math.random() < priorityChance
    const isSatellite = Math.random() < satelliteChance

    const productionMinutes = Math.floor(randomBetween(5, minutesBeforeProduction))

    const order: Order = {
        id: orderIdCounter++,
        isFake: false,
        originator: false,
        address: {
            lat: location.lat,
            lng: location.lng,
        },
        date: subMinutes(new Date(), productionMinutes).toISOString(),
        distance: calculateDistance(location, baseLocation),
        priority: isPriority ? 100 : undefined,
        merchant: {
            isSatellite,
            name: MERCHANT_NAMES[Math.floor(Math.random() * MERCHANT_NAMES.length)],
        },
    }

    return order
}

export function generateMockOrders(
    baseLocation: MapLocation,
    count: number,
    options?: Parameters<typeof generateMockOrder>[1],
): Order[] {
    return Array.from({ length: count }, () => generateMockOrder(baseLocation, options))
}

function calculateDistance(
    point1: { lat: number; lng: number },
    point2: { lat: number; lng: number },
): number {
    const R = 6371
    const dLat = ((point2.lat - point1.lat) * Math.PI) / 180
    const dLng = ((point2.lng - point1.lng) * Math.PI) / 180

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((point1.lat * Math.PI) / 180) *
            Math.cos((point2.lat * Math.PI) / 180) *
            Math.sin(dLng / 2) *
            Math.sin(dLng / 2)

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
}

export function resetOrderIdCounter(startFrom: number = INITIAL_ORDER_ID): void {
    orderIdCounter = startFrom
}
