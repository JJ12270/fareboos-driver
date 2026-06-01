export interface Driver {
  id: string
  name: string
  email: string
  phone: string
  avatar?: string
  rating: number
  totalDeliveries: number
  status: string
  licenseNumber: string
  licenseExpiry: string
  currentLat?: number
  currentLng?: number
  vehicle?: { plateNumber: string; make: string; model: string }
}

export type ShipmentStatus = 'pending' | 'assigned' | 'in_transit' | 'delivered' | 'delayed' | 'cancelled'
export type ShipmentPriority = 'low' | 'medium' | 'high' | 'urgent'

export interface Shipment {
  id: string
  trackingNumber: string
  status: ShipmentStatus
  priority: ShipmentPriority
  pickupAddress: string
  pickupCity: string
  pickupState: string
  pickupCountry: string
  dropoffAddress: string
  dropoffCity: string
  dropoffState: string
  dropoffCountry: string
  customerName: string
  customerPhone: string
  cargoDescription: string
  weight: number
  weightUnit: string
  price: number
  currency: string
  estimatedDelivery: string
  deliveredAt?: string
  createdAt: string
  updatedAt: string
}
