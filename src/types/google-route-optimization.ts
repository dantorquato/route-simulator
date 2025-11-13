export interface IGoogleRouteOptimizationRequest {
    model: ShipmentModel
    solving_mode?: 'DEFAULT_SOLVE' | 'VALIDATE_ONLY'
    search_mode?: 'SEARCH_MODE_UNSPECIFIED' | 'RETURN_FAST' | 'CONSUME_ALL_AVAILABLE_TIME'
    interpretation_options?: InterpretationOptions
    populate_polylines?: boolean
    populate_transition_polylines?: boolean
    allow_large_deadline_despite_interruption_risk?: boolean
    use_geodesic_distances?: boolean
    geodesic_meters_per_second?: number
    max_validation_errors?: number
    label?: string
    populate_travel_step_polylines?: boolean
}

export interface ShipmentModel {
    shipments: Shipment[]
    vehicles: GoogleVehicle[]
    global_start_time?: string
    global_end_time?: string
    global_duration_cost_per_hour?: number
    duration_distance_matrices?: DurationDistanceMatrix[]
    transition_attributes?: TransitionAttributes[]
    shipment_type_incompatibilities?: ShipmentTypeIncompatibility[]
    shipment_type_requirements?: ShipmentTypeRequirement[]
    precedence_rules?: PrecedenceRule[]
    break_rules?: BreakRule[]
}

export interface Shipment {
    pickups?: VisitRequest[]
    deliveries?: VisitRequest[]
    load_demands?: Record<string, Load>
    penalty_cost?: number
    allowed_vehicle_indices?: number[]
    costs_per_vehicle?: number[]
    costs_per_vehicle_indices?: number[]
    pickup_to_delivery_relative_detour_limit?: number
    pickup_to_delivery_absolute_detour_limit?: string
    pickup_to_delivery_time_limit?: string
    shipment_type?: string
    label?: string
    ignore?: boolean
}

export interface VisitRequest {
    arrival_location?: Location
    arrival_waypoint?: Waypoint
    departure_location?: Location
    departure_waypoint?: Waypoint
    tags?: string[]
    time_windows?: TimeWindow[]
    duration?: string
    cost?: number
    load_demands?: Record<string, Load>
    visit_types?: string[]
    label?: string
}

export interface Location {
    lat_lng?: LatLng
    heading?: number
}

export interface LatLng {
    latitude: number
    longitude: number
}

export interface Waypoint {
    location?: LatLng
    place_id?: string
    via?: boolean
    side_of_road?: boolean
}

export interface TimeWindow {
    start_time?: string
    end_time?: string
    soft_start_time?: string
    soft_end_time?: string
    cost_per_hour_before_soft_start_time?: number
    cost_per_hour_after_soft_end_time?: number
}

export interface Load {
    amount?: string
}

export interface GoogleVehicle {
    travel_mode?: 'TRAVEL_MODE_UNSPECIFIED' | 'DRIVING' | 'WALKING'
    start_location?: Location
    start_waypoint?: Waypoint
    end_location?: Location
    end_waypoint?: Waypoint
    start_tags?: string[]
    end_tags?: string[]
    start_time_windows?: TimeWindow[]
    end_time_windows?: TimeWindow[]
    travel_duration_multiple?: number
    unloading_policy?: 'UNLOADING_POLICY_UNSPECIFIED' | 'LAST_IN_FIRST_OUT' | 'FIRST_IN_FIRST_OUT'
    load_limits?: Record<string, LoadLimit>
    cost_per_hour?: number
    cost_per_traveled_hour?: number
    cost_per_kilometer?: number
    fixed_cost?: number
    used_if_route_is_empty?: boolean
    route_duration_limit?: RouteDurationLimit
    travel_duration_limit?: TravelDurationLimit
    route_distance_limit?: DistanceLimit
    extra_visit_duration_for_visit_type?: Record<string, string>
    break_rule?: BreakRule
    label?: string
    ignore?: boolean
}

export interface LoadLimit {
    max_load?: string
    soft_max_load?: string
    cost_per_unit_above_soft_max?: number
    start_load_interval?: Interval
    end_load_interval?: Interval
}

export interface Interval {
    min?: string
    max?: string
}

export interface RouteDurationLimit {
    max_duration?: string
    soft_max_duration?: string
    cost_per_hour_after_soft_max?: number
    quadratic_soft_max_duration?: string
    cost_per_square_hour_after_quadratic_soft_max?: number
}

export interface TravelDurationLimit {
    max_duration?: string
}

export interface DistanceLimit {
    max_meters?: string
    soft_max_meters?: string
    cost_per_kilometer_above_soft_max?: number
}

export interface BreakRule {
    break_requests?: BreakRequest[]
    frequency_constraints?: FrequencyConstraint[]
}

export interface BreakRequest {
    earliest_start_time?: string
    latest_start_time?: string
    min_duration?: string
}

export interface FrequencyConstraint {
    min_break_duration?: string
    max_inter_break_duration?: string
}

export interface DurationDistanceMatrix {
    rows?: DurationDistanceMatrixRow[]
    vehicle_start_tag?: string
    vehicle_end_tag?: string
}

export interface DurationDistanceMatrixRow {
    durations?: string[]
    meters?: number[]
}

export interface TransitionAttributes {
    src_tag?: string
    excluded_src_tag?: string
    dst_tag?: string
    excluded_dst_tag?: string
    cost?: number
    cost_per_kilometer?: number
    distance_limit?: DistanceLimit
    delay?: string
}

export interface ShipmentTypeIncompatibility {
    types?: string[]
    incompatibility_mode?:
        | 'INCOMPATIBILITY_MODE_UNSPECIFIED'
        | 'NOT_PERFORMED_BY_SAME_VEHICLE'
        | 'NOT_IN_SAME_VEHICLE_SIMULTANEOUSLY'
}

export interface ShipmentTypeRequirement {
    required_shipment_type_alternatives?: string[]
    dependent_shipment_types?: string[]
    requirement_mode?:
        | 'REQUIREMENT_MODE_UNSPECIFIED'
        | 'PERFORMED_BY_SAME_VEHICLE'
        | 'IN_SAME_VEHICLE_AT_PICKUP_TIME'
        | 'IN_SAME_VEHICLE_AT_DELIVERY_TIME'
}

export interface PrecedenceRule {
    first_index?: number
    first_is_delivery?: boolean
    second_index?: number
    second_is_delivery?: boolean
    offset_duration?: string
}

export interface InterpretationOptions {
    transition_additions?: 'TRANSITION_ADDITION_UNSPECIFIED' | 'ALLOW_ALL' | 'DISALLOW_ALL'
}

/**
 * Google Route Optimization API Response Types
 */

export interface IGoogleRouteOptimizationResponse {
    routes?: ShipmentRoute[]
    skipped_shipments?: SkippedShipment[]
    validation_errors?: ValidationError[]
    metrics?: Metrics
    total_cost?: number
}

export interface ShipmentRoute {
    vehicle_index?: number
    vehicle_label?: string
    vehicle_start_time?: string
    vehicle_end_time?: string
    visits?: Visit[]
    transitions?: Transition[]
    has_traffic_infeasibilities?: boolean
    route_polyline?: EncodedPolyline
    breaks?: Break[]
    metrics?: AggregatedMetrics
    route_costs?: Record<string, number>
    route_total_cost?: number
}

export interface Visit {
    shipment_index?: number
    is_pickup?: boolean
    visit_request_index?: number
    start_time?: string
    load_demands?: Record<string, Load>
    detour?: string
    shipment_label?: string
    visit_label?: string
}

export interface Transition {
    travel_duration?: string
    travel_distance_meters?: number
    traffic_info_unavailable?: boolean
    delay_duration?: string
    break_duration?: string
    wait_duration?: string
    total_duration?: string
    start_time?: string
    route_polyline?: EncodedPolyline
    vehicle_loads?: Record<string, VehicleLoad>
}

export interface VehicleLoad {
    amount?: string
}

export interface Break {
    start_time?: string
    duration?: string
}

export interface EncodedPolyline {
    points?: string
}

export interface AggregatedMetrics {
    performed_shipment_count?: number
    travel_duration?: string
    wait_duration?: string
    delay_duration?: string
    break_duration?: string
    visit_duration?: string
    total_duration?: string
    travel_distance_meters?: number
    max_loads?: Record<string, Load>
}

export interface SkippedShipment {
    index?: number
    label?: string
    reasons?: SkippedShipmentReason[]
}

export interface SkippedShipmentReason {
    code?:
        | 'CODE_UNSPECIFIED'
        | 'NO_VEHICLE'
        | 'DEMAND_EXCEEDS_VEHICLE_CAPACITY'
        | 'CANNOT_BE_PERFORMED_WITHIN_VEHICLE_DISTANCE_LIMIT'
        | 'CANNOT_BE_PERFORMED_WITHIN_VEHICLE_DURATION_LIMIT'
        | 'CANNOT_BE_PERFORMED_WITHIN_VEHICLE_TRAVEL_DURATION_LIMIT'
        | 'CANNOT_BE_PERFORMED_WITHIN_VEHICLE_TIME_WINDOWS'
        | 'VEHICLE_NOT_ALLOWED'
    example_vehicle_index?: number
    example_exceeded_capacity_type?: string
}

export interface ValidationError {
    code?: number
    display_name?: string
    fields?: FieldReference[]
    error_message?: string
    offending_values?: string
}

export interface FieldReference {
    name?: string
    index?: number
    key?: string
}

export interface Metrics {
    aggregated_route_metrics?: AggregatedMetrics
    skipped_mandatory_shipment_count?: number
    used_vehicle_count?: number
    earliest_vehicle_start_time?: string
    latest_vehicle_end_time?: string
    costs?: Record<string, number>
    total_cost?: number
}
