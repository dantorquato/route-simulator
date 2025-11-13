import { RouteConfig } from '../entities/config.entity'
import { Order } from '../entities/order.entity'

export interface IRoutingRepository {
    calculateRoute(
        orders: Order[],
        config: {
            maxOrdersPerRoute: number
            returnToBase: boolean
            minTimeRoute: number
            maxDistanceBetweenOrders?: number
        },
    ): Promise<number[][]>
}

export interface RouteCalculationParams {
    orders: Order[]
    config: Pick<RouteConfig, 'maxOrdersPerRoute' | 'returnToBase' | 'minTimeRoute'>
}
