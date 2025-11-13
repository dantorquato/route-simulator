import { RouteConfig, TRoutingService } from '@/domain/entities/config.entity'

export const ROUTING_SERVICES: TRoutingService[] = [
    'traveling-salesman',
    'openroute',
    'google-routes',
    'mapbox-optimization',
]

export const ROUTING_SERVICE_LABELS: Record<TRoutingService, { short: string; full: string }> = {
    'traveling-salesman': { short: 'TSP', full: 'Traveling Salesman' },
    openroute: { short: 'Open Route', full: 'OpenRouteService' },
    'google-routes': { short: 'Google', full: 'Google Routes' },
    'mapbox-optimization': { short: 'Mapbox', full: 'Mapbox Optimization' },
}

export const ROUTING_SERVICE_LIMITS: Record<TRoutingService, number> = {
    'traveling-salesman': 7,
    openroute: 50,
    'google-routes': 25,
    'mapbox-optimization': 12,
}

export const TOKEN_FIELDS: Record<TRoutingService, Array<keyof RouteConfig>> = {
    'traveling-salesman': [],
    openroute: ['openrouteToken'],
    'google-routes': ['googleMapsToken'],
    'mapbox-optimization': ['mapboxToken'],
}

export const OPENROUTE_MAX_VEHICLES = 3
export const DEFAULT_ROUTE_LIMIT = 25

export const DISTRIBUTION_RADIUS_KM = 5

export const MERCHANT_NAMES = [
    'Pizza Express',
    'Burger House',
    'Sushi Bar',
    'Taco Bell',
    'Pasta Mania',
    'Grill Master',
    'Salad Bowl',
    'Coffee Corner',
    'Ice Cream Shop',
    'Bakery Fresh',
]

export const INITIAL_ORDER_ID = 1000

export const SIMULATION_RECHECK_DELAY_MS = 5000
export const MIN_ORDER_GENERATION_INTERVAL_MS = 15000
