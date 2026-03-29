import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import auth from '@react-native-firebase/auth';

import Feather from 'react-native-vector-icons/Feather';


type Props = NativeStackScreenProps<RootStackParamList, 'AdminHome'>;

export default function AdminMenuScreen({ navigation }: Props) {
  return (
    <View style={styles.container}>

      <Text style={styles.title}>Panel Administrador</Text>

      <View style={styles.grid}>

        <TouchableOpacity
          style={styles.card}
          onPress={() => navigation.navigate('UsersManagement')}
        >
          <Feather name="users" size={28} color="#3b82f6" />
          <Text style={styles.cardText}>Usuarios</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.card}
          onPress={() => navigation.navigate('UnitsManagement')}
        >
          <Feather name="truck" size={28} color="#10b981" />
          <Text style={styles.cardText}>Unidades</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.card}
          onPress={() => navigation.navigate('CreateRoute')}
        >
          <Feather name="map" size={28} color="#f59e0b" />
          <Text style={styles.cardText}>Crear Ruta</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.card}
          onPress={() => navigation.navigate('RoutesManagement')}
        >
          <Feather name="navigation" size={28} color="#8b5cf6" />
          <Text style={styles.cardText}>Rutas</Text>
        </TouchableOpacity>

        <TouchableOpacity
  style={styles.card}
  onPress={() => navigation.navigate('AdminStats')}
>
  <Feather name="bar-chart-2" size={28} color="#22c55e" />
  <Text style={styles.cardText}>Estadísticas</Text>
</TouchableOpacity>

<TouchableOpacity
  style={styles.card}
  onPress={() => navigation.navigate('LiveMap')}
>
  <Feather name="map-pin" size={28} color="#22c55e" />
  <Text style={styles.cardText}>Mapa en vivo</Text>
</TouchableOpacity>

      </View>

      <TouchableOpacity
        style={styles.logout}
        onPress={() => auth().signOut()}
      >
        <Feather name="log-out" size={20} color="white" />
        <Text style={styles.logoutText}>Cerrar sesión</Text>
      </TouchableOpacity>
    </View>

    

  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#0f172a',
    padding: 20,
  },

  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 30,
    textAlign: 'center',
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  card: {
    width: '47%',
    backgroundColor: '#1e293b',
    padding: 25,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 18,
  },

  cardText: {
    marginTop: 10,
    color: 'white',
    fontWeight: 'bold',
    fontSize: 15,
  },

  logout: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ef4444',
    padding: 14,
    borderRadius: 12,
    marginTop: 20,
  },

  logoutText: {
    color: 'white',
    marginLeft: 8,
    fontWeight: 'bold',
  }

});