import React, { useState } from 'react';
import {
View,
Text,
TextInput,
TouchableOpacity,
StyleSheet,
Alert
} from 'react-native';

import MapView,{Polyline,Marker} from 'react-native-maps';
import firestore from '@react-native-firebase/firestore';

export default function CreateRouteScreen(){

const[nombre,setNombre]=useState('');
const[color,setColor]=useState('#FF0000');

const[puntos,setPuntos]=useState<
{latitude:number;longitude:number}[]
>([]);

const colores=[
'#ef4444',
'#3b82f6',
'#22c55e',
'#f59e0b',
'#8b5cf6'
];

const agregarPunto=(event:any)=>{

const{latitude,longitude}=event.nativeEvent.coordinate;

setPuntos(prev=>[...prev,{latitude,longitude}]);

};

const eliminarUltimoPunto=()=>{

if(puntos.length===0)return;

setPuntos(prev=>prev.slice(0,-1));

};

const limpiarPuntos=()=>{

setPuntos([]);

};

const calcularDistancia=()=>{

let total=0;

for(let i=1;i<puntos.length;i++){

const p1=puntos[i-1];
const p2=puntos[i];

const R=6371;

const dLat=(p2.latitude-p1.latitude)*Math.PI/180;
const dLon=(p2.longitude-p1.longitude)*Math.PI/180;

const a=
Math.sin(dLat/2)*Math.sin(dLat/2)+
Math.cos(p1.latitude*Math.PI/180)*
Math.cos(p2.latitude*Math.PI/180)*
Math.sin(dLon/2)*Math.sin(dLon/2);

const c=2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));

total+=R*c;

}

return total.toFixed(2);

};
const calcularTiempo = () => {

const distancia = Number(calcularDistancia());

const velocidadPromedio = 30; // km/h (micro)

if(distancia === 0) return 0;

const tiempoHoras = distancia / velocidadPromedio;

const minutos = tiempoHoras * 60;

return Math.round(minutos);

};

const guardarRuta=async()=>{

if(!nombre || puntos.length<2){

Alert.alert('Error','Nombre y al menos 2 puntos requeridos');
return;

}

try{

const rutaRef=await firestore()
.collection('rutas')
.add({

nombre,
color,
activa:true,
createdAt:firestore.FieldValue.serverTimestamp()

});

const batch=firestore().batch();

puntos.forEach((punto,index)=>{

const puntoRef=rutaRef.collection('puntos').doc();

batch.set(puntoRef,{
lat:punto.latitude,
lng:punto.longitude,
orden:index
});

});

await batch.commit();

Alert.alert('Ruta creada');

setNombre('');
setPuntos([]);

}catch{

Alert.alert('Error','No se pudo crear la ruta');

}

};

return(

<View style={styles.container}>

<MapView
style={styles.map}
initialRegion={{
latitude:18.900000,
longitude:-100.145000,
latitudeDelta:0.05,
longitudeDelta:0.05
}}
onPress={agregarPunto}
>

{puntos.map((punto,index)=>(
<Marker key={index} coordinate={punto}>
<View style={styles.marker}>
<Text style={styles.markerText}>
{index+1}
</Text>
</View>
</Marker>
))}

{puntos.length>1&&(
<Polyline
coordinates={puntos}
strokeColor={color}
strokeWidth={4}
/>
)}

</MapView>

<View style={styles.panel}>

<Text style={styles.title}>
Crear Ruta
</Text>

<TextInput
placeholder="Nombre de la ruta"
placeholderTextColor="#94a3b8"
style={styles.input}
value={nombre}
onChangeText={setNombre}
/>

<Text style={styles.label}>
Color de la ruta
</Text>

<View style={styles.colorsRow}>

{colores.map(c=>(
<TouchableOpacity
key={c}
style={[
styles.colorBtn,
{backgroundColor:c},
color===c && styles.colorSelected
]}
onPress={()=>setColor(c)}
/>
))}

</View>

<Text style={styles.info}>
Puntos: {puntos.length}
</Text>

<Text style={styles.info}>
Distancia: {calcularDistancia()} km
</Text>
<Text style={styles.info}>
Tiempo estimado: {calcularTiempo()} min
</Text>

<View style={styles.row}>

<TouchableOpacity
style={styles.undoBtn}
onPress={eliminarUltimoPunto}
>

<Text style={styles.btnText}>
Deshacer
</Text>

</TouchableOpacity>

<TouchableOpacity
style={styles.clearBtn}
onPress={limpiarPuntos}
>

<Text style={styles.btnText}>
Limpiar
</Text>

</TouchableOpacity>

</View>

<TouchableOpacity
style={styles.saveBtn}
onPress={guardarRuta}
>

<Text style={styles.btnText}>
Guardar Ruta
</Text>

</TouchableOpacity>

</View>

</View>

);

}

const styles=StyleSheet.create({

container:{
flex:1,
backgroundColor:'#0f172a'
},

map:{
flex:1
},

panel:{
position:'absolute',
top:40,
left:16,
right:16,
backgroundColor:'#1e293b',
padding:16,
borderRadius:16
},

title:{
color:'white',
fontSize:18,
fontWeight:'bold',
marginBottom:10
},

input:{
backgroundColor:'#334155',
borderRadius:8,
padding:10,
color:'white',
marginBottom:10
},

label:{
color:'#94a3b8',
marginBottom:6
},

colorsRow:{
flexDirection:'row',
marginBottom:10
},

colorBtn:{
width:30,
height:30,
borderRadius:20,
marginRight:10
},

colorSelected:{
borderWidth:3,
borderColor:'white'
},

row:{
flexDirection:'row',
justifyContent:'space-between',
marginBottom:10
},

undoBtn:{
backgroundColor:'#f59e0b',
flex:1,
marginRight:6,
padding:10,
borderRadius:8,
alignItems:'center'
},

clearBtn:{
backgroundColor:'#ef4444',
flex:1,
marginLeft:6,
padding:10,
borderRadius:8,
alignItems:'center'
},

saveBtn:{
backgroundColor:'#22c55e',
padding:12,
borderRadius:10,
alignItems:'center'
},

btnText:{
color:'white',
fontWeight:'bold'
},

marker:{
backgroundColor:'#111',
padding:6,
borderRadius:20
},

markerText:{
color:'white',
fontWeight:'bold'
},

info:{
color:'#cbd5f5',
marginBottom:4
}

});