import * as Location from 'expo-location'
import { api } from './api'

let interval: ReturnType<typeof setInterval> | null = null

export async function requestLocationPermission(): Promise<boolean> {
  const { status } = await Location.requestForegroundPermissionsAsync()
  return status === 'granted'
}

export function startLocationReporting() {
  if (interval) return
  reportOnce()
  interval = setInterval(reportOnce, 60_000)
}

export function stopLocationReporting() {
  if (interval) {
    clearInterval(interval)
    interval = null
  }
}

async function reportOnce() {
  try {
    const { status } = await Location.getForegroundPermissionsAsync()
    if (status !== 'granted') return
    const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced })
    await api.updateLocation(loc.coords.latitude, loc.coords.longitude)
  } catch {
    // no internet or permission revoked — fail silently
  }
}
