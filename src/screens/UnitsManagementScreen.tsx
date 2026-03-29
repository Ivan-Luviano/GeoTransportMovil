import React, { useEffect, useState } from 'react';
import {
View,
Text,
TextInput,
TouchableOpacity,
FlatList,
StyleSheet,
Alert
} from 'react-native';

import firestore from '@react-native-firebase/firestore';

export default function UnitsManagementScreen() {

const [numero,setNumero]=useState('');
const [busqueda,setBusqueda]=useState('');

const [unidades,setUnidades]=useState<any[]>([]);
const [choferes,setChoferes]=useState<any[]>([]);
const [rutas,setRutas]=useState<any[]>([]);

useEffect(()=>{

const unsubscribe=firestore()
.collection('unidades')
.onSnapshot(snapshot=>{

const lista=snapshot.docs.map(doc=>({
id:doc.id,
...doc.data()
}));

setUnidades(lista);

});

return unsubscribe;

},[]);

useEffect(()=>{

const unsubscribe=firestore()
.collection('users')
.where('rol','==','chofer')
.onSnapshot(snapshot=>{

const lista=snapshot.docs.map(doc=>({
id:doc.id,
...doc.data()
}));

setChoferes(lista);

});

return unsubscribe;

},[]);

useEffect(()=>{

const unsubscribe=firestore()
.collection('rutas')
.where('activa','==',true)
.onSnapshot(snapshot=>{

const lista=snapshot.docs.map(doc=>({
id:doc.id,
...doc.data()
}));

setRutas(lista);

});

return unsubscribe;

},[]);

const crearUnidad=async()=>{

if(!numero){

Alert.alert('Error','Ingresa número de unidad');
return;

}

try{

await firestore()
.collection('unidades')
.add({

numero,
rutaId:null,
choferId:null,
tipoTransporte:null,
activa:true,
enServicio:false,
createdAt:firestore.FieldValue.serverTimestamp()

});

setNumero('');
Alert.alert('Unidad creada');

}catch{

Alert.alert('Error','No se pudo crear la unidad');

}

};

const asignarChofer=async(unidadId:string,choferId:string|null)=>{

try{

const batch=firestore().batch();

if(choferId){

const snapshot=await firestore()
.collection('unidades')
.where('choferId','==',choferId)
.get();

snapshot.forEach(doc=>{
batch.update(doc.ref,{choferId:null});
});

}

const unidadRef=firestore().collection('unidades').doc(unidadId);

batch.update(unidadRef,{
choferId:choferId
});

await batch.commit();

Alert.alert('Chofer actualizado');

}catch{

Alert.alert('Error al asignar chofer');

}

};

const asignarRuta=async(unidadId:string,rutaId:string)=>{

try{

const rutaDoc=await firestore()
.collection('rutas')
.doc(rutaId)
.get();

const tipo=rutaDoc.data()?.tipo || 'micro';

await firestore()
.collection('unidades')
.doc(unidadId)
.update({

rutaId,
tipoTransporte:tipo

});

Alert.alert('Ruta asignada');

}catch{

Alert.alert('Error al asignar ruta');

}

};

const editarUnidad=async(unidadId:string,numeroActual:string)=>{

Alert.prompt(
"Editar unidad",
"Nuevo número de unidad",
async(nuevoNumero)=>{

if(!nuevoNumero)return;

try{

await firestore()
.collection('unidades')
.doc(unidadId)
.update({
numero:nuevoNumero
});

Alert.alert('Unidad actualizada');

}catch{

Alert.alert('Error al actualizar');

}

},
'plain-text',
numeroActual
);

};

const eliminarUnidad=(unidadId:string)=>{

Alert.alert(
'Eliminar unidad',
'¿Seguro que deseas eliminar esta unidad?',
[
{ text:'Cancelar' },
{
text:'Eliminar',
style:'destructive',
onPress:async()=>{

try{

await firestore()
.collection('unidades')
.doc(unidadId)
.delete();

Alert.alert('Unidad eliminada');

}catch{

Alert.alert('Error al eliminar');

}

}
}
]
);

};

const getTipoColor=(tipo:string|null)=>{

if(tipo==='urban')return '#10b981';
if(tipo==='micro')return '#3b82f6';
return '#64748b';

};

const unidadesFiltradas=unidades.filter(unidad=>{

const chofer=choferes.find(c=>c.id===unidad.choferId);
const ruta=rutas.find(r=>r.id===unidad.rutaId);

const texto=`
${unidad.numero}
${chofer?.nombre || ''}
${ruta?.nombre || ''}
`;

return texto
.toLowerCase()
.includes(busqueda.toLowerCase());

});

return(

<View style={styles.container}>

<View style={styles.createCard}>

<Text style={styles.createTitle}>
Crear nueva unidad
</Text>

<TextInput
placeholder="Número de unidad"
placeholderTextColor="#94a3b8"
style={styles.input}
value={numero}
onChangeText={setNumero}
/>

<TouchableOpacity
style={styles.createBtn}
onPress={crearUnidad}
>

<Text style={styles.btnText}>
Crear Unidad
</Text>

</TouchableOpacity>

</View>

<TextInput
placeholder="Buscar unidad..."
placeholderTextColor="#94a3b8"
style={styles.input}
value={busqueda}
onChangeText={setBusqueda}
/>

<FlatList
data={unidadesFiltradas}
keyExtractor={item=>item.id}
renderItem={({item})=>{

const choferAsignado=choferes.find(c=>c.id===item.choferId);
const rutaAsignada=rutas.find(r=>r.id===item.rutaId);

return(

<View style={styles.card}>

<View style={styles.header}>

<View style={styles.avatar}>
<Text style={styles.avatarText}>
{item.numero}
</Text>
</View>

<View style={{flex:1}}>

<Text style={styles.unitTitle}>
Unidad #{item.numero}
</Text>

<Text style={styles.subtitle}>
Ruta: {rutaAsignada ? rutaAsignada.nombre : 'Sin asignar'}
</Text>

<Text style={styles.subtitle}>
Chofer: {choferAsignado ? choferAsignado.nombre : 'Sin asignar'}
</Text>

</View>

<View
style={[
styles.tipoBadge,
{backgroundColor:getTipoColor(item.tipoTransporte)}
]}
>

<Text style={styles.tipoText}>
{item.tipoTransporte
? item.tipoTransporte.toUpperCase()
: 'N/A'}

</Text>

</View>

</View>

{rutas.map(ruta=>(

<TouchableOpacity
key={ruta.id}
style={styles.routeBtn}
onPress={()=>asignarRuta(item.id,ruta.id)}
>

<Text style={styles.btnText}>
Asignar {ruta.nombre}
</Text>

</TouchableOpacity>

))}

{!choferAsignado &&

choferes.map(chofer=>(

<TouchableOpacity
key={chofer.id}
style={styles.assignBtn}
onPress={()=>asignarChofer(item.id,chofer.id)}
>

<Text style={styles.btnText}>
Asignar {chofer.nombre}
</Text>

</TouchableOpacity>

))

}

{choferAsignado &&(

<TouchableOpacity
style={styles.removeBtn}
onPress={()=>asignarChofer(item.id,null)}
>

<Text style={styles.btnText}>
Quitar chofer
</Text>

</TouchableOpacity>

)}

<View style={styles.actions}>

<TouchableOpacity
style={styles.editBtn}
onPress={()=>editarUnidad(item.id,item.numero)}
>

<Text style={styles.btnText}>
Editar
</Text>

</TouchableOpacity>

<TouchableOpacity
style={styles.deleteBtn}
onPress={()=>eliminarUnidad(item.id)}
>

<Text style={styles.btnText}>
Eliminar
</Text>

</TouchableOpacity>

</View>

</View>

);

}}
/>

</View>

);

}

const styles=StyleSheet.create({

container:{
flex:1,
padding:16,
backgroundColor:'#0f172a'
},

createCard:{
backgroundColor:'#1e293b',
padding:16,
borderRadius:14,
marginBottom:14
},

createTitle:{
color:'white',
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

createBtn:{
backgroundColor:'#10b981',
padding:12,
borderRadius:8,
alignItems:'center'
},

card:{
backgroundColor:'#142953',
padding:16,
borderRadius:16,
marginBottom:14
},

header:{
flexDirection:'row',
alignItems:'center',
marginBottom:10
},

avatar:{
width:44,
height:44,
borderRadius:22,
backgroundColor:'#3b82f6',
justifyContent:'center',
alignItems:'center',
marginRight:12
},

avatarText:{
color:'white',
fontWeight:'bold'
},

unitTitle:{
color:'white',
fontSize:16,
fontWeight:'bold'
},

subtitle:{
color:'#94a3b8',
fontSize:13
},

tipoBadge:{
paddingHorizontal:10,
paddingVertical:4,
borderRadius:20
},

tipoText:{
color:'white',
fontSize:11,
fontWeight:'bold'
},

routeBtn:{
backgroundColor:'#8b5cf6',
padding:8,
borderRadius:20,
marginTop:6
},

assignBtn:{
backgroundColor:'#3b82f6',
padding:8,
borderRadius:20,
marginTop:6
},

removeBtn:{
backgroundColor:'#ef4444',
padding:8,
borderRadius:20,
marginTop:6
},

actions:{
flexDirection:'row',
justifyContent:'space-between',
marginTop:10
},

editBtn:{
backgroundColor:'#f59e0b',
padding:8,
borderRadius:20,
width:'48%'
},

deleteBtn:{
backgroundColor:'#ef4444',
padding:8,
borderRadius:20,
width:'48%'
},

btnText:{
color:'white',
textAlign:'center',
fontWeight:'bold'
}

});