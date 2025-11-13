export interface TimeWindow {
    start: string | number
    end: string | number
}

export interface VehicleBreak {
    id: number | string
    timeWindows?: TimeWindow[]
    duration: number
    description?: string
    maxLoad?: number[]
}

export interface VehicleCosts {
    fixed?: number
    perHour?: number
    perKm?: number
}

export type VehicleCapacities = Record<string, number> | number[]

export type LoadingPolicy = 'any' | 'fifo' | 'lifo'

export type RoutingProfile = 'driving-car' | 'driving' | 'driving-traffic' | 'cycling' | 'walking'

export interface Vehicle {
    id: number | string
    name?: string
    type?: string
    profile?: RoutingProfile
    startLocation?: [number, number]
    endLocation?: [number, number]
    startIndex?: number
    endIndex?: number
    capacity?: VehicleCapacities
    skills?: string[] | number[]
    costs?: VehicleCosts
    timeWindow?: TimeWindow
    breaks?: VehicleBreak[]
    speedFactor?: number
    maxTasks?: number
    maxTravelTime?: number
    maxDistance?: number
    loadingPolicy?: LoadingPolicy
    earliestStart?: string
    latestEnd?: string
}

export const DEFAULT_VEHICLE: Vehicle = {
    id: 1,
    name: 'Vehicle 1',
    type: 'standard',
    profile: 'driving-car',
    capacity: [10],
    skills: [],
    costs: {
        fixed: 0,
        perHour: 3600,
        perKm: 0,
    },
    speedFactor: 1.0,
    maxTasks: 50,
    loadingPolicy: 'any',
}

export function createVehicle(partial: Partial<Vehicle>): Vehicle {
    return {
        ...DEFAULT_VEHICLE,
        ...partial,
    }
}
