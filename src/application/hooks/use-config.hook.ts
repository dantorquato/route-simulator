import { useCallback, useEffect, useMemo, useState } from 'react'

import { saveConfig } from '@/application/store/config.slice'
import { useAppDispatch, useAppSelector } from '@/application/store/hooks'
import { DEFAULT_ROUTE_CONFIG, RouteConfig } from '@/domain/entities/config.entity'

export function useConfig() {
    const dispatch = useAppDispatch()
    const configState = useAppSelector(state => state.config)

    const config = configState ?? DEFAULT_ROUTE_CONFIG
    const [draftConfig, setDraftConfig] = useState<RouteConfig>(config)

    const hasConfigChanges = useMemo(
        () => JSON.stringify(draftConfig) !== JSON.stringify(config),
        [config, draftConfig],
    )

    useEffect(() => {
        setDraftConfig(config)
    }, [config])

    const updateConfig = useCallback((partialConfig: Partial<RouteConfig>) => {
        setDraftConfig(prev => {
            const { baseLocation: baseLocationPartial, ...rest } = partialConfig

            const nextBaseLocation = baseLocationPartial
                ? { ...prev.baseLocation, ...baseLocationPartial }
                : prev.baseLocation

            return {
                ...prev,
                ...rest,
                baseLocation: nextBaseLocation,
            }
        })
    }, [])

    const persistConfig = useCallback(() => {
        dispatch(saveConfig(draftConfig))
    }, [dispatch, draftConfig])

    const resetConfig = useCallback(() => {
        setDraftConfig(config)
    }, [config])

    return {
        config,
        draftConfig,
        hasConfigChanges,
        updateConfig,
        persistConfig,
        resetConfig,
    }
}
