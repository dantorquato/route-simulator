import { useCallback, useRef } from 'react'

import { useAppDispatch, useAppSelector } from '@/application/store/hooks'
import { addRoute, clearRoutes, removeRoute } from '@/application/store/routes.slice'
import { RouteConfig, TRoutingService } from '@/domain/entities/config.entity'
import { Order } from '@/domain/entities/order.entity'
import { RouteRecord } from '@/domain/entities/route.entity'
import { RoutingServiceFactory } from '@/infrastructure/factories/routing-service.factory'
import { DEFAULT_ROUTE_LIMIT, OPENROUTE_MAX_VEHICLES, ROUTING_SERVICE_LIMITS } from '@/lib/constants'

const splitOrdersByCapacity = (orders: Order[], capacity: number): Order[][] => {
    if (orders.length === 0) {
        return []
    }

    if (capacity <= 0 || orders.length <= capacity) {
        return [orders]
    }

    const chunks: Order[][] = []

    for (let i = 0; i < orders.length; i += capacity) {
        const chunk = orders.slice(i, i + capacity)
        if (chunk.length > 0) {
            chunks.push(chunk)
        }
    }

    return chunks
}

const rebalanceRoutes = (routes: Order[][], maxOrdersPerRoute: number): Order[][] => {
    const totalOrders = routes.reduce((count, route) => count + route.length, 0)
    if (totalOrders === 0) {
        return []
    }

    if (totalOrders <= maxOrdersPerRoute) {
        return [routes.flat()]
    }

    const minRouteCount = Math.max(1, Math.ceil(totalOrders / maxOrdersPerRoute))
    const ordered = routes.flat()
    const balanced: Order[][] = []
    const baseSize = Math.floor(totalOrders / minRouteCount)
    let extra = totalOrders % minRouteCount
    let index = 0

    for (let i = 0; i < minRouteCount; i += 1) {
        let size = baseSize
        if (extra > 0) {
            size += 1
            extra -= 1
        }

        size = Math.min(size, maxOrdersPerRoute)
        const chunk = ordered.slice(index, index + size)
        balanced.push(chunk)
        index += size
    }

    if (index < ordered.length) {
        const remaining = ordered.slice(index)
        balanced[balanced.length - 1] = [...balanced[balanced.length - 1], ...remaining]
    }

    return balanced.filter(route => route.length > 0)
}

export function useRoutes() {
    const dispatch = useAppDispatch()
    const routes = useAppSelector(state => state.routes.items)
    const routeIdCounterRef = useRef(1)

    const cloneConfig = useCallback(
        (config: RouteConfig): RouteConfig => ({
            ...config,
            baseLocation: { ...config.baseLocation },
        }),
        [],
    )

    const buildRouteRecord = useCallback(
        (orders: Order[], config: RouteConfig): RouteRecord => ({
            id: routeIdCounterRef.current++,
            orders,
            createdAt: new Date().toISOString(),
            distance: Math.random() * 50 + 10,
            duration: Math.random() * 120 + 30,
            config: cloneConfig(config),
        }),
        [cloneConfig],
    )

    const calculateOrderedRoutes = useCallback(
        async (orders: Order[], config: RouteConfig): Promise<Order[][]> => {
            if (!orders || orders.length === 0) {
                return []
            }

            const service = RoutingServiceFactory.create(config.routingService, {
                baseLocation: [config.baseLocation.lng, config.baseLocation.lat],
                openrouteToken: config.openrouteToken,
                googleApiKey: config.googleMapsToken,
                mapboxToken: config.mapboxToken,
            })

            const routeParams = {
                maxOrdersPerRoute: config.maxOrdersPerRoute,
                returnToBase: config.returnToBase,
                minTimeRoute: config.minTimeRoute,
                maxDistanceBetweenOrders: config.maxDistanceBetweenOrders,
            }

            const routeIdGroups = await service.calculateRoute(orders, routeParams)
            const orderById = new Map(orders.map(order => [order.id, order]))

            const mappedRoutes = routeIdGroups
                .map(ids => {
                    return ids
                        .map(id => orderById.get(id))
                        .filter((order): order is Order => order !== undefined)
                })
                .filter(route => route.length > 0)

            return mappedRoutes
        },
        [],
    )

    const calculateRoute = useCallback(
        async (orders: Order[], config: RouteConfig): Promise<RouteRecord[]> => {
            if (orders.length === 0) {
                throw new Error('No orders available for routing.')
            }

            const serviceLimit = ROUTING_SERVICE_LIMITS[config.routingService] ?? DEFAULT_ROUTE_LIMIT
            const maxOrdersPerRoute = Math.max(1, Math.min(config.maxOrdersPerRoute, serviceLimit))

            let remainingOrders = [...orders]
            const createdRoutes: RouteRecord[] = []

            const sanitizedConfig: RouteConfig = {
                ...config,
                maxOrdersPerRoute,
            }

            const perRequestLimit =
                config.routingService === 'openroute'
                    ? Math.max(1, Math.min(serviceLimit, maxOrdersPerRoute * OPENROUTE_MAX_VEHICLES))
                    : serviceLimit

            while (remainingOrders.length > 0) {
                const batch = remainingOrders.slice(0, perRequestLimit)

                let orderedRoutes: Order[][] = []

                try {
                    orderedRoutes = await calculateOrderedRoutes(batch, sanitizedConfig)
                } catch (error) {
                    alert(`Error calculating routes: ${(error as Error).message}`)
                }

                if (orderedRoutes.length === 0) {
                    orderedRoutes = splitOrdersByCapacity(batch, maxOrdersPerRoute)
                }

                if (orderedRoutes.length === 0) {
                    break
                }

                const normalizedRoutes = orderedRoutes.flatMap(routeOrders =>
                    splitOrdersByCapacity(routeOrders, maxOrdersPerRoute),
                )
                const balancedRoutes = rebalanceRoutes(normalizedRoutes, maxOrdersPerRoute)

                const routedIds = new Set<number>()

                balancedRoutes.forEach(routeOrders => {
                    if (routeOrders.length === 0) {
                        return
                    }

                    const newRoute = buildRouteRecord(routeOrders, sanitizedConfig)
                    dispatch(addRoute(newRoute))
                    createdRoutes.push(newRoute)
                    routeOrders.forEach(order => routedIds.add(order.id))
                })

                if (routedIds.size === 0) {
                    break
                }

                remainingOrders = remainingOrders.filter(order => !routedIds.has(order.id))
            }

            if (createdRoutes.length === 0) {
                throw new Error('Unable to generate routes for the pending orders.')
            }

            return createdRoutes
        },
        [buildRouteRecord, calculateOrderedRoutes, dispatch],
    )

    const resimulateRoute = useCallback(
        async (route: RouteRecord, service: string, config: RouteConfig) => {
            const routeOrders = route.orders

            const tempConfig: RouteConfig = {
                ...config,
                routingService: service as TRoutingService,
            }

            const orderedRoutes = await calculateOrderedRoutes(routeOrders, tempConfig)
            const normalizedRoutes = orderedRoutes.flatMap(routeOrdersChunk =>
                splitOrdersByCapacity(routeOrdersChunk, tempConfig.maxOrdersPerRoute),
            )
            const balancedRoutes = rebalanceRoutes(normalizedRoutes, tempConfig.maxOrdersPerRoute)

            const nextRouteOrders = balancedRoutes.find(candidate => candidate.length > 0) ?? routeOrders
            const newRoute = buildRouteRecord(nextRouteOrders, tempConfig)
            const updatedRoute: RouteRecord = {
                ...newRoute,
                id: route.id,
                createdAt: route.createdAt,
            }

            dispatch(addRoute(updatedRoute))
            return updatedRoute
        },
        [buildRouteRecord, calculateOrderedRoutes, dispatch],
    )

    const deleteRoute = useCallback(
        (routeId: number) => {
            dispatch(removeRoute(routeId))
        },
        [dispatch],
    )

    const clearAllRoutes = useCallback(() => {
        dispatch(clearRoutes())
    }, [dispatch])

    const getPendingOrders = useCallback(
        (allOrders: Order[]) => {
            const pending = allOrders.filter(
                order => !routes.some(route => route.orders.some(o => o.id === order.id)),
            )

            return pending
        },
        [routes],
    )

    const getRoutedOrders = useCallback(
        (allOrders: Order[]) => {
            return allOrders.filter(order => routes.some(route => route.orders.some(o => o.id === order.id)))
        },
        [routes],
    )

    return {
        routes,
        calculateRoute,
        resimulateRoute,
        deleteRoute,
        clearAllRoutes,
        getPendingOrders,
        getRoutedOrders,
    }
}
