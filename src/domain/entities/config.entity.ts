export type TRoutingService = 'traveling-salesman' | 'openroute' | 'google-routes' | 'mapbox-optimization'

export interface MapLocation {
    lat: number
    lng: number
}

export interface RouteConfig {
    maxOrdersPerRoute: number
    maxDistanceBetweenOrders: number
    returnToBase: boolean
    timer: number
    minTimeRoute: number
    routingService: TRoutingService
    openrouteToken: string
    googleMapsToken: string
    mapboxToken: string
    initialOrdersCount: number
    ordersPerInterval: number
    baseLocation: MapLocation
}

export const DEFAULT_ROUTE_CONFIG: RouteConfig = {
    maxOrdersPerRoute: 3,
    maxDistanceBetweenOrders: 5,
    returnToBase: false,
    timer: 1,
    minTimeRoute: 10,
    routingService: 'traveling-salesman',
    openrouteToken: '',
    googleMapsToken: '',
    mapboxToken: '',
    initialOrdersCount: 15,
    ordersPerInterval: 4,
    baseLocation: {
        lat: -3.7438823,
        lng: -38.5027509,
    },
}
