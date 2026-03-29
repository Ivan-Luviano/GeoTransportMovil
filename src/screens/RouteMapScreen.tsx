import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Image, Text, Alert } from 'react-native';
import MapView, { Polyline, Marker } from 'react-native-maps';

import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';

import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/AppNavigator';
import Geolocation from '@react-native-community/geolocation';
import { getDistance } from 'geolib';

type RouteMapRouteProp = RouteProp<RootStackParamList, 'RouteMap'>;

type Props = {
  route: RouteMapRouteProp;
};

/* =========================
TIPOS
========================= */

type Punto = {
  latitude: number;
  longitude: number;
};

type Unidad = {
  id: string;
  numero?: number;
  heading?: number;
  ubicacion?: {
    lat: number;
    lng: number;
  };
};

export default function RouteMapScreen({ route }: Props) {

const { rutaId } = route.params;

const [coordinates,setCoordinates] = useState<Punto[]>([]);
const [routeColor,setRouteColor] = useState('#FF0000');
const [unidadesActivas,setUnidadesActivas] = useState<Unidad[]>([]);
const [unidadAbordada,setUnidadAbordada] = useState<string | null>(null);
const [tiempoEstimado,setTiempoEstimado] = useState<number | null>(null);
const [userLocation,setUserLocation] = useState<Punto | null>(null);
const [alertaLlegada,setAlertaLlegada] = useState(false);
/* =========================
CARGAR RUTA
========================= */
/* =========================
UBICACION DEL USUARIO
========================= */

useEffect(()=>{

const watchId = Geolocation.watchPosition(

pos=>{

setUserLocation({
latitude:pos.coords.latitude,
longitude:pos.coords.longitude
});

},

error=>{
console.log("Error GPS:",error);
},

{
enableHighAccuracy:true,
distanceFilter:5,
interval:5000
}

);

return ()=>Geolocation.clearWatch(watchId);

},[]);

useEffect(()=>{

const cargarRuta = async()=>{

const rutaDoc = await firestore()
.collection('rutas')
.doc(rutaId)
.get();

if(rutaDoc.exists()){
setRouteColor(rutaDoc.data()?.color);
}

const puntosSnapshot = await firestore()
.collection('rutas')
.doc(rutaId)
.collection('puntos')
.orderBy('orden')
.get();

const coords = puntosSnapshot.docs.map(doc=>({

latitude: doc.data().lat,
longitude: doc.data().lng

}));

setCoordinates(coords);

};

cargarRuta();

const unsubscribeUnidades = firestore()
.collection('unidades')
.where('rutaId','==',rutaId)
.where('enServicio','==',true)
.onSnapshot(snapshot=>{

const lista = snapshot.docs.map(doc=>({

id:doc.id,
...doc.data()

})) as Unidad[];

setUnidadesActivas(lista);

});

return ()=>unsubscribeUnidades();

},[rutaId]);

/* =========================
ABORDAR UNIDAD
========================= */
/* =========================
ALERTA MICRO CERCA
========================= */

useEffect(()=>{

if(!userLocation || !unidadAbordada) return;

const unidad = unidadesActivas.find(
u => u.id === unidadAbordada
);

if(!unidad || !unidad.ubicacion) return;

const distancia = getDistance(

{
latitude:userLocation.latitude,
longitude:userLocation.longitude
},

{
latitude:unidad.ubicacion.lat,
longitude:unidad.ubicacion.lng
}

);

if(distancia < 150 && !alertaLlegada){

setAlertaLlegada(true);

Alert.alert(
"🚍 Tu micro está llegando",
"La unidad está cerca de tu ubicación",
[{ text:"OK"}]
);

}

},[unidadesActivas,userLocation]);

const abordarUnidad = (unidad:Unidad)=>{

Alert.alert(
"Abordar unidad",
`¿Deseas abordar la unidad ${unidad.numero}?`,
[
{ text:"Cancelar", style:"cancel" },

{
text:"Aceptar",
onPress: async()=>{

const user = auth().currentUser;

if(!user) return;

await firestore()
.collection("viajes")
.add({

userId:user.uid,
rutaId:rutaId,
unidadId:unidad.id,
unidadNumero:unidad.numero,
startTime:firestore.FieldValue.serverTimestamp(),
estado:"activo"

});

setUnidadAbordada(unidad.id);

/* calcular tiempo estimado */

const distanciaKm = coordinates.length * 0.25;
const velocidadPromedio = 30;

const tiempo = Math.round((distanciaKm / velocidadPromedio) * 60);

setTiempoEstimado(tiempo);

}
}

]
);

};

/* =========================
PUNTOS INICIO Y FIN
========================= */

const inicio = coordinates[0];
const fin = coordinates[coordinates.length-1];

/* =========================
UI
========================= */

return(

<View style={styles.container}>

<MapView
style={styles.map}
initialRegion={{
latitude:coordinates[0]?.latitude || 18.9,
longitude:coordinates[0]?.longitude || -100.14,
latitudeDelta:0.05,
longitudeDelta:0.05
}}
>
  {/* UBICACION DEL USUARIO */}

{userLocation &&(

<Marker coordinate={userLocation}>

<View style={styles.userMarker}>
<View style={styles.userDot}/>
</View>

</Marker>

)}

{/* ruta */}

{coordinates.length > 1 &&(

<Polyline
coordinates={coordinates}
strokeColor={routeColor}
strokeWidth={4}
/>

)}

{/* inicio */}

{inicio &&(

<Marker coordinate={inicio}>
<View style={styles.startMarker}>
<Text style={styles.markerText}>▶</Text>
</View>
</Marker>

)}

{/* fin */}

{fin &&(

<Marker coordinate={fin}>
<View style={styles.endMarker}>
<Text style={styles.markerText}>■</Text>
</View>
</Marker>

)}

{/* unidades */}

{unidadesActivas
.filter(u=>u.ubicacion)
.map(unidad=>{

const abordada = unidadAbordada === unidad.id;

return(

<Marker
key={unidad.id}
coordinate={{
latitude:unidad.ubicacion?.lat || 0,
longitude:unidad.ubicacion?.lng || 0
}}
anchor={{x:0.5,y:0.5}}
onPress={()=>abordarUnidad(unidad)}
>

<View style={styles.markerContainer}>

<View
style={[
styles.bubble,
abordada && { backgroundColor:"#ef4444" }
]}
>

<Text style={styles.bubbleText}>
{unidad.numero || 1}
</Text>

</View>

<Image
source={require('../assets/micro.png')}
style={[
styles.microIcon,
{
transform:[
{ rotate:`${unidad.heading || 0}deg`}
]
}
]}
/>

</View>

</Marker>

);

})}

</MapView>

{/* tiempo estimado */}

{unidadAbordada && tiempoEstimado &&(

<View style={styles.infoBox}>

<Text style={styles.infoText}>
Tiempo estimado al destino
</Text>

<Text style={styles.timeText}>
{tiempoEstimado} min
</Text>

</View>

)}

</View>

);

}

/* =========================
ESTILOS
========================= */

const styles = StyleSheet.create({

container:{ flex:1 },

map:{ flex:1 },

markerContainer:{
alignItems:'center'
},

microIcon:{
width:40,
height:40,
resizeMode:'contain'
},

bubble:{
backgroundColor:'#2563eb',
paddingHorizontal:8,
paddingVertical:3,
borderRadius:10,
marginBottom:2
},

bubbleText:{
color:'white',
fontWeight:'bold',
fontSize:12
},

startMarker:{
backgroundColor:'#22c55e',
padding:8,
borderRadius:20,
borderWidth:2,
borderColor:'white'
},

endMarker:{
backgroundColor:'#ef4444',
padding:8,
borderRadius:20,
borderWidth:2,
borderColor:'white'
},

markerText:{
color:'white',
fontWeight:'bold'
},

infoBox:{
position:'absolute',
bottom:40,
left:20,
right:20,
backgroundColor:'#1e293b',
padding:16,
borderRadius:16,
alignItems:'center'
},

infoText:{
color:'#94a3b8',
fontSize:14
},

timeText:{
color:'white',
fontSize:22,
fontWeight:'bold'
},
userMarker:{
width:30,
height:30,
borderRadius:20,
backgroundColor:"rgba(59,130,246,0.3)",
justifyContent:"center",
alignItems:"center"
},

userDot:{
width:12,
height:12,
borderRadius:10,
backgroundColor:"#3b82f6"
},

});