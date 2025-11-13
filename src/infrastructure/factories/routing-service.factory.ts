import { IRoutingRepository } from '@/domain/repositories/routing.repository'
import {
    GoogleRoutesService,
    MapboxOptimizationService,
    OpenRouteService,
    TravelingSalesmanService,
} from '@/infrastructure/services'

export class RoutingServiceFactory {
    static create(
        service: 'traveling-salesman' | 'openroute' | 'google-routes' | 'mapbox-optimization',
        config: {
            baseLocation?: [number, number]
            openrouteToken?: string
            googleApiKey?: string
            mapboxToken?: string
        } = {},
    ): IRoutingRepository {
        const baseLocation = config.baseLocation || [-38.5027509, -3.7438823]

        switch (service) {
            case 'traveling-salesman':
                return new TravelingSalesmanService(baseLocation)

            case 'openroute':
                if (!config.openrouteToken) {
                    throw new Error('OpenRouteService token is required.')
                }
                return new OpenRouteService(config.openrouteToken, baseLocation)

            case 'google-routes':
                if (!config.googleApiKey) {
                    throw new Error('Google Routes API key is required.')
                }
                return new GoogleRoutesService(config.googleApiKey, baseLocation)

            case 'mapbox-optimization':
                if (!config.mapboxToken) {
                    throw new Error('Mapbox token is required.')
                }
                return new MapboxOptimizationService(config.mapboxToken, baseLocation)

            default:
                throw new Error(`Unknown routing service: ${service}`)
        }
    }
}
