import React, { useEffect, useRef, useState } from 'react';
import {
View,
Text,
TouchableOpacity,
StyleSheet,
Alert
} from 'react-native';

import MapView, { Marker, Polyline } from 'react-native-maps';

import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import Geolocation from '@react-native-community/geolocation';

import Feather from 'react-native-vector-icons/Feather';

export default function DriverMapScreen({ navigation }: any){

const mapRef = useRef<MapView>(null);

const [ubicacion,setUbicacion]=useState<any>(null);
const [ruta,setRuta]=useState<any[]>([]);
const [distancia,setDistancia]=useState(0);
const [tiempo,setTiempo]=useState(0);

const watchId = useRef<number | null>(null);

const user = auth().currentUser;

useEffect(()=>{

cargarRuta();
iniciarSeguimiento();

return ()=>{

if(watchId.current){
Geolocation.clearWatch(watchId.current);
}

};

},[]);


// -------------------------
// CALCULAR DISTANCIA
// -------------------------

const calcularDistancia = (coords:any[]) => {

let total = 0;

for(let i=0;i<coords.length-1;i++){

const lat1 = coords[i].latitude;
const lon1 = coords[i].longitude;

const lat2 = coords[i+1].latitude;
const lon2 = coords[i+1].longitude;

const R = 6371;

const dLat = (lat2-lat1) * Math.PI / 180;
const dLon = (lon2-lon1) * Math.PI / 180;

const a =
Math.sin(dLat/2) * Math.sin(dLat/2) +
Math.cos(lat1*Math.PI/180) *
Math.cos(lat2*Math.PI/180) *
Math.sin(dLon/2) *
Math.sin(dLon/2);

const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

total += R * c;

}

return total;

};


// -------------------------
// CALCULAR TIEMPO
// -------------------------

const calcularTiempo = (distancia:number) =>{

const velocidadPromedio = 25; // km/h

const tiempoHoras = distancia / velocidadPromedio;

return Math.round(tiempoHoras * 60);

};


// -------------------------
// CARGAR RUTA
// -------------------------

const cargarRuta = async()=>{

try{

const unidadSnapshot = await firestore()
.collection('unidades')
.where('choferId','==',user?.uid)
.get();

if(unidadSnapshot.empty) return;

const unidad = unidadSnapshot.docs[0].data();

if(!unidad.rutaId) return;

const puntosSnapshot = await firestore()
.collection('rutas')
.doc(unidad.rutaId)
.collection('puntos')
.orderBy('orden')
.get();

const puntos = puntosSnapshot.docs.map(doc=>({
latitude: doc.data().lat,
longitude: doc.data().lng
}));

setRuta(puntos);

const dist = calcularDistancia(puntos);

setDistancia(dist);

const tiempoEstimado = calcularTiempo(dist);

setTiempo(tiempoEstimado);

}catch(error){
console.log(error);
}

};


// -------------------------
// SEGUIMIENTO GPS
// -------------------------

const iniciarSeguimiento = ()=>{

watchId.current = Geolocation.watchPosition(

async position=>{

const { latitude, longitude } = position.coords;

const coords={
latitude,
longitude
};

setUbicacion(coords);

if(mapRef.current){
mapRef.current.animateCamera({
center:coords
});
}

const snapshot=await firestore()
.collection('unidades')
.where('choferId','==',user?.uid)
.get();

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


// -------------------------
// DETENER SERVICIO
// -------------------------

const detenerServicio = async()=>{

if(watchId.current){
Geolocation.clearWatch(watchId.current);
}

const snapshot = await firestore()
.collection('unidades')
.where('choferId','==',user?.uid)
.get();

snapshot.forEach(doc=>{
doc.ref.update({ enServicio:false });
});

navigation.goBack();

};


// -------------------------
// UI
// -------------------------

return(

<View style={styles.container}>

<MapView
ref={mapRef}
style={styles.map}
showsUserLocation
initialRegion={{
latitude:18.900,
longitude:-100.145,
latitudeDelta:0.05,
longitudeDelta:0.05
}}
>

{ubicacion &&(

<Marker coordinate={ubicacion}>

<View style={styles.busMarker}>
<Feather name="truck" size={18} color="white"/>
</View>

</Marker>

)}

{ruta.length > 1 &&(

<Polyline
coordinates={ruta}
strokeWidth={5}
strokeColor="#22c55e"
/>

)}

</MapView>

<View style={styles.panel}>

<Text style={styles.title}>
Servicio en curso
</Text>

<Text style={styles.info}>
Distancia: {distancia.toFixed(2)} km
</Text>

<Text style={styles.info}>
Tiempo estimado: {tiempo} min
</Text>

<TouchableOpacity
style={styles.stopBtn}
onPress={detenerServicio}
>

<Feather name="square" size={18} color="white"/>

<Text style={styles.btnText}>
Detener Servicio
</Text>

</TouchableOpacity>

</View>

</View>

);

}


// -------------------------
// ESTILOS
// -------------------------

const styles = StyleSheet.create({

container:{
flex:1
},

map:{
flex:1
},

panel:{
position:'absolute',
bottom:30,
left:20,
right:20,
backgroundColor:'#1e293b',
padding:20,
borderRadius:18
},

title:{
color:'white',
fontSize:18,
fontWeight:'bold',
marginBottom:10
},

info:{
color:'#cbd5f5',
marginBottom:5
},

stopBtn:{
backgroundColor:'#ef4444',
padding:16,
borderRadius:14,
flexDirection:'row',
justifyContent:'center',
alignItems:'center',
gap:8,
marginTop:10
},

btnText:{
color:'white',
fontWeight:'bold'
},

busMarker:{
backgroundColor:'#3b82f6',
padding:8,
borderRadius:20
}

});