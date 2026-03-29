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
} from 'react-native';

import auth from '@react-native-firebase/auth';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {

const [email, setEmail] = useState('');
const [password, setPassword] = useState('');
const [loading, setLoading] = useState(false);



const handleLogin = async () => {

if (!email || !password) {
Alert.alert('Error', 'Todos los campos son obligatorios');
return;
}

try {

setLoading(true);

await auth().signInWithEmailAndPassword(email, password);

} catch (error: any) {

Alert.alert('Error', 'Correo o contraseña incorrectos');

} finally {

setLoading(false);

}

};


const recuperarPassword = async () => {

if (!email) {

Alert.alert(
'Recuperar contraseña',
'Ingresa tu correo para enviarte el enlace'
);

return;

}

try {

await auth().sendPasswordResetEmail(email);

Alert.alert(
'Correo enviado',
'Te enviamos un enlace para recuperar tu contraseña'
);

} catch (error) {

Alert.alert(
'Error',
'No se pudo enviar el correo de recuperación'
);

}

};


return (

<ImageBackground
source={require('../assets/login-bg.png')}
style={styles.background}
resizeMode="cover"
>

<View style={styles.overlay}>

<Text style={styles.title}>GeoTransport</Text>

<View style={styles.card}>

<Text style={styles.subtitle}>Iniciar Sesión</Text>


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
onPress={handleLogin}
disabled={loading}
>

{loading ? (
<ActivityIndicator color="white" />
) : (
<Text style={styles.buttonText}>Ingresar</Text>
)}

</TouchableOpacity>


{}

<TouchableOpacity onPress={recuperarPassword}>
<Text style={styles.forgot}>
¿Olvidaste tu contraseña?
</Text>
</TouchableOpacity>


<TouchableOpacity
onPress={() => navigation.navigate('Register')}
>

<Text style={styles.link}>
¿No tienes cuenta? Regístrate
</Text>

</TouchableOpacity>


</View>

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

forgot:{
marginTop:14,
textAlign:'center',
color:'#cbd5f5',
fontSize:14,
},

link:{
marginTop:20,
textAlign:'center',
color:'#93c5fd',
fontWeight:'500',
},

});