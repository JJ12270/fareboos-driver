import * as SecureStore from 'expo-secure-store'
import { Driver, Shipment } from './types'

export const getToken = () => SecureStore.getItemAsync('driver_jwt')
export const saveToken = (t: string) => SecureStore.setItemAsync('driver_jwt', t)
export const deleteToken = () => SecureStore.deleteItemAsync('driver_jwt')

export const getDriver = async (): Promise<Driver | null> => {
  const raw = await SecureStore.getItemAsync('driver_profile')
  return raw ? JSON.parse(raw) : null
}
export const saveDriver = (d: Driver) =>
  SecureStore.setItemAsync('driver_profile', JSON.stringify(d))
export const deleteDriver = () => SecureStore.deleteItemAsync('driver_profile')

export const getCachedShipments = async (): Promise<Shipment[]> => {
  const raw = await SecureStore.getItemAsync('cached_shipments')
  return raw ? JSON.parse(raw) : []
}
export const cacheShipments = (s: Shipment[]) =>
  SecureStore.setItemAsync('cached_shipments', JSON.stringify(s))
