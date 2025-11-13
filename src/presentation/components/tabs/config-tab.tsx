import { useCallback } from 'react'

import { useConfig } from '@/application/hooks'
import { RouteConfig, TRoutingService } from '@/domain/entities/config.entity'
import { TOKEN_FIELDS } from '@/lib/constants'

import { Button, Input, Label, Scroll, Select } from '../ui'

export function ConfigTab() {
    const { draftConfig, hasConfigChanges, updateConfig, persistConfig, resetConfig } = useConfig()

    const handleNumberChange = useCallback(
        (field: keyof RouteConfig) => (e: React.ChangeEvent<HTMLInputElement>) => {
            updateConfig({ [field]: parseInt(e.target.value, 10) })
        },
        [updateConfig],
    )

    const handleLatitudeChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            updateConfig({
                baseLocation: {
                    ...draftConfig.baseLocation,
                    lat: parseFloat(e.target.value),
                },
            })
        },
        [draftConfig.baseLocation, updateConfig],
    )

    const handleLongitudeChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            updateConfig({
                baseLocation: {
                    ...draftConfig.baseLocation,
                    lng: parseFloat(e.target.value),
                },
            })
        },
        [draftConfig.baseLocation, updateConfig],
    )

    const handleBooleanChange = useCallback(
        (field: keyof RouteConfig) => (e: React.ChangeEvent<HTMLInputElement>) => {
            updateConfig({ [field]: e.target.checked })
        },
        [updateConfig],
    )

    const handleTokenChange = useCallback(
        (field: keyof RouteConfig) => (e: React.ChangeEvent<HTMLInputElement>) => {
            updateConfig({ [field]: e.target.value })
        },
        [updateConfig],
    )

    const activeTokenFields = TOKEN_FIELDS[draftConfig.routingService]

    return (
        <div className="h-full overflow-hidden">
            <Scroll className="h-full">
                <div className="space-y-6 p-4">
                    <div className="space-y-4 pb-4 border-b">
                        <h3 className="text-sm font-semibold text-muted-foreground">Base Location</h3>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="lat">Latitude</Label>
                                <Input
                                    id="lat"
                                    type="number"
                                    step="0.0000001"
                                    value={draftConfig.baseLocation.lat}
                                    onChange={handleLatitudeChange}
                                    placeholder="-3.7438823"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="lng">Longitude</Label>
                                <Input
                                    id="lng"
                                    type="number"
                                    step="0.0000001"
                                    value={draftConfig.baseLocation.lng}
                                    onChange={handleLongitudeChange}
                                    placeholder="-38.5027509"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="maxOrders">Max orders per route</Label>
                        <Input
                            id="maxOrders"
                            type="number"
                            min={1}
                            max={60}
                            value={draftConfig.maxOrdersPerRoute}
                            onChange={handleNumberChange('maxOrdersPerRoute')}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="maxDistance">Max distance between orders (km)</Label>
                        <Input
                            id="maxDistance"
                            type="number"
                            min={1}
                            max={100}
                            value={draftConfig.maxDistanceBetweenOrders}
                            onChange={handleNumberChange('maxDistanceBetweenOrders')}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="timer">Minimum time to create new route (min)</Label>
                        <Input
                            id="timer"
                            type="number"
                            min={1}
                            max={30}
                            value={draftConfig.timer}
                            onChange={handleNumberChange('timer')}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="minTime">Minimum order waiting time (min)</Label>
                        <Input
                            id="minTime"
                            type="number"
                            min={1}
                            max={120}
                            value={draftConfig.minTimeRoute}
                            onChange={handleNumberChange('minTimeRoute')}
                        />
                    </div>

                    <label className="flex items-center gap-2 text-sm" htmlFor="returnBase">
                        <input
                            id="returnBase"
                            type="checkbox"
                            checked={draftConfig.returnToBase}
                            onChange={handleBooleanChange('returnToBase')}
                            className="h-4 w-4 rounded border-gray-300"
                        />
                        Return to base after completing the route
                    </label>

                    <div className="space-y-2">
                        <Label htmlFor="service">Routing service</Label>
                        <Select
                            id="service"
                            value={draftConfig.routingService}
                            onChange={e =>
                                updateConfig({
                                    routingService: e.target.value as TRoutingService,
                                })
                            }
                        >
                            <option value="traveling-salesman">Traveling Salesman (local)</option>
                            <option value="openroute">OpenRouteService</option>
                            <option value="google-routes">Google Routes</option>
                            <option value="mapbox-optimization">Mapbox Optimization</option>
                        </Select>
                    </div>

                    {activeTokenFields.length > 0 && (
                        <div className="space-y-4 pt-4 border-t">
                            <h3 className="text-sm font-semibold text-muted-foreground">Required tokens</h3>
                            {activeTokenFields.includes('openrouteToken') && (
                                <div className="space-y-2">
                                    <Label
                                        htmlFor="openroute"
                                        className="text-xs uppercase tracking-wide text-muted-foreground"
                                    >
                                        OpenRouteService token
                                    </Label>
                                    <Input
                                        id="openroute"
                                        type="text"
                                        placeholder="5b3ce3597851110001cf6248..."
                                        value={draftConfig.openrouteToken}
                                        onChange={handleTokenChange('openrouteToken')}
                                        className="text-sm"
                                    />
                                </div>
                            )}

                            {activeTokenFields.includes('googleMapsToken') && (
                                <div className="space-y-2">
                                    <Label
                                        htmlFor="google"
                                        className="text-xs uppercase tracking-wide text-muted-foreground"
                                    >
                                        Google Maps API key
                                    </Label>
                                    <Input
                                        id="google"
                                        type="text"
                                        placeholder="AIzaSy..."
                                        value={draftConfig.googleMapsToken}
                                        onChange={handleTokenChange('googleMapsToken')}
                                        className="text-sm"
                                    />
                                </div>
                            )}

                            {activeTokenFields.includes('mapboxToken') && (
                                <div className="space-y-2">
                                    <Label
                                        htmlFor="mapbox"
                                        className="text-xs uppercase tracking-wide text-muted-foreground"
                                    >
                                        Mapbox token
                                    </Label>
                                    <Input
                                        id="mapbox"
                                        type="text"
                                        placeholder="pk.eyJ..."
                                        value={draftConfig.mapboxToken}
                                        onChange={handleTokenChange('mapboxToken')}
                                        className="text-sm"
                                    />
                                </div>
                            )}
                        </div>
                    )}

                    <div className="flex gap-2 pt-4 border-t">
                        <Button
                            onClick={resetConfig}
                            variant="outline"
                            className="flex-1"
                            disabled={!hasConfigChanges}
                        >
                            Reset
                        </Button>
                        <Button onClick={persistConfig} className="flex-1" disabled={!hasConfigChanges}>
                            Save settings
                        </Button>
                    </div>
                </div>
            </Scroll>
        </div>
    )
}
