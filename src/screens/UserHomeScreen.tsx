import React, { useEffect, useState } from 'react';
import {
View,
Text,
FlatList,
TouchableOpacity,
StyleSheet,
TextInput
} from 'react-native';

import firestore from '@react-native-firebase/firestore';
import Feather from 'react-native-vector-icons/Feather';
import MapView, { Polyline } from 'react-native-maps';

type Ruta = {
id:string
nombre:string
color:string
tipoTransporte?:string
favorita?:boolean
puntos?:any[]
}

export default function HomeScreen({navigation}:any){

const [rutas,setRutas]=useState<Ruta[]>([])
const [busqueda,setBusqueda]=useState('')

useEffect(()=>{

const unsubscribe=firestore()
.collection('rutas')
.where('activa','==',true)
.onSnapshot(async snapshot=>{

let lista:Ruta[]=[]

for(const doc of snapshot.docs){

const data=doc.data()

const puntosSnap=await firestore()
.collection('rutas')
.doc(doc.id)
.collection('puntos')
.orderBy('orden')
.get()

const puntos=puntosSnap.docs.map(p=>({
latitude:p.data().lat,
longitude:p.data().lng
}))

lista.push({
id:doc.id,
...(data as any),
puntos
})

}

setRutas(lista)

})

return unsubscribe

},[])

const toggleFavorito=async(ruta:Ruta)=>{

await firestore()
.collection('rutas')
.doc(ruta.id)
.update({
favorita:!ruta.favorita
})

}

const rutasFiltradas=rutas
.filter(r=>r.nombre.toLowerCase().includes(busqueda.toLowerCase()))
.sort((a,b)=>(b.favorita?1:0)-(a.favorita?1:0))

const renderRuta=({item}:{item:Ruta})=>{

const first=item.puntos?.[0]

return(

<TouchableOpacity
style={styles.card}
onPress={()=>navigation.navigate('RouteMap',{rutaId:item.id})}
>

<View style={[styles.colorBar,{backgroundColor:item.color}]}/>

<View style={{flex:1}}>

<Text style={styles.routeName}>
{item.nombre}
</Text>

<Text style={styles.tipo}>
{item.tipoTransporte==='urban'?'🚐 Urban':'🚌 Micro'}
</Text>

{}

{first && (

<MapView
style={styles.miniMap}
scrollEnabled={false}
zoomEnabled={false}
pitchEnabled={false}
rotateEnabled={false}
initialRegion={{
latitude:first.latitude,
longitude:first.longitude,
latitudeDelta:0.02,
longitudeDelta:0.02
}}
>

{item.puntos && item.puntos.length>1 &&(

<Polyline
coordinates={item.puntos}
strokeColor={item.color}
strokeWidth={3}
/>

)}

</MapView>

)}

</View>

{}

<TouchableOpacity
onPress={()=>toggleFavorito(item)}
>

<Feather
name={item.favorita?'star':'star'}
size={22}
color={item.favorita?'#ead918':'#64748b'}
/>

</TouchableOpacity>

</TouchableOpacity>

)

}

return(

<View style={styles.container}>

<Text style={styles.title}>
Rutas Disponibles
</Text>

<TextInput
style={styles.search}
placeholder="¿A dónde vamos?"
placeholderTextColor="#94a3b8"
value={busqueda}
onChangeText={setBusqueda}
/>

<FlatList
data={rutasFiltradas}
keyExtractor={item=>item.id}
renderItem={renderRuta}
/>

</View>

)

}

const styles=StyleSheet.create({

container:{
flex:1,
backgroundColor:'#020617',
padding:20
},

title:{
color:'white',
fontSize:24,
fontWeight:'bold',
marginBottom:15
},

search:{
backgroundColor:'#1e293b',
padding:14,
borderRadius:14,
color:'white',
marginBottom:20
},

card:{
backgroundColor:'#1e293b',
padding:16,
borderRadius:18,
marginBottom:15,
flexDirection:'row',
alignItems:'center'
},

colorBar:{
width:6,
height:70,
borderRadius:4,
marginRight:15
},

routeName:{
color:'white',
fontSize:16,
fontWeight:'bold'
},

tipo:{
color:'#94a3b8',
marginBottom:6
},

miniMap:{
height:70,
borderRadius:10,
marginTop:6
}

})