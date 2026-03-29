import React, { useEffect, useState } from "react";
import {
View,
Text,
StyleSheet,
FlatList
} from "react-native";

import firestore from "@react-native-firebase/firestore";
import auth from "@react-native-firebase/auth";

export default function ActivityScreen(){

const [viajes,setViajes] = useState<any[]>([]);
const [rutas,setRutas] = useState<any>({});


/* =========================
CARGAR RUTAS
========================= */

useEffect(()=>{

const unsubscribe = firestore()
.collection("rutas")
.onSnapshot(snapshot=>{

if(!snapshot) return;

const data:any = {};

snapshot.docs.forEach(doc=>{
data[doc.id] = doc.data();
});

setRutas(data);

});

return ()=>unsubscribe();

},[]);


/* =========================
CARGAR VIAJES
========================= */

useEffect(()=>{

const user = auth().currentUser;

if(!user) return;

const unsubscribe = firestore()
.collection("viajes")
.where("userId","==",user.uid)
.onSnapshot(snapshot=>{

if(!snapshot) return;

const lista = snapshot.docs.map(doc=>({
id:doc.id,
...doc.data()
}));

/* ordenar por fecha */

lista.sort((a,b)=>{

const aTime = a.startTime?.toDate?.().getTime?.() ?? 0;
const bTime = b.startTime?.toDate?.().getTime?.() ?? 0;

return bTime - aTime;

});

setViajes(lista);

});

return ()=>unsubscribe();

},[]);


/* =========================
CALCULAR DURACION
========================= */

const calcularDuracion = (inicio:any,fin:any)=>{

if(!inicio || !fin) return "--";

const start = inicio.toDate();
const end = fin.toDate();

const minutos = Math.round((end.getTime() - start.getTime()) / 60000);

return `${minutos} min`;

};


/* =========================
FORMATEAR FECHA
========================= */

const formatearFecha = (timestamp:any)=>{

if(!timestamp) return "--";

const fecha = timestamp.toDate();

return fecha.toLocaleDateString();

};


/* =========================
FORMATEAR HORA
========================= */

const formatearHora = (timestamp:any)=>{

if(!timestamp) return "--";

const fecha = timestamp.toDate();

return fecha.toLocaleTimeString([],{
hour:"2-digit",
minute:"2-digit"
});

};


/* =========================
RENDER ITEM
========================= */

const renderItem = ({item}:any)=>{

const rutaNombre = rutas[item.rutaId]?.nombre || "Ruta";

return(

<View style={styles.card}>

<View style={styles.row}>
<Text style={styles.label}>Ruta</Text>
<Text style={styles.value}>{rutaNombre}</Text>
</View>

<View style={styles.row}>
<Text style={styles.label}>Unidad</Text>
<Text style={styles.value}>#{item.unidadNumero}</Text>
</View>

<View style={styles.row}>
<Text style={styles.label}>Fecha</Text>
<Text style={styles.value}>{formatearFecha(item.startTime)}</Text>
</View>

<View style={styles.row}>
<Text style={styles.label}>Hora</Text>
<Text style={styles.value}>{formatearHora(item.startTime)}</Text>
</View>

<View style={styles.row}>
<Text style={styles.label}>Estado</Text>

<Text
style={[
styles.estado,
item.estado === "activo"
? styles.activo
: styles.finalizado
]}
>

{item.estado}

</Text>

</View>

<View style={styles.row}>
<Text style={styles.label}>Duración</Text>

<Text style={styles.value}>
{calcularDuracion(item.startTime,item.endTime)}
</Text>

</View>

</View>

)

};


/* =========================
UI
========================= */

return(

<View style={styles.container}>

<Text style={styles.title}>
Historial de viajes
</Text>

<FlatList
data={viajes}
keyExtractor={(item)=>item.id}
renderItem={renderItem}
ListEmptyComponent={

<Text style={styles.empty}>
Aún no tienes viajes registrados
</Text>

}
/>

</View>

);

}


/* =========================
ESTILOS
========================= */

const styles = StyleSheet.create({

container:{
flex:1,
backgroundColor:"#020617",
padding:20
},

title:{
fontSize:22,
color:"white",
fontWeight:"bold",
marginBottom:20
},

card:{
backgroundColor:"#1e293b",
padding:16,
borderRadius:14,
marginBottom:12
},

row:{
flexDirection:"row",
justifyContent:"space-between",
marginBottom:6
},

label:{
color:"#94a3b8"
},

value:{
color:"white",
fontWeight:"bold"
},

estado:{
fontWeight:"bold"
},

activo:{
color:"#22c55e"
},

finalizado:{
color:"#ef4444"
},

empty:{
color:"#94a3b8",
textAlign:"center",
marginTop:40
}

});