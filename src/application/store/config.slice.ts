import { createSlice, PayloadAction } from '@reduxjs/toolkit'

import { DEFAULT_ROUTE_CONFIG, RouteConfig } from '@/domain/entities/config.entity'

const configSlice = createSlice({
    name: 'config',
    initialState: DEFAULT_ROUTE_CONFIG,
    reducers: {
        saveConfig: (_state, action: PayloadAction<RouteConfig>) => action.payload,
    },
})

export const { saveConfig } = configSlice.actions
export const configReducer = configSlice.reducer
