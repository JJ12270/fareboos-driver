import { useCallback, useEffect, useState } from 'react'
import {
  View,
  Text,
  FlatList,
  RefreshControl,
  StyleSheet,
  ActivityIndicator,
} from 'react-native'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { api } from '@/lib/api'
import { cacheShipments, getCachedShipments } from '@/lib/storage'
import { requestLocationPermission } from '@/lib/location'
import { ShipmentCard } from '@/components/ShipmentCard'
import { Shipment } from '@/lib/types'
import { useAuth } from '@/contexts/AuthContext'

export default function ActiveScreen() {
  const router = useRouter()
  const { driver } = useAuth()
  const [shipments, setShipments] = useState<Shipment[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [offline, setOffline] = useState(false)

  const fetchShipments = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true)
    try {
      const data = await api.getShipments()
      setShipments(data)
      cacheShipments(data)
      setOffline(false)
    } catch {
      const cached = await getCachedShipments()
      if (cached.length > 0) {
        setShipments(cached)
        setOffline(true)
      }
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    fetchShipments()
    requestLocationPermission()
  }, [fetchShipments])

  const active = shipments.filter(s => s.status === 'assigned' || s.status === 'in_transit')
  const inTransitCount = shipments.filter(s => s.status === 'in_transit').length

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#3d9b24" />
      </View>
    )
  }

  return (
    <View style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, {driver?.name?.split(' ')[0] ?? 'Driver'} 👋</Text>
          <Text style={styles.sub}>
            {active.length > 0
              ? `${active.length} active · ${inTransitCount} in transit`
              : 'No active shipments'}
          </Text>
        </View>
        <View style={[styles.statusPill, driver?.status === 'on_delivery' ? styles.pillOrange : styles.pillGreen]}>
          <Text style={styles.pillText}>
            {driver?.status === 'on_delivery' ? 'On Delivery' : 'Available'}
          </Text>
        </View>
      </View>

      {offline && (
        <View style={styles.offlineBanner}>
          <Ionicons name="cloud-offline-outline" size={14} color="#92400e" />
          <Text style={styles.offlineText}>Showing cached data — no internet</Text>
        </View>
      )}

      <FlatList
        data={active}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchShipments(true)}
            tintColor="#3d9b24"
            colors={['#3d9b24']}
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="car-sport-outline" size={52} color="#d1d5db" />
            <Text style={styles.emptyTitle}>No active shipments</Text>
            <Text style={styles.emptySub}>Pull down to refresh</Text>
          </View>
        }
        renderItem={({ item }) => (
          <ShipmentCard
            shipment={item}
            onPress={() => router.push(`/delivery/${item.id}`)}
          />
        )}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f3f4f6',
  },
  header: {
    backgroundColor: '#3d9b24',
    paddingTop: 56,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  greeting: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
  },
  sub: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.75)',
    marginTop: 2,
  },
  statusPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 99,
    marginTop: 2,
  },
  pillGreen: { backgroundColor: 'rgba(255,255,255,0.2)' },
  pillOrange: { backgroundColor: '#f59e0b' },
  pillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  offlineBanner: {
    backgroundColor: '#fef3c7',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  offlineText: {
    fontSize: 12,
    color: '#92400e',
    fontWeight: '500',
  },
  list: {
    padding: 16,
    paddingBottom: 32,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 64,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  emptySub: {
    fontSize: 13,
    color: '#9ca3af',
  },
})
