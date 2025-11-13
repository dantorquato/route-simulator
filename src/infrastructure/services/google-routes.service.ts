import { Order } from '@/domain/entities/order.entity'
import { IRoutingRepository } from '@/domain/repositories/routing.repository'
import {
    IGoogleRouteOptimizationRequest,
    IGoogleRouteOptimizationResponse,
} from '@/types/google-route-optimization'

export class GoogleRoutesService implements IRoutingRepository {
    private readonly apiKey: string

    private readonly baseLocation: [number, number]

    constructor(apiKey: string, baseLocation: [number, number] = [-38.5027509, -3.7438823]) {
        this.apiKey = apiKey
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
        if (!this.apiKey) {
            throw new Error('Google Routes API key is not configured.')
        }

        if (orders.length === 0) return []
        if (orders.length === 1) return [[orders[0].id]]

        try {
            const requestBody = this.buildRequestBody(orders, config)
            const response = await this.makeApiRequest(requestBody)
            const routeIds = GoogleRoutesService.extractOptimizedRoutes(response, orders)

            return routeIds.length > 0 ? routeIds : []
        } catch (error) {
            if (error instanceof Error) {
                throw error
            }
            throw new Error('Failed to calculate route with Google Routes.')
        }
    }

    private buildRequestBody(
        orders: Order[],
        config: { maxOrdersPerRoute: number; returnToBase: boolean; maxDistanceBetweenOrders?: number },
    ): IGoogleRouteOptimizationRequest {
        const shipments: IGoogleRouteOptimizationRequest['model']['shipments'] = orders.map(order => ({
            deliveries: [
                {
                    arrival_location: {
                        lat_lng: {
                            latitude: order.address.lat,
                            longitude: order.address.lng,
                        },
                    },
                    duration: '60s',
                },
            ],
            load_demands: {
                items: { amount: '1' },
            },
            label: `order-${order.id}`,
        }))

        const vehicle: IGoogleRouteOptimizationRequest['model']['vehicles'][0] = {
            start_location: {
                lat_lng: {
                    latitude: this.baseLocation[1],
                    longitude: this.baseLocation[0],
                },
            },
            end_location: config.returnToBase
                ? {
                      lat_lng: {
                          latitude: this.baseLocation[1],
                          longitude: this.baseLocation[0],
                      },
                  }
                : undefined,
            load_limits: {
                items: {
                    max_load: String(config.maxOrdersPerRoute),
                },
            },
            cost_per_hour: 3600,
            cost_per_kilometer: 0,
            travel_duration_multiple: 1.0,
            label: 'moto-1',
        }

        if (config.maxDistanceBetweenOrders && config.maxDistanceBetweenOrders < 999) {
            vehicle.route_distance_limit = {
                max_meters: String(Math.floor(config.maxDistanceBetweenOrders * 1000)),
            }
        }

        return {
            model: {
                shipments,
                vehicles: [vehicle],
            },
        }
    }

    private async makeApiRequest(
        body: IGoogleRouteOptimizationRequest,
    ): Promise<IGoogleRouteOptimizationResponse> {
        const response = await fetch('https://routeoptimization.googleapis.com/v1:optimizeTours', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Goog-Api-Key': this.apiKey,
            },
            body: JSON.stringify(body),
        })

        if (!response.ok) {
            const errorText = await response.text()
            throw new Error(`Google Route Optimization error: ${response.statusText} - ${errorText}`)
        }

        return await response.json()
    }

    private static extractOptimizedRoutes(
        data: IGoogleRouteOptimizationResponse,
        orders: Order[],
    ): number[][] {
        if (!data.routes || data.routes.length === 0) {
            return [orders.map(o => o.id)]
        }

        const routes: number[][] = []

        data.routes.forEach(route => {
            if (!route.visits || route.visits.length === 0) {
                return
            }

            const orderIds: number[] = []

            route.visits.forEach(visit => {
                if (visit.shipment_label) {
                    const match = visit.shipment_label.match(/^order-(\d+)$/)
                    if (match) {
                        orderIds.push(parseInt(match[1], 10))
                    }
                } else if (typeof visit.shipment_index === 'number') {
                    orderIds.push(orders[visit.shipment_index].id)
                }
            })

            if (orderIds.length > 0) {
                routes.push(orderIds)
            }
        })

        return routes.length > 0 ? routes : [orders.map(o => o.id)]
    }
}
