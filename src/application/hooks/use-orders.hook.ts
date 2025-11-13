import { useCallback, useState } from 'react'

import { MapLocation } from '@/domain/entities/config.entity'
import { Order } from '@/domain/entities/order.entity'
import { generateMockOrders } from '@/lib/utils/order-generator'

export function useOrders() {
    const [orders, setOrders] = useState<Order[]>([])

    const importOrders = useCallback((baseLocation: MapLocation, count: number) => {
        const generatedOrders = generateMockOrders(baseLocation, count)
        setOrders(prev => [...prev, ...generatedOrders])
    }, [])

    const addOrder = useCallback((lat: number, lng: number) => {
        const newOrder: Order = {
            id: Date.now(),
            isFake: false,
            originator: false,
            address: { lat, lng },
            distance: 0,
            date: new Date().toISOString(),
            priority: 1,
            merchant: {
                name: 'Manual Order',
                isSatellite: false,
            },
        }
        setOrders(prev => [...prev, newOrder])
    }, [])

    const removeOrders = useCallback((orderIds: number[]) => {
        setOrders(prev => prev.filter(o => !orderIds.includes(o.id)))
    }, [])

    const clearOrders = useCallback(() => {
        setOrders([])
    }, [])

    const generateOrders = useCallback(
        (
            baseLocation: MapLocation,
            count: number,
            options?: { priorityChance?: number; satelliteChance?: number; minutesBeforeProduction?: number },
        ) => {
            const generatedOrders = generateMockOrders(baseLocation, count, options)
            setOrders(prev => [...prev, ...generatedOrders])
        },
        [],
    )

    return {
        orders,
        importOrders,
        addOrder,
        removeOrders,
        clearOrders,
        generateOrders,
    }
}
