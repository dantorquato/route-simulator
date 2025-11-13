export interface IRequestORS {
    jobs: Job[]
    vehicles: VroomVehicle[]
    shipments?: Shipment[]
}

interface Job {
    id: number
    location?: number[]
    location_index?: number
    description?: string
    setup?: number
    service?: number
    delivery?: number[]
    pickup?: number[]
    amount?: number[]
    skills?: number[]
    priority?: number
    time_windows?: TimeWindow[]
}

interface Shipment {
    pickup: ShipmentStep
    delivery: ShipmentStep
    amount?: number[]
    skills?: number[]
    priority?: number
}

interface ShipmentStep {
    id: number
    description?: string
    location?: number[]
    location_index?: number
    setup?: number
    service?: number
    time_windows?: TimeWindow[]
}

interface TimeWindow {
    start: number
    end: number
}

interface VroomVehicle {
    id: number
    profile?: string
    description?: string
    start?: number[]
    start_index?: number
    end?: number[]
    end_index?: number
    capacity?: number[]
    skills?: number[]
    time_window?: TimeWindow
    breaks?: VehicleBreak[]
    speed_factor?: number
    max_tasks?: number
    max_travel_time?: number
    max_distance?: number
    costs?: VehicleCosts
}

interface VehicleBreak {
    id: number
    time_windows?: TimeWindow[]
    service?: number
    description?: string
    max_load?: number[]
}

interface VehicleCosts {
    fixed?: number
    per_hour?: number
    per_km?: number
}

export interface IRouteORS {
    code: number
    summary: Summary
    unassigned: any[]
    routes: Route[]
}

interface Summary {
    cost: number
    unassigned: number
    service: number
    duration: number
    waiting_time: number
    computing_times: ComputingTimes
}

interface ComputingTimes {
    loading: number
    solving: number
}

interface Route {
    vehicle: number
    cost: number
    service: number
    duration: number
    waiting_time: number
    steps: Step[]
}

interface Step {
    type: string
    location: number[]
    arrival: number
    duration: number
    id?: number
    service?: number
    waiting_time?: number
    job?: number
}
