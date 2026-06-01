import { View, Text, StyleSheet } from 'react-native'
import { ShipmentStatus } from '@/lib/types'

const STATUS_CONFIG: Record<ShipmentStatus, { label: string; bg: string; text: string }> = {
  pending:    { label: 'Pending',    bg: '#f3f4f6', text: '#6b7280' },
  assigned:   { label: 'Assigned',   bg: '#dbeafe', text: '#1d4ed8' },
  in_transit: { label: 'In Transit', bg: '#dcfce7', text: '#16a34a' },
  delivered:  { label: 'Delivered',  bg: '#d1fae5', text: '#059669' },
  delayed:    { label: 'Delayed',    bg: '#fef3c7', text: '#d97706' },
  cancelled:  { label: 'Cancelled',  bg: '#fee2e2', text: '#dc2626' },
}

export function StatusBadge({ status }: { status: ShipmentStatus }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending
  return (
    <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
      <Text style={[styles.text, { color: cfg.text }]}>{cfg.label}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 11,
    fontWeight: '600',
  },
})
