export interface Order {
    id: number
    isFake: boolean
    originator: boolean
    address: Address
    distance: number
    date: string
    priority?: number
    merchant: Merchant
}

export interface Address {
    lat: number
    lng: number
}

export interface Merchant {
    name: string
    isSatellite: boolean
}

export interface IPosition {
    id: number
    location: [number, number]
    angle: number
    distance: number
    score: number
}
