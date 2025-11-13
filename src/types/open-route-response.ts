export interface IResponseORS {
    code: number
    summary: Summary
    unassigned: Unassigned[]
    routes: Route[]
}

export interface Summary {
    cost: number
    routes: number
    unassigned: number
    delivery: number[]
    amount: number[]
    pickup: number[]
    setup: number
    service: number
    duration: number
    waiting_time: number
    priority: number
    violations: any[]
    computing_times: ComputingTimes
}

export interface ComputingTimes {
    loading: number
    solving: number
    routing: number
}

export interface Unassigned {
    id: number
    location: number[]
    type: string
}

export interface Route {
    vehicle: number
    cost: number
    delivery: number[]
    amount: number[]
    pickup: number[]
    setup: number
    service: number
    duration: number
    waiting_time: number
    priority: number
    steps: Step[]
    violations: any[]
}

export interface Step {
    type: string
    location: number[]
    setup: number
    service: number
    waiting_time: number
    load: number[]
    arrival: number
    duration: number
    violations: any[]
    id?: number
    job?: number
}
