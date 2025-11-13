import { useCallback, useEffect, useRef, useState } from 'react'

import { RouteConfig } from '@/domain/entities/config.entity'
import { Order } from '@/domain/entities/order.entity'
import { RouteRecord } from '@/domain/entities/route.entity'
import { MIN_ORDER_GENERATION_INTERVAL_MS, SIMULATION_RECHECK_DELAY_MS } from '@/lib/constants'

import { useCountdown } from './use-countdown.hook'

type Params = {
    orders: Order[]
    config: RouteConfig
    generateOrders: (baseLocation: any, count: number, options?: any) => void
    removeOrders: (orderIds: number[]) => void
    createRoutes: (orders: Order[], config: RouteConfig) => Promise<RouteRecord[]>
}
export function useSimulation({ orders, config, generateOrders, removeOrders, createRoutes }: Params) {
    const routingIntervalRef = useRef<NodeJS.Timer>()
    const orderGenerationIntervalRef = useRef<NodeJS.Timer>()
    const recheckTimeoutRef = useRef<NodeJS.Timeout>()
    const ordersRef = useRef<Order[]>(orders)
    const isSimulatingRef = useRef(false)

    const [isSimulating, setIsSimulating] = useState(false)
    const [isGeneratingOrders, setIsGeneratingOrders] = useState(false)

    const { countdown: nextRouteCountdown, startCountdown, clearCountdown } = useCountdown()

    useEffect(() => {
        ordersRef.current = orders
    }, [orders])

    const createRoutesAutomatically = useCallback(async () => {
        if (!isSimulatingRef.current) {
            return
        }

        startCountdown(config.timer * 60000)

        const pendingOrders = ordersRef.current

        if (!pendingOrders || pendingOrders.length === 0) {
            clearTimeout(recheckTimeoutRef.current)
            recheckTimeoutRef.current = setTimeout(() => {
                if (isSimulatingRef.current) {
                    createRoutesAutomatically().catch(() => undefined)
                }
            }, SIMULATION_RECHECK_DELAY_MS)
            return
        }

        try {
            const generatedRoutes = await createRoutes(pendingOrders, config)
            const routedIds = generatedRoutes.flatMap(route => route.orders.map(o => o.id))

            if (routedIds.length > 0) {
                removeOrders(routedIds)
                ordersRef.current = ordersRef.current.filter(order => !routedIds.includes(order.id))
                clearTimeout(recheckTimeoutRef.current)
            }
        } catch (error) {
            clearTimeout(recheckTimeoutRef.current)
            recheckTimeoutRef.current = setTimeout(() => {
                if (isSimulatingRef.current) {
                    createRoutesAutomatically().catch(() => undefined)
                }
            }, SIMULATION_RECHECK_DELAY_MS)
        }
    }, [startCountdown, config, createRoutes, removeOrders])

    const startSimulation = useCallback(
        (orders: Order[]) => {
            ordersRef.current = orders
            clearInterval(routingIntervalRef.current)
            clearCountdown()

            if (orders.length === 0) {
                generateOrders(config.baseLocation, config.initialOrdersCount, {
                    priorityChance: 0.15,
                    satelliteChance: 0.1,
                    minutesBeforeProduction: 15,
                })
            }

            setIsSimulating(true)
            isSimulatingRef.current = true

            const routingIntervalMs = config.timer * 60000

            routingIntervalRef.current = setInterval(() => {
                createRoutesAutomatically().catch(() => undefined)
            }, routingIntervalMs)

            createRoutesAutomatically().catch(() => undefined)
        },
        [clearCountdown, config, createRoutesAutomatically, generateOrders],
    )

    const stopSimulation = useCallback(() => {
        clearInterval(routingIntervalRef.current)
        clearInterval(orderGenerationIntervalRef.current)
        clearTimeout(recheckTimeoutRef.current)
        clearCountdown()
        setIsSimulating(false)
        isSimulatingRef.current = false
        setIsGeneratingOrders(false)
    }, [clearCountdown])

    const toggleOrderGeneration = useCallback(() => {
        if (isGeneratingOrders) {
            clearInterval(orderGenerationIntervalRef.current)
            setIsGeneratingOrders(false)
        } else {
            const routingIntervalMs = config.timer * 60000
            const generationIntervalMs = Math.max(
                MIN_ORDER_GENERATION_INTERVAL_MS,
                Math.floor(routingIntervalMs * 0.5),
            )

            orderGenerationIntervalRef.current = setInterval(() => {
                generateOrders(config.baseLocation, config.ordersPerInterval, {
                    priorityChance: 0.2,
                    satelliteChance: 0.1,
                    minutesBeforeProduction: 12,
                })
            }, generationIntervalMs)

            setIsGeneratingOrders(true)
        }
    }, [config, generateOrders, isGeneratingOrders])

    useEffect(() => {
        return () => {
            clearInterval(routingIntervalRef.current)
            clearInterval(orderGenerationIntervalRef.current)
            clearTimeout(recheckTimeoutRef.current)
            clearCountdown()
        }
    }, [clearCountdown])

    return {
        nextRouteCountdown,
        isSimulating,
        isGeneratingOrders,
        startSimulation,
        stopSimulation,
        toggleOrderGeneration,
    }
}
