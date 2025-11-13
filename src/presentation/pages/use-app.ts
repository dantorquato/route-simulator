import { useCallback, useState } from 'react'

import { useConfig, useOrders, useRoutes, useRouteSelection, useSimulation } from '@/application/hooks'
import { TRoutingService } from '@/domain/entities/config.entity'
import { RouteRecord } from '@/domain/entities/route.entity'
import { ROUTING_SERVICE_LABELS } from '@/lib/constants'

type TabType = 'orders' | 'routes' | 'config'
type FeedbackIntent = 'info' | 'success' | 'error'

export function useApp() {
    const [tab, setTab] = useState<TabType>('orders')
    const [isLoadingCalculate, setIsLoadingCalculate] = useState(false)
    const [isLoadingResimulate, setIsLoadingResimulate] = useState(false)
    const { config } = useConfig()
    const { orders, importOrders, addOrder, removeOrders, clearOrders, generateOrders } = useOrders()
    const { routes, calculateRoute: calculateRoutes, resimulateRoute, clearAllRoutes } = useRoutes()
    const { selectedRoute, selectRoute, clearSelectedRoute, exportRoute } = useRouteSelection()
    const {
        nextRouteCountdown,
        isSimulating,
        isGeneratingOrders,
        startSimulation,
        stopSimulation,
        toggleOrderGeneration,
    } = useSimulation({
        orders,
        config,
        generateOrders,
        removeOrders,
        createRoutes: calculateRoutes,
    })

    const showFeedback = useCallback((message: string, intent: FeedbackIntent = 'info') => {
        const prefix = intent === 'error' ? 'Erro' : intent === 'success' ? 'Sucesso' : null
        // eslint-disable-next-line no-alert
        window.alert(prefix ? `${prefix}: ${message}` : message)
    }, [])

    const handleTabChange = useCallback(
        (newTab: TabType) => {
            setTab(newTab)
            if (newTab !== 'routes') {
                clearSelectedRoute()
            }
        },
        [clearSelectedRoute],
    )

    const handleImportOrders = useCallback(() => {
        const input = document.createElement('input')
        input.type = 'file'
        input.accept = '.json'
        input.onchange = (event: Event) => {
            const file = (event.target as HTMLInputElement).files?.[0]
            if (!file) return

            const reader = new FileReader()
            reader.onload = (e: ProgressEvent<FileReader>) => {
                try {
                    const json = JSON.parse(e.target?.result as string)
                    const ordersArray = Array.isArray(json) ? json : json.orders
                    if (!Array.isArray(ordersArray)) {
                        showFeedback(
                            'Invalid JSON format. Expected array or object with orders array.',
                            'error',
                        )
                        return
                    }

                    ordersArray.forEach((order: any) => {
                        addOrder(order.address.lat, order.address.lng)
                    })
                    showFeedback(`${ordersArray.length} orders imported successfully.`, 'success')
                } catch (error) {
                    const message = error instanceof Error ? error.message : 'Failed to parse JSON file.'
                    showFeedback(message, 'error')
                }
            }
            reader.readAsText(file)
        }
        input.click()
    }, [addOrder, showFeedback])

    const handleGenerateOrders = useCallback(() => {
        generateOrders(config.baseLocation, config.ordersPerInterval)
    }, [config.baseLocation, config.ordersPerInterval, generateOrders])

    const handleCalculateRoute = useCallback(async () => {
        if (orders.length === 0) {
            showFeedback('No pending orders to route.', 'info')
            return
        }

        setIsLoadingCalculate(true)
        try {
            const newRoutes = await calculateRoutes(orders, config)
            const routedOrderIds = newRoutes.flatMap(route => route.orders.map(o => o.id))

            if (routedOrderIds.length > 0) {
                removeOrders(routedOrderIds)
            }

            if (newRoutes.length > 0) {
                selectRoute(newRoutes[0])
                showFeedback('Route calculated successfully.', 'success')
            }
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Unable to calculate route.'
            showFeedback(message, 'error')
        } finally {
            setIsLoadingCalculate(false)
        }
    }, [calculateRoutes, config, orders, removeOrders, selectRoute, showFeedback])

    const handleStartSimulation = useCallback(() => {
        if (!isGeneratingOrders) {
            toggleOrderGeneration()
        }
        startSimulation(orders)
    }, [isGeneratingOrders, orders, startSimulation, toggleOrderGeneration])

    const handleStopSimulation = useCallback(() => {
        stopSimulation()
    }, [stopSimulation])

    const handleClearAll = useCallback(() => {
        // eslint-disable-next-line no-alert
        const confirmed = window.confirm('Remove all orders and routes?')
        if (!confirmed) return

        stopSimulation()
        clearOrders()
        clearAllRoutes()
        showFeedback('Orders and routes cleared.', 'success')
    }, [clearAllRoutes, clearOrders, showFeedback, stopSimulation])

    const handleResimulateRoute = useCallback(
        async (route: RouteRecord, service: TRoutingService) => {
            setIsLoadingResimulate(true)
            try {
                const newRoute = await resimulateRoute(route, service, config)
                selectRoute(newRoute)
                const label = ROUTING_SERVICE_LABELS[service]?.full ?? service
                showFeedback(`New route created with ${label}.`, 'success')
            } catch (error) {
                const message =
                    error instanceof Error
                        ? error.message
                        : 'Unable to re-run the route. Check the service credentials.'
                showFeedback(message, 'error')
            } finally {
                setIsLoadingResimulate(false)
            }
        },
        [config, resimulateRoute, selectRoute, showFeedback],
    )

    const handleExportRoute = useCallback(
        (route: RouteRecord) => {
            exportRoute(route)
        },
        [exportRoute],
    )

    return {
        tab,
        config,
        orders,
        routes,
        selectedRoute,
        isSimulating,
        isGeneratingOrders,
        nextRouteCountdown,
        isLoadingCalculate,
        isLoadingResimulate,
        handleTabChange,
        handleImportOrders,
        handleGenerateOrders,
        handleAddOrder: addOrder,
        handleToggleOrderGeneration: toggleOrderGeneration,
        handleRequestClearAll: handleClearAll,
        handleCalculateRoute,
        handleSelectRoute: selectRoute,
        handleClearSelectedRoute: clearSelectedRoute,
        handleExportRoute,
        handleResimulateRoute,
        handleStartSimulation,
        handleStopSimulation,
        clearAllRoutes,
    }
}
