import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  Image,
} from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';
import { launchImageLibrary } from 'react-native-image-picker';
import Feather from 'react-native-vector-icons/Feather';

export default function ProfileScreen() {
  const user = auth().currentUser;

  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [telefono, setTelefono] = useState('');
  const [curp, setCurp] = useState('');
  const [photoURL, setPhotoURL] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user?.uid) return;

    const unsubscribe = firestore()
      .collection('users')
      .doc(user.uid)
      .onSnapshot(doc => {
        if (!doc || !doc.exists()) return;

        const data = doc.data();
        setNombre(data?.nombre || '');
        setApellido(data?.apellido || '');
        setTelefono(data?.telefono || '');
        setCurp(data?.curp || '');
        setPhotoURL(data?.photoURL || null);
      });

    return unsubscribe;
  }, [user]);

  const seleccionarImagen = async () => {
    const result = await launchImageLibrary({ mediaType: 'photo' });

    if (result.assets && result.assets.length > 0) {
      const image = result.assets[0];
      if (image.uri) {
        subirImagen(image.uri);
      }
    }
  };

  const subirImagen = async (uri: string) => {
    if (!user?.uid) return;

    try {
      const reference = storage().ref(`profilePhotos/${user.uid}.jpg`);

      await reference.putFile(uri);

      const url = await reference.getDownloadURL();

      await firestore().collection('users').doc(user.uid).update({
        photoURL: url,
      });

      setPhotoURL(url);

    } catch (error) {
      console.log('Error subiendo imagen:', error);
      Alert.alert('Error', 'No se pudo subir la imagen');
    }
  };

  const validarDatos = () => {
    if (!nombre.trim()) {
      Alert.alert('Error', 'El nombre es obligatorio');
      return false;
    }

    if (telefono && telefono.length < 10) {
      Alert.alert('Error', 'Número inválido');
      return false;
    }

    if (curp && curp.length !== 18) {
      Alert.alert('Error', 'CURP inválido');
      return false;
    }

    return true;
  };

  const guardarCambios = async () => {
    if (!validarDatos() || !user?.uid) return;

    try {
      setLoading(true);

      await firestore().collection('users').doc(user.uid).update({
        nombre,
        apellido,
        telefono,
        curp,
      });

      Alert.alert('Éxito', 'Perfil actualizado');
    } catch {
      Alert.alert('Error', 'No se pudo actualizar');
    } finally {
      setLoading(false);
    }
  };

  const cambiarPassword = async () => {
    if (!user?.email) return;

    await auth().sendPasswordResetEmail(user.email);
    Alert.alert('Correo enviado', 'Revisa tu correo');
  };

  const cerrarSesion = async () => {
    await auth().signOut();
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={seleccionarImagen}>
          {photoURL ? (
            <Image
              source={{ uri: photoURL }}
              style={styles.avatar}
              onError={() => setPhotoURL(null)}
            />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Feather name="camera" size={30} color="white" />
            </View>
          )}
        </TouchableOpacity>

        <Text style={styles.email}>{user?.email}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Nombre</Text>
        <TextInput style={styles.input} value={nombre} onChangeText={setNombre} />

        <Text style={styles.label}>Apellido</Text>
        <TextInput style={styles.input} value={apellido} onChangeText={setApellido} />

        <Text style={styles.label}>Teléfono</Text>
        <TextInput
          style={styles.input}
          value={telefono}
          onChangeText={setTelefono}
          keyboardType="numeric"
        />

        <Text style={styles.label}>CURP</Text>
        <TextInput style={styles.input} value={curp} onChangeText={setCurp} />

        <TouchableOpacity
          style={styles.saveButton}
          onPress={guardarCambios}
          disabled={loading}
        >
          <Text style={styles.saveText}>
            {loading ? 'Guardando...' : 'Guardar cambios'}
          </Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.optionButton} onPress={cambiarPassword}>
        <Text style={styles.optionText}>Cambiar contraseña</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutButton} onPress={cerrarSesion}>
        <Text style={styles.logoutText}>Cerrar sesión</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },

  header: {
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 30,
    backgroundColor: '#020617',
  },

  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
  },

  avatarPlaceholder: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#334155',
    justifyContent: 'center',
    alignItems: 'center',
  },

  email: {
    color: '#94a3b8',
    marginTop: 10,
  },

  card: {
    backgroundColor: '#1e293b',
    margin: 20,
    padding: 20,
    borderRadius: 20,
  },

  label: {
    color: '#94a3b8',
    marginTop: 15,
  },

  input: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 12,
    color: 'white',
    marginTop: 5,
  },

  saveButton: {
    backgroundColor: '#3b82f6',
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
    marginTop: 25,
  },

  saveText: {
    color: 'white',
    fontWeight: 'bold',
  },

  optionButton: {
    marginHorizontal: 20,
    backgroundColor: '#334155',
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 10,
  },

  optionText: {
    color: 'white',
  },

  logoutButton: {
    marginHorizontal: 20,
    marginTop: 10,
    marginBottom: 40,
    backgroundColor: '#ef4444',
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
  },

  logoutText: {
    color: 'white',
    fontWeight: 'bold',
  },
});