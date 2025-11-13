import { useCallback, useState } from 'react'

import { RouteRecord } from '@/domain/entities/route.entity'

export function useRouteSelection() {
    const [selectedRoute, setSelectedRoute] = useState<RouteRecord | null>(null)

    const selectRoute = useCallback((route: RouteRecord) => {
        setSelectedRoute(route)
    }, [])

    const clearSelectedRoute = useCallback(() => {
        setSelectedRoute(null)
    }, [])

    const exportRoute = useCallback((route: RouteRecord) => {
        const data = route.orders.map(o => ({
            id: o.id,
            merchant: o.merchant.name,
            address: o.address,
            distance: o.distance,
            date: o.date,
            priority: o.priority,
        }))

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `rota-${route.id}-${new Date().toISOString().split('T')[0]}.json`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        URL.revokeObjectURL(url)
    }, [])

    return {
        selectedRoute,
        selectRoute,
        clearSelectedRoute,
        exportRoute,
    }
}
