import React, { useEffect, useState, useRef } from 'react';
import {
View,
Text,
StyleSheet,
TouchableOpacity,
Alert
} from 'react-native';

import MapView, { Marker, Polyline, Callout } from 'react-native-maps';
import firestore from '@react-native-firebase/firestore';
import { useRoute } from '@react-navigation/native';

export default function RouteMapScreen1(){

const route:any = useRoute();
const mapRef = useRef<MapView>(null);

const { rutaId } = route.params;

const [puntos,setPuntos] = useState<any[]>([]);
const [color,setColor] = useState('#ff0000');
const [nombre,setNombre] = useState('');

useEffect(()=>{

cargarRuta();

},[]);

const cargarRuta = async () => {

const rutaDoc = await firestore()
.collection('rutas')
.doc(rutaId)
.get();

setNombre(rutaDoc.data()?.nombre || '');
setColor(rutaDoc.data()?.color || '#ff0000');

const snapshot = await firestore()
.collection('rutas')
.doc(rutaId)
.collection('puntos')
.orderBy('orden')
.get();

const lista = snapshot.docs.map(doc => ({
latitude: doc.data().lat,
longitude: doc.data().lng
}));

setPuntos(lista);

};


// 📍 Agregar punto tocando el mapa
const agregarPunto = (event:any) => {

const { latitude, longitude } = event.nativeEvent.coordinate;

setPuntos(prev => [
...prev,
{ latitude, longitude }
]);

};


// ✋ Mover punto arrastrándolo
const moverPunto = (index:number,coord:any)=>{

const nuevos = [...puntos];

nuevos[index] = coord;

setPuntos(nuevos);

};


// ❌ Eliminar punto
const eliminarPunto = (index:number)=>{

Alert.alert(
"Eliminar punto",
"¿Eliminar este punto?",
[
{ text:"Cancelar" },
{
text:"Eliminar",
style:"destructive",
onPress:()=>{

const nuevos = puntos.filter((_,i)=>i!==index);

setPuntos(nuevos);

}
}
]
);

};


// 💾 Guardar cambios
const guardarCambios = async ()=>{

try{

const batch = firestore().batch();

const puntosRef = firestore()
.collection('rutas')
.doc(rutaId)
.collection('puntos');

const snapshot = await puntosRef.get();

snapshot.forEach(doc=>{
batch.delete(doc.ref);
});

puntos.forEach((p,i)=>{

const ref = puntosRef.doc();

batch.set(ref,{
lat:p.latitude,
lng:p.longitude,
orden:i
});

});

await batch.commit();

Alert.alert("Ruta actualizada");

}catch{

Alert.alert("Error al guardar");

}

};


const calcularDistancia = () => {

let total = 0;

for(let i=0;i<puntos.length-1;i++){

const p1 = puntos[i];
const p2 = puntos[i+1];

const R = 6371;

const dLat = (p2.latitude-p1.latitude) * Math.PI/180;
const dLon = (p2.longitude-p1.longitude) * Math.PI/180;

const a =
Math.sin(dLat/2)*Math.sin(dLat/2)+
Math.cos(p1.latitude*Math.PI/180)*
Math.cos(p2.latitude*Math.PI/180)*
Math.sin(dLon/2)*Math.sin(dLon/2);

const c = 2 * Math.atan2(Math.sqrt(a),Math.sqrt(1-a));

total += R*c;

}

return total.toFixed(2);

};

const distancia = calcularDistancia();

const tiempo = Math.round((Number(distancia)/30)*60);


return(

<View style={styles.container}>

<MapView
ref={mapRef}
style={styles.map}
onPress={agregarPunto}
initialRegion={{
latitude:18.900,
longitude:-100.145,
latitudeDelta:0.05,
longitudeDelta:0.05
}}
>

{puntos.map((p,i)=>(
<Marker
key={i}
coordinate={p}
draggable
onDragEnd={(e)=>moverPunto(i,e.nativeEvent.coordinate)}
onCalloutPress={()=>eliminarPunto(i)}
>

<Callout onPress={() => eliminarPunto(i)}>
<Text>Eliminar punto {i+1}</Text>
</Callout>

</Marker>
))}

{puntos.length>1 &&(

<Polyline
coordinates={puntos}
strokeColor={color}
strokeWidth={5}
/>

)}

</MapView>

<View style={styles.panel}>

<Text style={styles.title}>
{nombre}
</Text>

<Text style={styles.text}>
Puntos: {puntos.length}
</Text>

<Text style={styles.text}>
Distancia: {distancia} km
</Text>

<Text style={styles.text}>
Tiempo estimado: {tiempo} min
</Text>

<TouchableOpacity
style={styles.saveBtn}
onPress={guardarCambios}
>

<Text style={styles.btnText}>
Guardar cambios
</Text>

</TouchableOpacity>

</View>

</View>

);

}

const styles = StyleSheet.create({

container:{
flex:1,
backgroundColor:'#0f172a'
},

map:{
flex:1
},

panel:{
position:'absolute',
bottom:20,
left:20,
right:20,
backgroundColor:'#1e293b',
padding:16,
borderRadius:16
},

title:{
color:'white',
fontSize:18,
fontWeight:'bold'
},

text:{
color:'#94a3b8',
marginTop:4
},

saveBtn:{
backgroundColor:'#22c55e',
padding:12,
borderRadius:10,
marginTop:10,
alignItems:'center'
},

btnText:{
color:'white',
fontWeight:'bold'
}

});