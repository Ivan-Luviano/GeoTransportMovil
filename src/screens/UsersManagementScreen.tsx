import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  TextInput,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import firestore from '@react-native-firebase/firestore';
import { useNavigation } from '@react-navigation/native';

type Usuario = {
  id: string;
  nombre: string;
  apellidos: string;
  email: string;
  rol?: string;
  
};

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

export default function UsersManagementScreen() {
  const navigation = useNavigation<any>();

  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    const unsubscribe = firestore()
      .collection('users')
      .onSnapshot(snapshot => {

        const lista: Usuario[] = snapshot.docs.map(doc => ({
          id: doc.id,
          ...(doc.data() as any),
        }));

        setUsuarios(lista);
      });

    return unsubscribe;
  }, []);

  const cambiarRol = async (id: string, nuevoRol: string) => {

    LayoutAnimation.easeInEaseOut();

    try {

      await firestore()
        .collection('users')
        .doc(id)
        .update({
          rol: nuevoRol,
        });

    } catch {

      Alert.alert('Error', 'No se pudo cambiar el rol');

    }
  };

  const getRoleColor = (rol?: string) => {

    switch (rol) {
      case 'admin':
        return '#ef4444';

      case 'chofer':
        return '#3b82f6';

      default:
        return '#22c55e';
    }

  };

  const usuariosFiltrados = usuarios.filter(u =>
    `${u.nombre} ${u.apellidos} ${u.email}`
      .toLowerCase()
      .includes(busqueda.toLowerCase())
  );

  const totalUsuarios = usuarios.filter(
    u => u.rol === 'usuario' || !u.rol
  ).length;

  const totalChoferes = usuarios.filter(
    u => u.rol === 'chofer'
  ).length;

  const totalAdmins = usuarios.filter(
    u => u.rol === 'admin'
  ).length;

  return (

    <View style={styles.container}>

      {/* CONTADORES */}
      <View style={styles.statsContainer}>

        <View style={[styles.statCard, { backgroundColor: '#22c55e' }]}>
          <Text style={styles.statNumber}>{totalUsuarios}</Text>
          <Text style={styles.statLabel}>Usuarios</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: '#3b82f6' }]}>
          <Text style={styles.statNumber}>{totalChoferes}</Text>
          <Text style={styles.statLabel}>Choferes</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: '#ef4444' }]}>
          <Text style={styles.statNumber}>{totalAdmins}</Text>
          <Text style={styles.statLabel}>Admins</Text>
        </View>

      </View>

      {/* BUSCADOR */}
      <TextInput
        placeholder="Buscar usuario..."
        placeholderTextColor="#94a3b8"
        style={styles.search}
        value={busqueda}
        onChangeText={setBusqueda}
      />

      <FlatList
        data={usuariosFiltrados}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (

          <View style={styles.card}>

            <View style={styles.header}>

              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {item.nombre?.charAt(0)}
                </Text>
              </View>

              <View style={{ flex: 1 }}>

                <Text style={styles.name}>
                  {item.nombre} {item.apellidos}
                </Text>

                <Text style={styles.email}>
                  {item.email}
                </Text>

              </View>

              <View
                style={[
                  styles.roleBadge,
                  { backgroundColor: getRoleColor(item.rol) },
                ]}
              >
                <Text style={styles.roleText}>
                  {(item.rol ?? 'usuario').toUpperCase()}
                </Text>
              </View>

            </View>

            <View style={styles.buttons}>

              <TouchableOpacity
                style={[styles.roleBtn, { backgroundColor: '#22c55e' }]}
                onPress={() => cambiarRol(item.id, 'usuario')}
              >
                <Text style={styles.btnText}>Usuario</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.roleBtn, { backgroundColor: '#3b82f6' }]}
                onPress={() => cambiarRol(item.id, 'chofer')}
              >
                <Text style={styles.btnText}>Chofer</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.roleBtn, { backgroundColor: '#ef4444' }]}
                onPress={() => cambiarRol(item.id, 'admin')}
              >
                <Text style={styles.btnText}>Admin</Text>
              </TouchableOpacity>

<TouchableOpacity
  style={styles.card}
  onPress={() => navigation.navigate('UserDetail', { userId: item.id })}
></TouchableOpacity>

            </View>

          </View>

        )}
      />

    </View>

  );

}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#0f172a',
    padding: 16,
  },

  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },

  statCard: {
    width: '30%',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },

  statNumber: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },

  statLabel: {
    color: 'white',
    fontSize: 12,
  },

  search: {
    backgroundColor: '#1e293b',
    borderRadius: 10,
    padding: 10,
    marginBottom: 14,
    color: 'white',
  },

  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,

    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,

    elevation: 5,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },

  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  avatarText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 18,
  },

  name: {
    fontSize: 16,
    fontWeight: 'bold',
  },

  email: {
    color: '#64748b',
    fontSize: 13,
  },

  roleBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },

  roleText: {
    color: 'white',
    fontSize: 11,
    fontWeight: 'bold',
  },

  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  roleBtn: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
  },

  btnText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 12,
  },

});