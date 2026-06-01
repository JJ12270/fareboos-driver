import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { Shipment } from '@/lib/types'
import { StatusBadge } from './StatusBadge'

interface Props {
  shipment: Shipment
  onPress: () => void
}

const PRIORITY_COLOR: Record<string, string> = {
  urgent: '#ef4444',
  high: '#f97316',
  medium: '#6b7280',
  low: '#9ca3af',
}

export function ShipmentCard({ shipment, onPress }: Props) {
  const isTransit = shipment.status === 'in_transit'

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.75}>
      <View style={styles.row}>
        <View style={[styles.iconBox, isTransit ? styles.iconBoxGreen : styles.iconBoxBlue]}>
          <Ionicons name="cube-outline" size={20} color={isTransit ? '#16a34a' : '#2563eb'} />
        </View>
        <View style={styles.content}>
          <Text style={styles.tracking}>{shipment.trackingNumber}</Text>
          <Text style={styles.customer} numberOfLines={1}>{shipment.customerName}</Text>
          <View style={styles.routeRow}>
            <Ionicons name="ellipse" size={7} color="#3b82f6" />
            <Text style={styles.routeText} numberOfLines={1}>{shipment.pickupCity}</Text>
            <Ionicons name="arrow-forward" size={10} color="#9ca3af" />
            <Ionicons name="location" size={10} color="#3d9b24" />
            <Text style={styles.routeText} numberOfLines={1}>{shipment.dropoffCity}</Text>
          </View>
          <View style={styles.metaRow}>
            <StatusBadge status={shipment.status} />
            {(shipment.priority === 'urgent' || shipment.priority === 'high') && (
              <Text style={[styles.priority, { color: PRIORITY_COLOR[shipment.priority] }]}>
                {shipment.priority.toUpperCase()}
              </Text>
            )}
          </View>
        </View>
        <Ionicons name="chevron-forward" size={18} color="#9ca3af" />
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  iconBoxGreen: { backgroundColor: '#dcfce7' },
  iconBoxBlue: { backgroundColor: '#dbeafe' },
  content: {
    flex: 1,
    gap: 3,
  },
  tracking: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
  },
  customer: {
    fontSize: 12,
    color: '#6b7280',
  },
  routeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  routeText: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '500',
    maxWidth: 80,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  priority: {
    fontSize: 10,
    fontWeight: '700',
  },
})
