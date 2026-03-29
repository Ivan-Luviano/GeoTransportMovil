import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Text } from 'react-native';

import MapView, { Marker, Polyline } from 'react-native-maps';
import firestore from '@react-native-firebase/firestore';

type Unidad = {
  id: string;
  lat: number;
  lng: number;
  numero?: string;
  rutaId?: string;
};

type Punto = {
  latitude: number;
  longitude: number;
};

export default function AdminLiveMapScreen() {

  const [unidades, setUnidades] = useState<Unidad[]>([]);
  const [ruta, setRuta] = useState<Punto[]>([]);

  useEffect(() => {

    const unsubscribe = firestore()
      .collection('unidades')
      .where('enServicio', '==', true)
      .onSnapshot(async snapshot => {

        const lista: Unidad[] = [];

        for (const doc of snapshot.docs) {

          const data = doc.data();

          if (data?.ubicacion) {

            lista.push({
              id: doc.id,
              lat: data.ubicacion.lat,
              lng: data.ubicacion.lng,
              numero: data.numero,
              rutaId: data.rutaId
            });

            if (data.rutaId) {
              cargarRuta(data.rutaId);
            }

          }

        }

        setUnidades(lista);

      });

    return unsubscribe;

  }, []);

  const cargarRuta = async (rutaId: string) => {

    const snapshot = await firestore()
      .collection('rutas')
      .doc(rutaId)
      .collection('puntos')
      .orderBy('orden') // 🔑 IMPORTANTE
      .get();

    const puntos: Punto[] = [];

    snapshot.forEach(doc => {

      const data = doc.data();

      puntos.push({
        latitude: data.lat,
        longitude: data.lng
      });

    });

    setRuta(puntos);

  };

  return (

    <View style={styles.container}>

      <MapView
        style={styles.map}
        initialRegion={{
          latitude: 18.903,
          longitude: -100.152,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05
        }}
      >

        {/* RUTA */}

        {ruta.length > 0 && (

          <Polyline
            coordinates={ruta}
            strokeWidth={3}
            strokeColor="#2563eb"
          />

        )}

        {/* UNIDADES */}

        {unidades.map(unidad => (

          <Marker
            key={unidad.id}
            coordinate={{
              latitude: unidad.lat,
              longitude: unidad.lng
            }}
          >

            <View style={styles.marker}>

              <Text style={{ fontSize: 16 }}>🚐</Text>

              <Text style={styles.markerText}>
                {unidad.numero}
              </Text>

            </View>

          </Marker>

        ))}

      </MapView>

      {/* PANEL */}

      <View style={styles.info}>

        <Text style={styles.text}>
          Unidades activas: {unidades.length}
        </Text>

      </View>

    </View>

  );

}

const styles = StyleSheet.create({

  container: {
    flex: 1
  },

  map: {
    flex: 1
  },

  info: {
    position: 'absolute',
    top: 20,
    left: 20,
    backgroundColor: '#0f172a',
    padding: 12,
    borderRadius: 10
  },

  text: {
    color: 'white',
    fontWeight: 'bold'
  },

  marker: {
    backgroundColor: '#22c55e',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 20,
    alignItems: 'center'
  },

  markerText: {
    color: 'white',
    fontWeight: 'bold'
  }

});