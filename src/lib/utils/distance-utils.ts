export function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371
    const dLat = toRadians(lat2 - lat1)
    const dLng = toRadians(lng2 - lng1)

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2)

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

    return R * c
}

function toRadians(degrees: number): number {
    return degrees * (Math.PI / 180)
}

export function calculateMaxDistance(
    centerLat: number,
    centerLng: number,
    points: Array<{ lat: number; lng: number }>,
): number {
    let maxDistance = 0

    points.forEach(point => {
        const distance = calculateDistance(centerLat, centerLng, point.lat, point.lng)
        if (distance > maxDistance) {
            maxDistance = distance
        }
    })

    return maxDistance
}

export function calculateMaxDistanceBetweenPoints(points: Array<{ lat: number; lng: number }>): number {
    if (points.length < 2) return 0

    let maxDistance = 0

    for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
            const distance = calculateDistance(points[i].lat, points[i].lng, points[j].lat, points[j].lng)
            if (distance > maxDistance) {
                maxDistance = distance
            }
        }
    }

    return maxDistance
}

export function filterPointsByDistance<T extends { id: number; lat: number; lng: number }>(
    centerLat: number,
    centerLng: number,
    points: T[],
    maxDistance: number,
): T[] {
    return points.filter(point => {
        const distance = calculateDistance(centerLat, centerLng, point.lat, point.lng)
        return distance <= maxDistance
    })
}
