export interface IMapboxOptimizationResponse {
    dropped: Dropped
    routes: Route[]
}

export interface Dropped {
    services: string[]
    shipments: string[]
}

export interface Route {
    vehicle: string
    stops: Stop[]
}

export interface Stop {
    location: string
    eta: string
    type: 'start' | 'service' | 'pickup' | 'dropoff' | 'break' | 'end'
    wait?: number
    odometer: number
    duration?: number
    services?: string[]
    pickups?: string[]
    dropoffs?: string[]
}

export interface IMapboxOptimizationSubmission {
    id: string
    status: 'ok' | 'pending' | 'processing' | 'complete'
    status_date?: string
}
