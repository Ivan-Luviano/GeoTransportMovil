import React, { useEffect, useState } from 'react';
import {
View,
Text,
TextInput,
TouchableOpacity,
StyleSheet,
Alert,
} from 'react-native';

import firestore from '@react-native-firebase/firestore';

export default function UserDetailScreen({ route, navigation }: any) {

const { userId } = route.params;

const [user, setUser] = useState<any>(null);

const [nombre, setNombre] = useState('');
const [apellido, setApellido] = useState('');
const [telefono, setTelefono] = useState('');
const [curp, setCurp] = useState('');

useEffect(() => {

cargarUsuario();

}, []);

const cargarUsuario = async () => {

const doc = await firestore()
.collection('users')
.doc(userId)
.get();

const data = doc.data();

setUser(data);

setNombre(data?.nombre || '');
setApellido(data?.apellidos || '');
setTelefono(data?.telefono || '');
setCurp(data?.curp || '');

};

const guardarCambios = async () => {

await firestore()
.collection('users')
.doc(userId)
.update({
nombre,
apellidos: apellido,
telefono,
curp,
});

Alert.alert('Usuario actualizado');

};

const eliminarUsuario = () => {

Alert.alert(
'Eliminar usuario',
'¿Seguro que deseas eliminar este usuario?',
[
{ text: 'Cancelar' },
{
text: 'Eliminar',
style: 'destructive',
onPress: async () => {

await firestore()
.collection('users')
.doc(userId)
.delete();

Alert.alert('Usuario eliminado');

navigation.goBack();

}
}
]
);

};

if (!user) return null;

return (

<View style={styles.container}>

<View style={styles.card}>

<Text style={styles.label}>Nombre</Text>

<TextInput
style={styles.input}
value={nombre}
onChangeText={setNombre}
/>

<Text style={styles.label}>Apellido</Text>

<TextInput
style={styles.input}
value={apellido}
onChangeText={setApellido}
/>

<Text style={styles.label}>Teléfono</Text>

<TextInput
style={styles.input}
value={telefono}
onChangeText={setTelefono}
/>

<Text style={styles.label}>CURP</Text>

<TextInput
style={styles.input}
value={curp}
onChangeText={setCurp}
/>

<TouchableOpacity
style={styles.saveBtn}
onPress={guardarCambios}
>
<Text style={styles.btnText}>
Guardar cambios
</Text>
</TouchableOpacity>

<TouchableOpacity
style={styles.deleteBtn}
onPress={eliminarUsuario}
>
<Text style={styles.btnText}>
Eliminar usuario
</Text>
</TouchableOpacity>

</View>

</View>

);

}

const styles = StyleSheet.create({

container:{
flex:1,
backgroundColor:'#020617',
padding:20
},

card:{
backgroundColor:'#1e293b',
padding:20,
borderRadius:16
},

label:{
color:'#94a3b8',
marginBottom:6
},

input:{
backgroundColor:'#020617',
padding:12,
borderRadius:10,
color:'white',
marginBottom:14
},

saveBtn:{
backgroundColor:'#3b82f6',
padding:14,
borderRadius:12,
alignItems:'center',
marginTop:10
},

deleteBtn:{
backgroundColor:'#ef4444',
padding:14,
borderRadius:12,
alignItems:'center',
marginTop:10
},

btnText:{
color:'white',
fontWeight:'bold'
}

});