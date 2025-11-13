import { createSlice, PayloadAction } from '@reduxjs/toolkit'

import { RouteRecord } from '@/domain/entities/route.entity'

interface RoutesState {
    items: RouteRecord[]
}

const initialState: RoutesState = {
    items: [],
}

const routesSlice = createSlice({
    name: 'routes',
    initialState,
    reducers: {
        addRoute: (state, action: PayloadAction<RouteRecord>) => {
            const index = state.items.findIndex(route => route.id === action.payload.id)

            if (index >= 0) {
                state.items[index] = action.payload
            } else {
                state.items.push(action.payload)
            }
        },
        removeRoute: (state, action: PayloadAction<number>) => {
            state.items = state.items.filter(route => route.id !== action.payload)
        },
        clearRoutes: state => {
            state.items = []
        },
        setRoutes: (state, action: PayloadAction<RouteRecord[]>) => {
            state.items = action.payload
        },
    },
})

export const { addRoute, removeRoute, clearRoutes, setRoutes } = routesSlice.actions
export const routesReducer = routesSlice.reducer
