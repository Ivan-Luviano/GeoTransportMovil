import React, { useEffect, useState } from 'react';
import MapView, { Polyline } from 'react-native-maps';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';

export default function MapScreen() {
  const [coordinates, setCoordinates] = useState<
    { latitude: number; longitude: number }[]
  >([]);

  const [routeColor, setRouteColor] = useState('#FF0000');

  useEffect(() => {
    const cargarRuta = async () => {
      const rutaDoc = await firestore()
        .collection('rutas')
        .doc('rutaPrincipal')
        .get();

      if (rutaDoc.exists()) {
        setRouteColor(rutaDoc.data()?.color);
      }

      const puntosSnapshot = await firestore()
        .collection('rutas')
        .doc('rutaPrincipal')
        .collection('puntos')
        .orderBy('orden')
        .get();

      const coords = puntosSnapshot.docs.map(doc => ({
        latitude: doc.data().lat,
        longitude: doc.data().lng,
      }));

      setCoordinates(coords);
    };

    cargarRuta();
  }, []);

  const handleLogout = async () => {
    await auth().signOut();
  };

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: 18.900000,
          longitude: -100.145000,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
      >
        {coordinates.length > 0 && (
          <Polyline
            coordinates={coordinates}
            strokeColor={routeColor}
            strokeWidth={4}
          />
        )}
      </MapView>
      {/* Botón flotante */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={{ color: 'white', fontWeight: 'bold' }}>
          Cerrar sesión
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  logoutButton: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    backgroundColor: 'red',
    padding: 12,
    borderRadius: 10,
    elevation: 5,
  },
});