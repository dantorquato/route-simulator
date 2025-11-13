import { RouteConfig } from './config.entity'
import { Order } from './order.entity'

export interface RouteRecord {
    id: number
    orders: Order[]
    createdAt: string
    distance: number
    duration: number
    config: RouteConfig
}
