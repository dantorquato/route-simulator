import { RouteRecord } from '@/domain/entities/route.entity'
import { ROUTING_SERVICE_LABELS } from '@/lib/constants'
import { cn } from '@/lib/utils/cn'
import { Scroll, Text } from '@/presentation/components/ui'

interface RoutesTabProps {
    routes: RouteRecord[]
    selectedRoute: RouteRecord | null
    isSimulating: boolean
    onSelectRoute: (route: RouteRecord) => void
    onExportRoute: (route: RouteRecord) => void
}

export function RoutesTab({
    routes,
    selectedRoute,
    isSimulating,
    onSelectRoute,
    onExportRoute,
}: RoutesTabProps) {
    const hasRoutes = routes.length > 0
    const sortedRoutes = [...routes].reverse()
    const routeSummaries = sortedRoutes.map(route => {
        const isSelected = selectedRoute?.id === route.id

        return {
            route,
            isSelected,
            serviceLabel: ROUTING_SERVICE_LABELS[route.config.routingService].short,
            createdAtLabel: new Date(route.createdAt).toLocaleString('en-US'),
        }
    })

    return (
        <div className="p-4 h-full flex flex-col">
            <Scroll className="flex-1">
                {!hasRoutes ? (
                    <div className="text-center py-10">
                        <Text text="No routes created" variant="secondary" size="medium" />
                        <Text
                            text={isSimulating ? 'Waiting for routes...' : 'Start the simulation'}
                            variant="secondary"
                            size="small"
                            marginTop={2}
                        />
                    </div>
                ) : (
                    <div className="space-y-2">
                        {routeSummaries.map(({ route, isSelected, serviceLabel, createdAtLabel }) => {
                            return (
                                <button
                                    type="button"
                                    key={route.id}
                                    className={cn(
                                        'p-3 bg-card border rounded-lg hover:bg-accent cursor-pointer transition-colors w-full text-left',
                                        isSelected ? 'border-primary bg-accent' : 'border-border',
                                    )}
                                    onClick={() => onSelectRoute(route)}
                                >
                                    <div className="flex items-center justify-between mb-2">
                                        <Text text={`Route #${route.id}`} size="small" bold />
                                        <div className="flex gap-2">
                                            <Text
                                                text={`${route.orders.length} orders`}
                                                size="small"
                                                variant="secondary"
                                            />
                                            {isSelected && (
                                                <button
                                                    type="button"
                                                    onClick={event => {
                                                        event.stopPropagation()
                                                        onExportRoute(route)
                                                    }}
                                                    className="text-xs px-2 py-1 bg-primary text-primary-foreground rounded hover:bg-primary/90"
                                                >
                                                    Export
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex gap-4 text-xs text-muted-foreground mb-1">
                                        <span>Distance: {route.distance.toFixed(1)} km</span>
                                        <span>Duration: {route.duration.toFixed(0)} min</span>
                                    </div>
                                    <Text
                                        text={`Service: ${serviceLabel} `}
                                        size="small"
                                        variant="secondary"
                                    />
                                    <Text
                                        text={`Created at ${createdAtLabel}`}
                                        size="small"
                                        variant="secondary"
                                        marginTop={1}
                                    />
                                </button>
                            )
                        })}
                    </div>
                )}
            </Scroll>
        </div>
    )
}
