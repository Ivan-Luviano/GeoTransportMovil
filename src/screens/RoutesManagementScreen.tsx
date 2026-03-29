import React, { useEffect, useState } from 'react';
import {
View,
Text,
FlatList,
TouchableOpacity,
TextInput,
StyleSheet,
Alert
} from 'react-native';

import firestore from '@react-native-firebase/firestore';
import Feather from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';

export default function RoutesManagementScreen(){

const navigation:any = useNavigation();

const [rutas,setRutas]=useState<any[]>([]);
const [editingId,setEditingId]=useState<string|null>(null);

const [nombre,setNombre]=useState('');
const [color,setColor]=useState('');
const [busqueda,setBusqueda]=useState('');

useEffect(()=>{

const unsubscribe=firestore()
.collection('rutas')
.onSnapshot(snapshot=>{

const lista=snapshot.docs.map(doc=>({
id:doc.id,
...doc.data()
}));

setRutas(lista);

});

return unsubscribe;

},[]);

const iniciarEdicion=(ruta:any)=>{

setEditingId(ruta.id);
setNombre(ruta.nombre);
setColor(ruta.color);

};

const guardarCambios=async()=>{

if(!editingId)return;

try{

await firestore()
.collection('rutas')
.doc(editingId)
.update({

nombre,
color

});

Alert.alert('Ruta actualizada');

setEditingId(null);
setNombre('');
setColor('');

}catch{

Alert.alert('Error al actualizar');

}

};

const eliminarRuta=async(rutaId:string)=>{

Alert.alert(
'Confirmar',
'¿Eliminar esta ruta?',
[
{ text:'Cancelar',style:'cancel'},
{
text:'Eliminar',
style:'destructive',
onPress:async()=>{

try{

const batch=firestore().batch();

const unidadesSnapshot=await firestore()
.collection('unidades')
.where('rutaId','==',rutaId)
.get();

unidadesSnapshot.forEach(doc=>{
batch.update(doc.ref,{rutaId:null});
});

const puntosSnapshot=await firestore()
.collection('rutas')
.doc(rutaId)
.collection('puntos')
.get();

puntosSnapshot.forEach(doc=>{
batch.delete(doc.ref);
});

const rutaRef=firestore()
.collection('rutas')
.doc(rutaId);

batch.delete(rutaRef);

await batch.commit();

Alert.alert('Ruta eliminada');

}catch{

Alert.alert('Error al eliminar');

}

}
}
]
);

};

const rutasFiltradas=rutas.filter(r=>{

return r.nombre
.toLowerCase()
.includes(busqueda.toLowerCase());

});

return(

<View style={styles.container}>

<Text style={styles.title}>
Gestión de Rutas
</Text>

<View style={styles.stats}>

<View style={styles.statCard}>
<Text style={styles.statNumber}>{rutas.length}</Text>
<Text style={styles.statLabel}>Rutas</Text>
</View>

<View style={styles.statCard}>
<Text style={styles.statNumber}>
{rutas.filter(r=>r.activa).length}
</Text>
<Text style={styles.statLabel}>Activas</Text>
</View>

<View style={styles.statCard}>
<Text style={styles.statNumber}>
{rutas.filter(r=>!r.activa).length}
</Text>
<Text style={styles.statLabel}>Inactivas</Text>
</View>

</View>

<TextInput
placeholder="Buscar ruta..."
placeholderTextColor="#94a3b8"
style={styles.search}
value={busqueda}
onChangeText={setBusqueda}
/>

{editingId &&(

<View style={styles.editCard}>

<Text style={styles.subtitle}>
Editar Ruta
</Text>

<TextInput
style={styles.input}
value={nombre}
onChangeText={setNombre}
placeholder="Nombre"
/>

<TextInput
style={styles.input}
value={color}
onChangeText={setColor}
placeholder="Color (#FF0000)"
/>

<TouchableOpacity
style={styles.saveBtn}
onPress={guardarCambios}
>

<Text style={styles.btnText}>
Guardar Cambios
</Text>

</TouchableOpacity>

</View>

)}

<FlatList
data={rutasFiltradas}
keyExtractor={item=>item.id}
renderItem={({item})=>(

<View style={styles.card}>

<Text style={styles.routeName}>
{item.nombre}
</Text>

<View
style={[
styles.colorPreview,
{backgroundColor:item.color}
]}
/>

<View style={styles.buttons}>

<TouchableOpacity
style={styles.mapBtn}
onPress={()=>navigation.navigate('RouteMap',{rutaId:item.id})}
>

<Feather name="map" size={16} color="white"/>
<Text style={styles.btnText}>Mapa</Text>

</TouchableOpacity>

<TouchableOpacity
style={styles.editBtn}
onPress={()=>iniciarEdicion(item)}
>

<Feather name="edit" size={16} color="white"/>
<Text style={styles.btnText}>Editar</Text>

</TouchableOpacity>

<TouchableOpacity
style={styles.deleteBtn}
onPress={()=>eliminarRuta(item.id)}
>

<Feather name="trash-2" size={16} color="white"/>
<Text style={styles.btnText}>Eliminar</Text>

</TouchableOpacity>

</View>

</View>

)}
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

title:{
fontSize:24,
fontWeight:'bold',
color:'white',
marginBottom:10
},

stats:{
flexDirection:'row',
justifyContent:'space-between',
marginBottom:14
},

statCard:{
backgroundColor:'#1e293b',
padding:12,
borderRadius:12,
width:'32%',
alignItems:'center'
},

statNumber:{
color:'white',
fontSize:18,
fontWeight:'bold'
},

statLabel:{
color:'#94a3b8',
fontSize:12
},

search:{
backgroundColor:'#1e293b',
borderRadius:10,
padding:10,
color:'white',
marginBottom:12
},

card:{
backgroundColor:'#1e293b',
padding:16,
borderRadius:16,
marginBottom:14
},

routeName:{
color:'white',
fontSize:16,
fontWeight:'bold'
},

colorPreview:{
width:'100%',
height:6,
borderRadius:4,
marginVertical:6
},

buttons:{
flexDirection:'row',
justifyContent:'space-between',
marginTop:10
},

mapBtn:{
backgroundColor:'#6366f1',
padding:8,
borderRadius:20,
flexDirection:'row',
alignItems:'center',
gap:6
},

editBtn:{
backgroundColor:'#3b82f6',
padding:8,
borderRadius:20,
flexDirection:'row',
alignItems:'center',
gap:6
},

deleteBtn:{
backgroundColor:'#ef4444',
padding:8,
borderRadius:20,
flexDirection:'row',
alignItems:'center',
gap:6
},

editCard:{
backgroundColor:'#1e293b',
padding:16,
borderRadius:14,
marginBottom:16
},

input:{
backgroundColor:'#334155',
borderRadius:8,
padding:10,
marginBottom:8,
color:'white'
},

saveBtn:{
backgroundColor:'#22c55e',
padding:12,
borderRadius:10,
alignItems:'center'
},

btnText:{
color:'white',
fontWeight:'bold',
marginLeft:4
},

subtitle:{
color:'white',
marginBottom:8,
fontWeight:'bold'
}

});