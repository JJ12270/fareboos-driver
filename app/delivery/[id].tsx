import { useEffect, useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Linking,
  Platform,
} from 'react-native'
import { useLocalSearchParams, useRouter, Stack } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { api } from '@/lib/api'
import { Shipment } from '@/lib/types'
import { StatusBadge } from '@/components/StatusBadge'
import { formatCurrency, formatDate } from '@/lib/utils'
import { startLocationReporting, stopLocationReporting } from '@/lib/location'

export default function DeliveryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const [shipment, setShipment] = useState<Shipment | null>(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    api.getShipment(id).then(s => {
      setShipment(s as Shipment)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [id])

  const updateStatus = async (status: string, confirmMsg: string) => {
    Alert.alert('Confirm', confirmMsg, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Confirm',
        onPress: async () => {
          setUpdating(true)
          try {
            const updated = await api.updateStatus(id, status)
            setShipment(updated)
            if (status === 'in_transit') {
              startLocationReporting()
            } else {
              stopLocationReporting()
            }
            if (status === 'delivered') {
              Alert.alert('Delivered!', 'Great job. This delivery is complete.', [
                { text: 'OK', onPress: () => router.back() },
              ])
            }
          } catch (err: any) {
            Alert.alert('Error', err.message || 'Failed to update status.')
          } finally {
            setUpdating(false)
          }
        },
      },
    ])
  }

  const callCustomer = () => {
    if (!shipment?.customerPhone) return
    Linking.openURL(`tel:${shipment.customerPhone}`)
  }

  const whatsappCustomer = () => {
    if (!shipment?.customerPhone) return
    const phone = shipment.customerPhone.replace(/\D/g, '')
    Linking.openURL(`https://wa.me/${phone}`)
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#3d9b24" />
      </View>
    )
  }

  if (!shipment) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle-outline" size={40} color="#9ca3af" />
        <Text style={styles.errorText}>Shipment not found</Text>
      </View>
    )
  }

  const isDone = shipment.status === 'delivered' || shipment.status === 'cancelled'

  return (
    <>
      <Stack.Screen
        options={{
          title: shipment.trackingNumber,
          headerStyle: { backgroundColor: '#3d9b24' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: '700', fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' },
        }}
      />
      <ScrollView style={styles.root} contentContainerStyle={styles.scroll}>
        {/* Status card */}
        <View style={styles.statusCard}>
          <View style={styles.statusRow}>
            <StatusBadge status={shipment.status} />
            {shipment.priority === 'urgent' && (
              <View style={styles.urgentBadge}>
                <Ionicons name="flash" size={11} color="#fff" />
                <Text style={styles.urgentText}>URGENT</Text>
              </View>
            )}
            {shipment.priority === 'high' && (
              <View style={styles.highBadge}>
                <Text style={styles.highText}>HIGH</Text>
              </View>
            )}
          </View>
          <Text style={styles.customerName}>{shipment.customerName}</Text>
          <View style={styles.estRow}>
            <Ionicons name="calendar-outline" size={13} color="#6b7280" />
            <Text style={styles.estText}>Est. {formatDate(shipment.estimatedDelivery)}</Text>
          </View>
        </View>

        {/* Route */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Route</Text>
          <View style={styles.routeCard}>
            <View style={styles.routeStop}>
              <View style={styles.dotBlue} />
              <View style={styles.routeStopText}>
                <Text style={styles.routeLabel}>PICKUP</Text>
                <Text style={styles.routeAddress}>{shipment.pickupAddress}</Text>
                <Text style={styles.routeCity}>{shipment.pickupCity}, {shipment.pickupState}</Text>
              </View>
            </View>
            <View style={styles.routeLine} />
            <View style={styles.routeStop}>
              <Ionicons name="location" size={16} color="#3d9b24" style={{ marginTop: 2 }} />
              <View style={styles.routeStopText}>
                <Text style={styles.routeLabel}>DROPOFF</Text>
                <Text style={styles.routeAddress}>{shipment.dropoffAddress}</Text>
                <Text style={styles.routeCity}>{shipment.dropoffCity}, {shipment.dropoffState}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Cargo details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Cargo Details</Text>
          <View style={styles.detailCard}>
            <Row label="Description" value={shipment.cargoDescription} />
            <Row label="Weight" value={`${shipment.weight} ${shipment.weightUnit}`} />
            <Row label="Value" value={formatCurrency(shipment.price, shipment.currency)} highlight />
          </View>
        </View>

        {/* Customer contact */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Customer Contact</Text>
          <View style={styles.contactRow}>
            <TouchableOpacity style={styles.contactBtn} onPress={callCustomer} activeOpacity={0.8}>
              <Ionicons name="call" size={20} color="#3d9b24" />
              <Text style={styles.contactLabel}>Call</Text>
              <Text style={styles.contactPhone}>{shipment.customerPhone}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.contactBtn, styles.waBtn]} onPress={whatsappCustomer} activeOpacity={0.8}>
              <Ionicons name="logo-whatsapp" size={20} color="#25d366" />
              <Text style={[styles.contactLabel, { color: '#25d366' }]}>WhatsApp</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Action buttons */}
        {!isDone && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Actions</Text>
            <View style={styles.actionsCol}>
              {shipment.status === 'assigned' && (
                <TouchableOpacity
                  style={[styles.actionBtn, styles.actionBtnGreen]}
                  onPress={() => updateStatus('in_transit', 'Start this delivery and begin reporting your location?')}
                  disabled={updating}
                  activeOpacity={0.85}
                >
                  {updating ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <>
                      <Ionicons name="navigate" size={18} color="#fff" />
                      <Text style={styles.actionBtnText}>Start Delivery</Text>
                    </>
                  )}
                </TouchableOpacity>
              )}
              {shipment.status === 'in_transit' && (
                <TouchableOpacity
                  style={[styles.actionBtn, styles.actionBtnDarkGreen]}
                  onPress={() => updateStatus('delivered', 'Mark this shipment as delivered?')}
                  disabled={updating}
                  activeOpacity={0.85}
                >
                  {updating ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <>
                      <Ionicons name="checkmark-circle" size={18} color="#fff" />
                      <Text style={styles.actionBtnText}>Mark as Delivered</Text>
                    </>
                  )}
                </TouchableOpacity>
              )}
              {shipment.status !== 'delayed' && (
                <TouchableOpacity
                  style={[styles.actionBtn, styles.actionBtnAmber]}
                  onPress={() => updateStatus('delayed', 'Report a delay on this shipment?')}
                  disabled={updating}
                  activeOpacity={0.85}
                >
                  <Ionicons name="warning" size={18} color="#92400e" />
                  <Text style={[styles.actionBtnText, { color: '#92400e' }]}>Report Delay</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

        {isDone && (
          <View style={styles.doneCard}>
            <Ionicons
              name={shipment.status === 'delivered' ? 'checkmark-circle' : 'alert-circle'}
              size={32}
              color={shipment.status === 'delivered' ? '#16a34a' : '#d97706'}
            />
            <Text style={styles.doneText}>
              {shipment.status === 'delivered'
                ? `Delivered on ${formatDate(shipment.deliveredAt ?? shipment.updatedAt)}`
                : 'This shipment was marked as delayed'}
            </Text>
          </View>
        )}
      </ScrollView>
    </>
  )
}

function Row({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <View style={rowStyles.row}>
      <Text style={rowStyles.label}>{label}</Text>
      <Text style={[rowStyles.value, highlight && rowStyles.highlight]}>{value}</Text>
    </View>
  )
}

const rowStyles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
  label: { fontSize: 13, color: '#6b7280' },
  value: { fontSize: 13, fontWeight: '600', color: '#111827', maxWidth: '60%', textAlign: 'right' },
  highlight: { color: '#3d9b24', fontSize: 15, fontWeight: '700' },
})

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f3f4f6' },
  scroll: { padding: 16, paddingBottom: 40 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  errorText: { fontSize: 15, color: '#6b7280' },

  statusCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    padding: 16,
    marginBottom: 12,
    gap: 6,
  },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  urgentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#ef4444',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 99,
  },
  urgentText: { fontSize: 10, fontWeight: '700', color: '#fff' },
  highBadge: {
    backgroundColor: '#fed7aa',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 99,
  },
  highText: { fontSize: 10, fontWeight: '700', color: '#c2410c' },
  customerName: { fontSize: 18, fontWeight: '700', color: '#111827', marginTop: 4 },
  estRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  estText: { fontSize: 12, color: '#6b7280' },

  section: { marginBottom: 12 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: '#6b7280', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },

  routeCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    padding: 16,
  },
  routeStop: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  routeStopText: { flex: 1, gap: 2 },
  routeLabel: { fontSize: 10, fontWeight: '700', color: '#9ca3af', letterSpacing: 0.5 },
  routeAddress: { fontSize: 14, fontWeight: '600', color: '#111827' },
  routeCity: { fontSize: 12, color: '#6b7280' },
  routeLine: { width: 1, height: 16, backgroundColor: '#e5e7eb', marginLeft: 7, marginVertical: 6 },
  dotBlue: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#3b82f6', marginTop: 4, flexShrink: 0 },

  detailCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 16,
    paddingVertical: 4,
    gap: 0,
  },

  contactRow: { flexDirection: 'row', gap: 10 },
  contactBtn: {
    flex: 1,
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#86efac',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    gap: 4,
  },
  waBtn: {
    backgroundColor: '#f0fdf4',
    borderColor: '#86efac',
  },
  contactLabel: { fontSize: 12, fontWeight: '600', color: '#3d9b24' },
  contactPhone: { fontSize: 11, color: '#6b7280' },

  actionsCol: { gap: 10 },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: 14,
  },
  actionBtnGreen: { backgroundColor: '#3d9b24' },
  actionBtnDarkGreen: { backgroundColor: '#16a34a' },
  actionBtnAmber: { backgroundColor: '#fef3c7', borderWidth: 1, borderColor: '#fcd34d' },
  actionBtnText: { fontSize: 15, fontWeight: '700', color: '#fff' },

  doneCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    padding: 20,
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  doneText: { fontSize: 14, color: '#374151', fontWeight: '500', textAlign: 'center' },
})
