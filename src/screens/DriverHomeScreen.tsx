import React, { useState, useRef, useEffect } from 'react';
import {
View,
Text,
TouchableOpacity,
StyleSheet,
Alert,
PermissionsAndroid,
Platform
} from 'react-native';

import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import Geolocation from '@react-native-community/geolocation';
import Feather from 'react-native-vector-icons/Feather';

export default function DriverHomeScreen({ navigation }: any) {

const [enServicio,setEnServicio]=useState(false);
const [nombreRuta,setNombreRuta]=useState<string | null>(null);

const watchId=useRef<number | null>(null);
const recorridoId=useRef<string | null>(null);
const rutaRecorrida=useRef<any[]>([]);

const user=auth().currentUser;


/* =========================
CARGAR RUTA ASIGNADA
========================= */

useEffect(()=>{

const cargarRuta = async()=>{

if(!user) return;

const snapshot=await firestore()
.collection('unidades')
.where('choferId','==',user.uid)
.get();

snapshot.forEach(async doc=>{

const data = doc.data();

if(data.rutaId){

const rutaDoc = await firestore()
.collection('rutas')
.doc(data.rutaId)
.get();

if(rutaDoc.exists()){

setNombreRuta(rutaDoc.data()?.nombre);

}

}

});

};

cargarRuta();

},[]);



/* =========================
PERMISOS
========================= */

const solicitarPermiso=async()=>{

if(Platform.OS==='android'){

const granted=await PermissionsAndroid.request(
PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
);

return granted===PermissionsAndroid.RESULTS.GRANTED;

}

return true;

};



/* =========================
INICIAR SERVICIO
========================= */

const iniciarServicio=async()=>{

if(!user)return;

const permiso=await solicitarPermiso();

if(!permiso){

Alert.alert("Permiso de ubicación denegado");
return;

}

const snapshot=await firestore()
.collection('unidades')
.where('choferId','==',user.uid)
.get();

let unidadId = null
let rutaId = null

snapshot.forEach(doc=>{

unidadId = doc.id

const data = doc.data()

rutaId = data.rutaId || null

})

const recorrido = await firestore()
.collection('recorridos')
.add({

choferId: user.uid,
unidadId: unidadId,
rutaId: rutaId,

startTime: firestore.FieldValue.serverTimestamp(),

estado: "activo",

rutaRecorrida: []

})

recorridoId.current=recorrido.id;

rutaRecorrida.current=[];

setEnServicio(true);


watchId.current=Geolocation.watchPosition(

async position=>{

const { latitude, longitude } = position.coords;

rutaRecorrida.current.push({

lat:latitude,
lng:longitude,
timestamp:Date.now()

});

snapshot.forEach(doc=>{

doc.ref.update({

enServicio:true,

ubicacion:{
lat:latitude,
lng:longitude,
updatedAt:firestore.FieldValue.serverTimestamp()
}

});

});

},

error=>{

Alert.alert("Error ubicación",error.message);

},

{
enableHighAccuracy:true,
distanceFilter:5,
interval:5000
}

);

};



/* =========================
DETENER SERVICIO
========================= */

const detenerServicio=async()=>{

if(!user)return;

if(watchId.current!==null){

Geolocation.clearWatch(watchId.current);

}

const snapshot=await firestore()
.collection('unidades')
.where('choferId','==',user.uid)
.get();

snapshot.forEach(doc=>{

doc.ref.update({
enServicio:false
});

});

if(recorridoId.current){

await firestore()
.collection('recorridos')
.doc(recorridoId.current)
.update({

endTime:firestore.FieldValue.serverTimestamp(),

estado:"finalizado",

rutaRecorrida:rutaRecorrida.current

});

recorridoId.current=null;

}

setEnServicio(false);

};



/* =========================
LOGOUT
========================= */

const handleLogout=async()=>{

if(enServicio){

await detenerServicio();

}

await auth().signOut();

};



/* =========================
UI
========================= */

return(

<View style={styles.container}>

<Text style={styles.title}>
Panel del Chofer
</Text>

<View style={styles.card}>

<View style={styles.avatar}>
<Feather name="truck" size={28} color="white"/>
</View>

<Text style={styles.statusTitle}>
Ruta asignada
</Text>

<Text style={styles.routeName}>
{nombreRuta || "Sin ruta asignada"}
</Text>

<View style={[
styles.statusBadge,
{backgroundColor:enServicio ? '#22c55e' : '#ef4444'}
]}>

<Text style={styles.statusText}>
{enServicio ? "EN SERVICIO" : "FUERA DE SERVICIO"}
</Text>

</View>

</View>

<View style={styles.buttons}>

{!enServicio ? (

<TouchableOpacity
style={styles.startBtn}
onPress={()=>{
iniciarServicio();
navigation.navigate("DriverMap");
}}
>

<Feather name="play" size={18} color="white"/>

<Text style={styles.btnText}>
Iniciar Servicio
</Text>

</TouchableOpacity>

) : (

<TouchableOpacity
style={styles.stopBtn}
onPress={detenerServicio}
>

<Feather name="square" size={18} color="white"/>

<Text style={styles.btnText}>
Detener Servicio
</Text>

</TouchableOpacity>

)}

<TouchableOpacity
style={styles.logoutBtn}
onPress={handleLogout}
>

<Feather name="log-out" size={18} color="white"/>

<Text style={styles.btnText}>
Cerrar sesión
</Text>

</TouchableOpacity>

</View>

</View>

);

}



/* =========================
ESTILOS
========================= */

const styles=StyleSheet.create({

container:{
flex:1,
backgroundColor:'#020617',
padding:20,
justifyContent:'center'
},

title:{
color:'white',
fontSize:26,
fontWeight:'bold',
marginBottom:30,
textAlign:'center'
},

card:{
backgroundColor:'#1e293b',
padding:25,
borderRadius:18,
alignItems:'center',
marginBottom:40
},

avatar:{
width:60,
height:60,
borderRadius:30,
backgroundColor:'#3b82f6',
justifyContent:'center',
alignItems:'center',
marginBottom:15
},

statusTitle:{
color:'#94a3b8',
fontSize:14
},

routeName:{
color:'white',
fontSize:18,
fontWeight:'bold',
marginBottom:10
},

statusBadge:{
paddingVertical:6,
paddingHorizontal:14,
borderRadius:20
},

statusText:{
color:'white',
fontWeight:'bold'
},

buttons:{
gap:16
},

startBtn:{
backgroundColor:'#22c55e',
padding:16,
borderRadius:14,
flexDirection:'row',
justifyContent:'center',
alignItems:'center',
gap:8
},

stopBtn:{
backgroundColor:'#ef4444',
padding:16,
borderRadius:14,
flexDirection:'row',
justifyContent:'center',
alignItems:'center',
gap:8
},

logoutBtn:{
backgroundColor:'#f52020',
padding:16,
borderRadius:14,
flexDirection:'row',
justifyContent:'center',
alignItems:'center',
gap:8
},

btnText:{
color:'white',
fontWeight:'bold'
}

});