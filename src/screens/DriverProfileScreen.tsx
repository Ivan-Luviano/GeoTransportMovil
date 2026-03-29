import React, { useEffect, useState } from 'react';
import {
View,
Text,
TextInput,
TouchableOpacity,
StyleSheet,
Alert,
ScrollView,
Image
} from 'react-native';

import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';

import { launchImageLibrary } from 'react-native-image-picker';

import Feather from 'react-native-vector-icons/Feather';

export default function DriverProfileScreen(){

const user = auth().currentUser;

const [nombre,setNombre] = useState('');
const [apellido,setApellido] = useState('');
const [telefono,setTelefono] = useState('');
const [curp,setCurp] = useState('');
const [foto,setFoto] = useState('');

useEffect(()=>{
cargarDatos();
},[]);


const cargarDatos = async()=>{

const doc = await firestore()
.collection('users')
.doc(user?.uid)
.get();

const data = doc.data();

setNombre(data?.nombre || '');
setApellido(data?.apellidos || '');
setTelefono(data?.telefono || '');
setCurp(data?.curp || '');

if(data?.foto){
setFoto(data.foto);
}

};


const guardar = async()=>{

await firestore()
.collection('users')
.doc(user?.uid)
.update({
nombre,
apellidos:apellido,
telefono,
curp
});

Alert.alert("Perfil actualizado");

};


const seleccionarImagen = async()=>{

const result:any = await launchImageLibrary({
mediaType:'photo',
quality:0.8
});

if(result.didCancel) return;

const uri = result.assets[0].uri.replace("file://", "");
subirImagen(uri);

};

const subirImagen = async (uri: string) => {

try {

if(!uri){
Alert.alert("No se seleccionó imagen");
return;
}

const filename = `perfil_${user?.uid}.jpg`;

const reference = storage().ref(`perfiles/${filename}`);

console.log("Subiendo imagen:", uri);

await reference.putFile(uri);

const url = await reference.getDownloadURL();

await firestore()
.collection("users")
.doc(user?.uid)
.set(
{
foto: url
},
{ merge: true }
);

setFoto(url);

Alert.alert("Foto actualizada");

} catch (error) {

console.log("ERROR STORAGE:", error);

Alert.alert("Error al subir imagen");

}

};


const cerrarSesion = async()=>{
await auth().signOut();
};


return(

<ScrollView style={styles.container}>

<View style={styles.header}>

<TouchableOpacity
style={styles.avatar}
onPress={seleccionarImagen}
>

{foto ?

<Image
source={{ uri:foto }}
style={styles.avatarImage}
/>

:

<Feather name="camera" size={28} color="white"/>

}

</TouchableOpacity>

<Text style={styles.email}>
{user?.email}
</Text>

</View>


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
onPress={guardar}
>

<Text style={styles.btnText}>
Guardar cambios
</Text>

</TouchableOpacity>

</View>


<TouchableOpacity
style={styles.logoutBtn}
onPress={cerrarSesion}
>

<Text style={styles.btnText}>
Cerrar sesión
</Text>

</TouchableOpacity>

</ScrollView>

);

}


const styles = StyleSheet.create({

container:{
flex:1,
backgroundColor:'#020617'
},

header:{
alignItems:'center',
paddingTop:40,
paddingBottom:20
},

avatar:{
width:100,
height:100,
borderRadius:50,
backgroundColor:'#334155',
justifyContent:'center',
alignItems:'center',
overflow:'hidden'
},

avatarImage:{
width:'100%',
height:'100%'
},

email:{
color:'#94a3b8',
marginTop:10
},

card:{
backgroundColor:'#1e293b',
margin:20,
padding:20,
borderRadius:18
},

label:{
color:'#94a3b8',
marginBottom:6
},

input:{
backgroundColor:'#020617',
padding:14,
borderRadius:12,
color:'white',
marginBottom:14
},

saveBtn:{
backgroundColor:'#3b82f6',
padding:16,
borderRadius:14,
alignItems:'center'
},

logoutBtn:{
backgroundColor:'#ef4444',
marginHorizontal:20,
padding:16,
borderRadius:14,
alignItems:'center',
marginBottom:40
},

btnText:{
color:'white',
fontWeight:'bold'
}

});