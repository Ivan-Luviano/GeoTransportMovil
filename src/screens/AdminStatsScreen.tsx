import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Dimensions, StyleSheet } from 'react-native';

import firestore from '@react-native-firebase/firestore';

import { LineChart } from "react-native-chart-kit";

const screenWidth = Dimensions.get("window").width;

export default function AdminStatsScreen(){

const [usuarios,setUsuarios]=useState<number[]>(Array(12).fill(0));
const [rutas,setRutas]=useState<number[]>(Array(12).fill(0));
const [unidades,setUnidades]=useState<number[]>(Array(12).fill(0));

useEffect(()=>{
cargarEstadisticas();
},[]);

const cargarEstadisticas = async()=>{

let usuariosMes = Array(12).fill(0);
let rutasMes = Array(12).fill(0);
let unidadesMes = Array(12).fill(0);

/* USUARIOS */

const usersSnapshot = await firestore()
.collection('users')
.get();

usersSnapshot.forEach(doc=>{
const fecha = doc.data().createdAt?.toDate?.();

if(fecha){
usuariosMes[fecha.getMonth()]++;
}
});


/* RUTAS */

const rutasSnapshot = await firestore()
.collection('rutas')
.get();

rutasSnapshot.forEach(doc=>{
const fecha = doc.data().createdAt?.toDate?.();

if(fecha){
rutasMes[fecha.getMonth()]++;
}
});


/* UNIDADES */

const unidadesSnapshot = await firestore()
.collection('unidades')
.get();

unidadesSnapshot.forEach(doc=>{
const fecha = doc.data().createdAt?.toDate?.();

if(fecha){
unidadesMes[fecha.getMonth()]++;
}
});

setUsuarios(usuariosMes);
setRutas(rutasMes);
setUnidades(unidadesMes);

};

return(

<ScrollView style={styles.container}>

<Text style={styles.title}>Usuarios registrados</Text>

<LineChart
data={{
labels:["E","F","M","A","M","J","J","A","S","O","N","D"],
datasets:[{data:usuarios}]
}}
width={screenWidth-20}
height={220}
chartConfig={chartConfig}
/>

<Text style={styles.title}>Rutas creadas</Text>

<LineChart
data={{
labels:["E","F","M","A","M","J","J","A","S","O","N","D"],
datasets:[{data:rutas}]
}}
width={screenWidth-20}
height={220}
chartConfig={chartConfig}
/>

<Text style={styles.title}>Unidades agregadas</Text>

<LineChart
data={{
labels:["E","F","M","A","M","J","J","A","S","O","N","D"],
datasets:[{data:unidades}]
}}
width={screenWidth-20}
height={220}
chartConfig={chartConfig}
/>

</ScrollView>

);

}

const chartConfig = {
backgroundGradientFrom:"#1e293b",
backgroundGradientTo:"#1e293b",
decimalPlaces:0,
color:(opacity=1)=>`rgba(59,130,246,${opacity})`,
labelColor:(opacity=1)=>`rgba(255,255,255,${opacity})`
};

const styles = StyleSheet.create({

container:{
flex:1,
backgroundColor:"#0f172a",
padding:10
},

title:{
color:"white",
fontSize:18,
fontWeight:"bold",
marginTop:20,
marginBottom:10
}

});