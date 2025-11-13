import { Order } from '@/domain/entities/order.entity'
import { IRoutingRepository } from '@/domain/repositories/routing.repository'
import { IMapboxOptimizationRequest } from '@/types/mapbox-optimization-request'
import {
    IMapboxOptimizationResponse,
    IMapboxOptimizationSubmission,
} from '@/types/mapbox-optimization-response'

export class MapboxOptimizationService implements IRoutingRepository {
    private token: string

    private baseLocation: [number, number]

    constructor(token: string, baseLocation: [number, number] = [-38.5027509, -3.7438823]) {
        this.token = token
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
        if (!this.token) {
            throw new Error('Mapbox token is not configured.')
        }

        if (orders.length === 0) return []
        if (orders.length === 1) return [[orders[0].id]]

        try {
            const requestBody = this.buildRequestBody(orders, config)
            const jobId = await this.submitOptimization(requestBody)
            const response = await this.pollForResult(jobId)
            const routeIds = MapboxOptimizationService.extractOptimizedRoute(response, orders)

            return routeIds.length > 0 ? routeIds : []
        } catch (error) {
            if (error instanceof Error) {
                throw error
            }
            throw new Error('Failed to calculate route with Mapbox.')
        }
    }

    private buildRequestBody(
        orders: Order[],
        config: { maxOrdersPerRoute: number; returnToBase: boolean; maxDistanceBetweenOrders?: number },
    ): IMapboxOptimizationRequest {
        const warehouseName = 'warehouse'

        const locations: IMapboxOptimizationRequest['locations'] = [
            {
                name: warehouseName,
                coordinates: this.baseLocation,
            },
            ...orders.map(order => ({
                name: `order-${order.id}`,
                coordinates: [order.address.lng, order.address.lat] as [number, number],
            })),
        ]

        const vehicle: IMapboxOptimizationRequest['vehicles'][0] = {
            name: 'bike-1',
            routing_profile: 'mapbox/driving',
            start_location: warehouseName,
            end_location: config.returnToBase ? warehouseName : undefined,
            capacities: { items: config.maxOrdersPerRoute },
        }

        const services: IMapboxOptimizationRequest['services'] = orders.map(order => ({
            name: `service-${order.id}`,
            location: `order-${order.id}`,
            duration: 60,
        }))

        return {
            version: 1,
            locations,
            vehicles: [vehicle],
            services,
        }
    }

    private async submitOptimization(body: IMapboxOptimizationRequest): Promise<string> {
        const url = `https://api.mapbox.com/optimized-trips/v2?access_token=${this.token}`

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        })

        if (!response.ok) {
            throw new Error(`Mapbox submission error: ${response.statusText}`)
        }

        const result: IMapboxOptimizationSubmission = await response.json()

        if (!result.id) {
            throw new Error('Mapbox did not return a job ID.')
        }

        return result.id
    }

    private async pollForResult(jobId: string): Promise<IMapboxOptimizationResponse> {
        const maxAttempts = 30
        const delayMs = 2000

        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            const url = `https://api.mapbox.com/optimized-trips/v2/${jobId}?access_token=${this.token}`

            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            })

            if (response.status === 200) {
                return await response.json()
            }

            if (response.status !== 202) {
                throw new Error(`Mapbox polling error: ${response.statusText}`)
            }

            await new Promise(resolve => setTimeout(resolve, delayMs))
        }

        throw new Error('Mapbox optimization timeout.')
    }

    private static extractOptimizedRoute(data: IMapboxOptimizationResponse, orders: Order[]): number[][] {
        if (!data.routes || data.routes.length === 0) {
            return [orders.map(o => o.id)]
        }

        const routes: number[][] = []

        data.routes.forEach(route => {
            const orderIds: number[] = []

            route.stops.forEach(stop => {
                if (stop.type === 'service' && stop.services) {
                    stop.services.forEach(serviceName => {
                        const match = serviceName.match(/^service-(\d+)$/)
                        if (match) {
                            orderIds.push(parseInt(match[1], 10))
                        }
                    })
                }
            })

            if (orderIds.length > 0) {
                routes.push(orderIds)
            }
        })

        return routes.length > 0 ? routes : [orders.map(o => o.id)]
    }
}
