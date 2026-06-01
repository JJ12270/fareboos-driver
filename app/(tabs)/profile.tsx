import { useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from '@/contexts/AuthContext'
import { api } from '@/lib/api'
import { formatDate } from '@/lib/utils'

export default function ProfileScreen() {
  const router = useRouter()
  const { driver, logout } = useAuth()
  const [loggingOut, setLoggingOut] = useState(false)

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          setLoggingOut(true)
          await logout()
          router.replace('/login')
        },
      },
    ])
  }

  if (!driver) return null

  const initials = driver.name
    .split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.avatarBox}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.name}>{driver.name}</Text>
        <Text style={styles.email}>{driver.email}</Text>
        <Text style={styles.phone}>{driver.phone}</Text>
        <View style={[styles.statusPill, driver.status === 'on_delivery' ? styles.pillOrange : styles.pillGreen]}>
          <Ionicons name="ellipse" size={8} color="#fff" />
          <Text style={styles.statusText}>
            {driver.status === 'on_delivery' ? 'On Delivery' : 'Available'}
          </Text>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{driver.totalDeliveries}</Text>
          <Text style={styles.statLabel}>Deliveries</Text>
        </View>
        <View style={[styles.statCard, styles.statCardMiddle]}>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={16} color="#f59e0b" />
            <Text style={styles.statValue}>{driver.rating?.toFixed(1) ?? '—'}</Text>
          </View>
          <Text style={styles.statLabel}>Rating</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>
            {driver.vehicle?.plateNumber ?? '—'}
          </Text>
          <Text style={styles.statLabel}>Vehicle</Text>
        </View>
      </View>

      {/* Vehicle info */}
      {driver.vehicle && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Vehicle</Text>
          <View style={styles.card}>
            <InfoRow icon="car-outline" label="Plate" value={driver.vehicle.plateNumber} />
            <InfoRow icon="build-outline" label="Make / Model" value={`${driver.vehicle.make} ${driver.vehicle.model}`} />
          </View>
        </View>
      )}

      {/* License */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>License</Text>
        <View style={styles.card}>
          <InfoRow icon="card-outline" label="Number" value={driver.licenseNumber} mono />
          <InfoRow icon="calendar-outline" label="Expires" value={formatDate(driver.licenseExpiry)} />
        </View>
      </View>

      {/* Sign out */}
      <View style={styles.section}>
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={handleLogout}
          disabled={loggingOut}
          activeOpacity={0.85}
        >
          {loggingOut ? (
            <ActivityIndicator color="#dc2626" />
          ) : (
            <>
              <Ionicons name="log-out-outline" size={18} color="#dc2626" />
              <Text style={styles.logoutText}>Sign Out</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      <Text style={styles.version}>Fareboos Driver · v1.0</Text>
    </ScrollView>
  )
}

function InfoRow({
  icon,
  label,
  value,
  mono,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name']
  label: string
  value: string
  mono?: boolean
}) {
  return (
    <View style={infoStyles.row}>
      <View style={infoStyles.left}>
        <Ionicons name={icon} size={16} color="#9ca3af" />
        <Text style={infoStyles.label}>{label}</Text>
      </View>
      <Text style={[infoStyles.value, mono && infoStyles.mono]}>{value}</Text>
    </View>
  )
}

const infoStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { fontSize: 13, color: '#6b7280' },
  value: { fontSize: 13, fontWeight: '600', color: '#111827' },
  mono: { fontFamily: 'monospace', fontSize: 12 },
})

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f3f4f6' },
  scroll: { paddingBottom: 40 },

  header: {
    backgroundColor: '#3d9b24',
    alignItems: 'center',
    paddingTop: 56,
    paddingBottom: 28,
    paddingHorizontal: 20,
    gap: 4,
  },
  avatarBox: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  avatarText: { fontSize: 26, fontWeight: '800', color: '#fff' },
  name: { fontSize: 20, fontWeight: '700', color: '#fff' },
  email: { fontSize: 13, color: 'rgba(255,255,255,0.75)' },
  phone: { fontSize: 13, color: 'rgba(255,255,255,0.75)' },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 99,
    marginTop: 8,
  },
  pillGreen: { backgroundColor: 'rgba(255,255,255,0.2)' },
  pillOrange: { backgroundColor: '#f59e0b' },
  statusText: { fontSize: 12, fontWeight: '600', color: '#fff' },

  statsRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: -1,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#fff',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    gap: 4,
  },
  statCardMiddle: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#e5e7eb',
  },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statValue: { fontSize: 18, fontWeight: '700', color: '#111827' },
  statLabel: { fontSize: 11, color: '#6b7280', fontWeight: '500' },

  section: { marginHorizontal: 16, marginBottom: 12 },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#9ca3af',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 16,
  },

  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 50,
    borderRadius: 14,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#fecaca',
  },
  logoutText: { fontSize: 15, fontWeight: '700', color: '#dc2626' },

  version: { textAlign: 'center', fontSize: 12, color: '#9ca3af', marginTop: 8 },
})
