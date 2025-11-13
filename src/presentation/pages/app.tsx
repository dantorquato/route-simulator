import 'maplibre-gl/dist/maplibre-gl.css'

import { ROUTING_SERVICE_LABELS, ROUTING_SERVICES } from '@/lib/constants'
import { cn } from '@/lib/utils/cn'
import { containerVariants, linkVariants, tabVariants } from '@/lib/variants'
import { SimpleMap } from '@/presentation/components/map/simple-map'
import { ConfigTab, OrdersTab, RoutesTab } from '@/presentation/components/tabs'
import { Text } from '@/presentation/components/ui/text'

import { Button } from '../components/ui'
import { useApp } from './use-app'

export function App() {
    const {
        tab,
        config,
        orders,
        routes,
        isSimulating,
        isGeneratingOrders,
        selectedRoute,
        nextRouteCountdown,
        isLoadingCalculate,
        isLoadingResimulate,
        handleTabChange,
        handleImportOrders,
        handleGenerateOrders,
        handleToggleOrderGeneration,
        handleCalculateRoute,
        handleRequestClearAll,
        handleAddOrder,
        handleStartSimulation,
        handleStopSimulation,
        handleSelectRoute,
        handleClearSelectedRoute,
        handleExportRoute,
        handleResimulateRoute,
        clearAllRoutes,
    } = useApp()

    const selectedRouteOrders = selectedRoute?.orders ?? []
    const isOrdersTab = tab === 'orders'
    const isRoutesTab = tab === 'routes'
    const mapOrders = selectedRoute ? selectedRouteOrders : isOrdersTab ? orders : []

    const selectedRouteLabels = selectedRoute
        ? ROUTING_SERVICE_LABELS[selectedRoute.config.routingService]
        : null

    const selectedRouteAlgorithmText = selectedRouteLabels
        ? selectedRouteLabels.full
        : selectedRoute?.config.routingService ?? ''

    const countdown = isSimulating ? (
        <div className="mt-2 text-center">
            <Text
                text={`Next route in ${nextRouteCountdown || 'processing...'}`}
                size="small"
                variant="secondary"
            />
        </div>
    ) : null

    const tabs = [
        { id: 'orders' as const, label: `Orders (${orders.length})` },
        { id: 'routes' as const, label: `Routes (${routes.length})` },
        { id: 'config' as const, label: 'Settings' },
    ]

    return (
        <div className="flex flex-col h-screen bg-background lg:flex-row">
            <div className="flex flex-col border-border border-b w-full lg:w-96 lg:border-b-0 lg:border-r">
                <div className="flex border-b border-border overflow-x-auto">
                    {tabs.map(({ id, label }) => (
                        <button
                            type="button"
                            key={id}
                            className={cn(tabVariants({ selected: tab === id }))}
                            onClick={() => handleTabChange(id)}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                <div className="flex-1 overflow-hidden">
                    {tab === 'orders' && (
                        <OrdersTab
                            orders={orders}
                            isSimulating={isSimulating}
                            isGeneratingOrders={isGeneratingOrders}
                            onImportOrders={handleImportOrders}
                            onGenerateOrders={handleGenerateOrders}
                            onToggleOrderGeneration={handleToggleOrderGeneration}
                        />
                    )}

                    {tab === 'routes' && (
                        <RoutesTab
                            routes={routes}
                            selectedRoute={selectedRoute}
                            isSimulating={isSimulating}
                            onSelectRoute={handleSelectRoute}
                            onExportRoute={handleExportRoute}
                        />
                    )}

                    {tab === 'config' && <ConfigTab />}
                </div>

                {isOrdersTab && (
                    <div className={cn(containerVariants({ padding: 'md' }), 'border-t border-border')}>
                        <div className="flex flex-col gap-2">
                            {!isSimulating ? (
                                <>
                                    <Button onClick={handleStartSimulation} className="w-full">
                                        Start simulation
                                    </Button>
                                    <Button
                                        onClick={handleCalculateRoute}
                                        className="w-full"
                                        variant="outline"
                                        disabled={orders.length === 0 || isLoadingCalculate}
                                    >
                                        {isLoadingCalculate ? 'Calculating...' : 'Calculate route manually'}
                                    </Button>
                                </>
                            ) : (
                                <Button
                                    onClick={handleStopSimulation}
                                    className="w-full"
                                    variant="destructive"
                                >
                                    Pause simulation
                                </Button>
                            )}
                            <button
                                type="button"
                                className={cn(linkVariants({ variant: 'danger' }))}
                                onClick={handleRequestClearAll}
                            >
                                Clear Orders
                            </button>
                        </div>
                        {countdown}
                    </div>
                )}
                {isRoutesTab && (
                    <div className={cn(containerVariants({ padding: 'md' }), 'border-t border-border')}>
                        <div className="flex flex-col gap-2">
                            <button
                                type="button"
                                className={cn(linkVariants({ variant: 'danger' }))}
                                onClick={clearAllRoutes}
                            >
                                Clear Routes
                            </button>
                        </div>
                        {countdown}
                    </div>
                )}
            </div>

            <div className="relative flex-1 min-h-[50vh] lg:min-h-0">
                <a
                    href="https://github.com/dantorquato/route-simulator"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                        'absolute top-4 right-4 z-10 inline-flex items-center gap-2 rounded-full bg-card/90 px-4 py-2 text-sm shadow-lg backdrop-blur hover:bg-card',
                    )}
                >
                    <Text text="View on GitHub" size="small" />
                </a>
                <SimpleMap
                    latitude={config.baseLocation.lat}
                    longitude={config.baseLocation.lng}
                    baseLocation={config.baseLocation}
                    orders={mapOrders}
                    onMapClick={!isSimulating && isOrdersTab ? handleAddOrder : undefined}
                    showOrderSequence={Boolean(selectedRoute)}
                />

                {selectedRoute && (
                    <div className="absolute top-20 inset-x-4 bg-card border border-border rounded-lg p-4 shadow-lg max-w-full lg:inset-x-auto lg:right-4 lg:top-24 lg:max-w-sm">
                        <div className="flex items-center justify-between mb-3">
                            <Text text={`Route #${selectedRoute.id}`} size="large" bold />
                            <button
                                type="button"
                                onClick={handleClearSelectedRoute}
                                className="text-muted-foreground hover:text-foreground"
                            >
                                x
                            </button>
                        </div>

                        <div className="space-y-2 mb-4 flex flex-col">
                            <Text text={`Orders: ${selectedRoute.orders.length} `} size="small" />
                            <Text text={`Distance: ${selectedRoute.distance.toFixed(1)} km `} size="small" />
                            <Text
                                text={`Duration: ${selectedRoute.duration.toFixed(0)} minutes `}
                                size="small"
                            />
                            <Text text={`Algorithm: ${selectedRouteAlgorithmText} `} size="small" />
                        </div>

                        <div className="space-y-2">
                            <Text text="Re-run with:" size="small" bold marginBottom={2} />
                            {ROUTING_SERVICES.map(service => (
                                <Button
                                    key={service}
                                    onClick={() => handleResimulateRoute(selectedRoute, service)}
                                    variant="outline"
                                    className="w-full text-xs"
                                    disabled={isLoadingResimulate}
                                >
                                    {isLoadingResimulate
                                        ? 'Running...'
                                        : ROUTING_SERVICE_LABELS[service].short}
                                </Button>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
