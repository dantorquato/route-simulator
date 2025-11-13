export interface IMapboxOptimizationRequest {
    version: 1
    locations: MapboxLocation[]
    vehicles: MapboxVehicle[]
    services?: MapboxService[]
    shipments?: MapboxShipment[]
    options?: MapboxOptions
}

export interface MapboxLocation {
    name: string
    coordinates: [number, number]
}

export interface MapboxVehicle {
    name: string
    routing_profile?: 'mapbox/driving' | 'mapbox/driving-traffic' | 'mapbox/cycling' | 'mapbox/walking'
    start_location?: string
    end_location?: string
    capacities?: Record<string, number>
    capabilities?: string[]
    earliest_start?: string
    latest_end?: string
    breaks?: MapboxBreak[]
    loading_policy?: 'any' | 'fifo' | 'lifo'
}

export interface MapboxBreak {
    earliest_start: string
    latest_end: string
    duration: number
}

export interface MapboxService {
    name: string
    location: string
    duration?: number
    requirements?: string[]
    service_times?: MapboxServiceTime[]
}

export interface MapboxServiceTime {
    earliest: string
    latest: string
    type?: 'strict' | 'soft' | 'soft_start' | 'soft_end'
}

export interface MapboxShipment {
    name: string
    from: string
    to: string
    size?: Record<string, number>
    requirements?: string[]
    pickup_duration?: number
    dropoff_duration?: number
    pickup_times?: MapboxServiceTime[]
    dropoff_times?: MapboxServiceTime[]
}

export interface MapboxOptions {
    objectives?: ('min-total-travel-duration' | 'min-schedule-completion-time')[]
}
