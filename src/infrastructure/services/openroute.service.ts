import { Order } from '@/domain/entities/order.entity'
import { IRoutingRepository } from '@/domain/repositories/routing.repository'
import { OPENROUTE_MAX_VEHICLES } from '@/lib/constants'
import { IRequestORS } from '@/types/open-route-request'

export class OpenRouteService implements IRoutingRepository {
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
            throw new Error('OpenRouteService token is not configured.')
        }

        if (orders.length === 0) return []
        if (orders.length === 1) return [[orders[0].id]]

        try {
            const allowedOrders = Math.min(
                orders.length,
                Math.max(OPENROUTE_MAX_VEHICLES, 1) * Math.max(config.maxOrdersPerRoute, 1),
            )

            const trimmedOrders = allowedOrders < orders.length ? orders.slice(0, allowedOrders) : orders

            const requestBody = this.buildRequestBody(trimmedOrders, config)
            const response = await this.makeApiRequest(requestBody)
            const routeIds = OpenRouteService.extractRouteIds(response)

            return routeIds.length > 0 ? routeIds : []
        } catch (error) {
            if (error instanceof Error) {
                throw error
            }
            throw new Error('Failed to calculate route with OpenRouteService.')
        }
    }

    private buildRequestBody(
        orders: Order[],
        config: { maxOrdersPerRoute: number; returnToBase: boolean; maxDistanceBetweenOrders?: number },
    ): IRequestORS {
        const vehicleCount = Math.max(1, Math.ceil(orders.length / Math.max(1, config.maxOrdersPerRoute)))
        const totalVehicles = Math.min(vehicleCount, OPENROUTE_MAX_VEHICLES)

        return {
            jobs: orders.map(order => ({
                id: order.id,
                delivery: [1],
                priority: order.priority || 1,
                location: [order.address.lng, order.address.lat],
            })),
            vehicles: [
                ...Array.from({ length: totalVehicles }, (_, index) => ({
                    id: index + 1,
                    capacity: [config.maxOrdersPerRoute],
                    profile: 'cycling-regular',
                    start: this.baseLocation,
                    end: config.returnToBase ? this.baseLocation : undefined,
                    max_distance:
                        config.maxDistanceBetweenOrders && config.maxDistanceBetweenOrders < 999
                            ? config.maxDistanceBetweenOrders * 1000
                            : undefined,
                })),
            ],
        }
    }

    private async makeApiRequest(body: object): Promise<any> {
        const response = await fetch('https://api.openrouteservice.org/optimization', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                Authorization: this.token,
            },
            body: JSON.stringify(body),
        })

        if (!response.ok) {
            throw new Error(`OpenRouteService error: ${response.statusText}`)
        }

        return await response.json()
    }

    private static extractRouteIds(data: any): number[][] {
        if (!data || !Array.isArray(data.routes)) {
            return []
        }

        const routes: number[][] = data.routes
            .map((route: any) => {
                const orderIds: number[] = []

                route.steps?.forEach((step: any) => {
                    const jobId = typeof step.id === 'number' ? step.id : step.job

                    if (step.type === 'job' && typeof jobId === 'number') {
                        orderIds.push(jobId)
                    }
                })

                return orderIds
            })
            .filter((orderIds: number[]) => orderIds.length > 0)

        return routes
    }
}
