import 'maplibre-gl/dist/maplibre-gl.css'

import { useCallback } from 'react'
import Map, { MapLayerMouseEvent, Marker } from 'react-map-gl/maplibre'

import { Order } from '@/domain/entities/order.entity'

interface SimpleMapProps {
    latitude?: number
    longitude?: number
    zoom?: number
    orders?: Order[]
    baseLocation?: { lat: number; lng: number }
    onMapClick?: (lat: number, lng: number) => void
    showOrderSequence?: boolean
}

const DEFAULT_LAT = -3.7438823
const DEFAULT_LNG = -38.5027509

export function SimpleMap({
    latitude = DEFAULT_LAT,
    longitude = DEFAULT_LNG,
    zoom = 12,
    orders = [],
    baseLocation,
    onMapClick,
    showOrderSequence = false,
}: SimpleMapProps) {
    const _handleMapClick = useCallback(
        (event: MapLayerMouseEvent) => {
            if (!onMapClick) return
            const { lat, lng } = event.lngLat
            onMapClick(lat, lng)
        },
        [onMapClick],
    )

    return (
        <div className="w-full h-full">
            <Map
                initialViewState={{
                    latitude,
                    longitude,
                    zoom,
                }}
                style={{ width: '100%', height: '100%' }}
                mapStyle="https://raw.githubusercontent.com/go2garret/maps/main/src/assets/json/openStreetMap.json"
                onClick={_handleMapClick}
            >
                {/* Base Location Marker */}
                {baseLocation && (
                    <Marker
                        latitude={baseLocation.lat}
                        longitude={baseLocation.lng}
                        anchor="bottom"
                        offset={[0, -12]}
                    >
                        <div className="flex flex-col items-center">
                            <span className="px-2 py-1 bg-emerald-500 text-white text-xs font-semibold rounded shadow">
                                Base
                            </span>
                            <span className="w-0 h-0 border-l-[6px] border-r-[6px] border-t-[8px] border-l-transparent border-r-transparent border-t-emerald-500" />
                        </div>
                    </Marker>
                )}

                {/* Order Markers */}
                {orders.map((order, index) => (
                    <Marker
                        key={order.id}
                        latitude={order.address.lat}
                        longitude={order.address.lng}
                        anchor="center"
                    >
                        {showOrderSequence ? (
                            <div className="flex items-center justify-center w-5 h-5 rounded-full bg-blue-600 text-white text-xs font-semibold shadow-lg border-2 border-white">
                                {index + 1}
                            </div>
                        ) : (
                            <div className="w-5 h-5 rounded-full bg-blue-500 border-2 border-white shadow" />
                        )}
                    </Marker>
                ))}
            </Map>
        </div>
    )
}
