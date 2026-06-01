import { useCallback, useEffect, useState } from 'react'
import {
  View,
  Text,
  FlatList,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
} from 'react-native'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { api } from '@/lib/api'
import { Shipment } from '@/lib/types'
import { formatCurrency, formatDate } from '@/lib/utils'
import { StatusBadge } from '@/components/StatusBadge'

export default function CompletedScreen() {
  const router = useRouter()
  const [shipments, setShipments] = useState<Shipment[]>([])
  const [refreshing, setRefreshing] = useState(false)

  const fetchShipments = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true)
    try {
      const data = await api.getShipments()
      setShipments(data.filter(s => s.status === 'delivered' || s.status === 'delayed'))
    } catch {
      // no-op — use whatever is already showing
    } finally {
      setRefreshing(false)
    }
  }, [])

  useEffect(() => { fetchShipments() }, [fetchShipments])

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.title}>History</Text>
        <Text style={styles.sub}>{shipments.length} deliveries</Text>
      </View>

      <FlatList
        data={shipments}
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
            <Ionicons name="checkmark-circle-outline" size={52} color="#d1d5db" />
            <Text style={styles.emptyTitle}>No completed deliveries</Text>
            <Text style={styles.emptySub}>Completed deliveries appear here</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => router.push(`/delivery/${item.id}`)}
            activeOpacity={0.75}
          >
            <View style={styles.cardTop}>
              <Text style={styles.tracking}>{item.trackingNumber}</Text>
              <StatusBadge status={item.status} />
            </View>
            <View style={styles.cardRoute}>
              <Ionicons name="location-outline" size={13} color="#9ca3af" />
              <Text style={styles.routeText} numberOfLines={1}>
                {item.pickupCity} → {item.dropoffCity}
              </Text>
            </View>
            <View style={styles.cardBottom}>
              <View style={styles.dateRow}>
                <Ionicons name="calendar-outline" size={12} color="#9ca3af" />
                <Text style={styles.dateText}>
                  {item.deliveredAt ? formatDate(item.deliveredAt) : formatDate(item.estimatedDelivery)}
                </Text>
              </View>
              <Text style={styles.price}>{formatCurrency(item.price, item.currency)}</Text>
            </View>
          </TouchableOpacity>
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
  header: {
    backgroundColor: '#3d9b24',
    paddingTop: 56,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#fff',
  },
  sub: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.75)',
    marginTop: 2,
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
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  tracking: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
    fontFamily: 'monospace',
  },
  cardRoute: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 8,
  },
  routeText: {
    fontSize: 12,
    color: '#6b7280',
    flex: 1,
  },
  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dateText: {
    fontSize: 12,
    color: '#6b7280',
  },
  price: {
    fontSize: 14,
    fontWeight: '700',
    color: '#3d9b24',
  },
})
