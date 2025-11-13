import { IPosition, Order } from '@/domain/entities/order.entity'
import { IRoutingRepository } from '@/domain/repositories/routing.repository'
import { findRoute } from '@/lib/utils/traveling-salesman-utils'

export class TravelingSalesmanService implements IRoutingRepository {
    private baseLocation: [number, number]

    constructor(baseLocation: [number, number] = [-38.5027509, -3.7438823]) {
        this.baseLocation = baseLocation
    }

    async calculateRoute(
        orders: Order[],
        config: {
            maxOrdersPerRoute: number
            returnToBase: boolean
            minTimeRoute: number
            maxDistanceBetweenOrders?: number
        },
    ): Promise<number[][]> {
        if (orders.length === 0) return []
        if (orders.length === 1) return [[orders[0].id]]

        const positions = TravelingSalesmanService._convertOrdersToPositions(orders)
        const originator = TravelingSalesmanService._findOriginatorPosition(orders, positions)

        const routeConfig = {
            maxOrdersPerRoute: config.maxOrdersPerRoute,
            maxDistanceBetweenOrders: config.maxDistanceBetweenOrders || 999,
            returnToBase: config.returnToBase,
            originator,
            firstOriginator: true,
            timeoutMs: 5000,
        }

        const routeIds = findRoute(positions, this.baseLocation, routeConfig)

        return routeIds.length > 0 ? [routeIds] : []
    }

    private static _convertOrdersToPositions(orders: Order[]): IPosition[] {
        return orders.map(order => ({
            id: order.id,
            location: [order.address.lng, order.address.lat],
            angle: 0,
            distance: 0,
            score: 0,
        }))
    }

    private static _findOriginatorPosition(orders: Order[], positions: IPosition[]): IPosition {
        const originatorIndex = orders.findIndex(o => o.priority === 100)
        return originatorIndex >= 0 ? positions[originatorIndex] : positions[0]
    }
}
