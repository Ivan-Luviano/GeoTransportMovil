import React, { useState } from 'react';
import {
View,
Text,
TextInput,
TouchableOpacity,
StyleSheet,
Alert,
ActivityIndicator,
ImageBackground,
ScrollView
} from 'react-native';

import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

export default function RegisterScreen({ navigation }: Props) {

const [nombre,setNombre]=useState('');
const [apellidos,setApellidos]=useState('');
const [email,setEmail]=useState('');
const [password,setPassword]=useState('');
const [loading,setLoading]=useState(false);


const handleRegister = async () => {

if(!nombre || !apellidos || !email || !password){

Alert.alert('Error','Todos los campos son obligatorios');
return;

}

if(password.length < 6){

Alert.alert('Error','La contraseña debe tener al menos 6 caracteres');
return;

}

try{

setLoading(true);

const userCredential =
await auth().createUserWithEmailAndPassword(email,password);

const uid = userCredential.user.uid;

await firestore()
.collection('users')
.doc(uid)
.set({

uid,
nombre,
apellidos,
email,
rol:'usuario',
activo:true,
createdAt:firestore.FieldValue.serverTimestamp()

});

Alert.alert('Éxito','Usuario registrado correctamente');

navigation.goBack();

}catch(error:any){

Alert.alert('Error',error.message);

}finally{

setLoading(false);

}

};



return(

<ImageBackground
source={require('../assets/login-bg.png')}
style={styles.background}
resizeMode="cover"
>

<View style={styles.overlay}>

<Text style={styles.title}>
GeoTransport
</Text>

<ScrollView
contentContainerStyle={{paddingBottom:40}}
showsVerticalScrollIndicator={false}
>

<View style={styles.card}>

<Text style={styles.subtitle}>
Crear Cuenta
</Text>

<TextInput
placeholder="Nombre"
placeholderTextColor="#ddd"
style={styles.input}
value={nombre}
onChangeText={setNombre}
/>

<TextInput
placeholder="Apellidos"
placeholderTextColor="#ddd"
style={styles.input}
value={apellidos}
onChangeText={setApellidos}
/>

<TextInput
placeholder="Correo electrónico"
placeholderTextColor="#ddd"
style={styles.input}
keyboardType="email-address"
autoCapitalize="none"
value={email}
onChangeText={setEmail}
/>

<TextInput
placeholder="Contraseña"
placeholderTextColor="#ddd"
style={styles.input}
secureTextEntry
value={password}
onChangeText={setPassword}
/>

<TouchableOpacity
style={styles.button}
onPress={handleRegister}
disabled={loading}
>

{loading ? (
<ActivityIndicator color="white"/>
) : (
<Text style={styles.buttonText}>
Registrar
</Text>
)}

</TouchableOpacity>

<TouchableOpacity
onPress={()=>navigation.goBack()}
>

<Text style={styles.link}>
¿Ya tienes cuenta? Inicia sesión
</Text>

</TouchableOpacity>

</View>

</ScrollView>

</View>

</ImageBackground>

);

}



const styles = StyleSheet.create({

background:{
flex:1,
},

overlay:{
flex:1,
backgroundColor:'rgba(0,0,0,0.6)',
justifyContent:'center',
padding:24,
},

title:{
fontSize:30,
fontWeight:'bold',
color:'white',
textAlign:'center',
marginBottom:30,
},

card:{
backgroundColor:'rgba(255,255,255,0.1)',
padding:24,
borderRadius:20,
},

subtitle:{
fontSize:20,
fontWeight:'bold',
color:'white',
marginBottom:20,
textAlign:'center',
},

input:{
backgroundColor:'rgba(255,255,255,0.2)',
borderRadius:12,
padding:14,
marginBottom:16,
color:'white',
},

button:{
backgroundColor:'#2563eb',
padding:14,
borderRadius:12,
alignItems:'center',
marginTop:10,
},

buttonText:{
color:'white',
fontWeight:'bold',
fontSize:16,
},

link:{
marginTop:20,
textAlign:'center',
color:'#93c5fd',
fontWeight:'500',
},

});