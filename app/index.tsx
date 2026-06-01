import { Redirect } from 'expo-router'
import { View, ActivityIndicator } from 'react-native'
import { useAuth } from '@/contexts/AuthContext'

export default function Index() {
  const { token, loading } = useAuth()

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' }}>
        <ActivityIndicator size="large" color="#3d9b24" />
      </View>
    )
  }

  return <Redirect href={token ? '/(tabs)/active' : '/login'} />
}
