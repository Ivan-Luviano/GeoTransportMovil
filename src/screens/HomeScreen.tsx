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

type Ruta = {
id:string
nombre:string
color:string
tipoTransporte?:string
favorita?:boolean
}

export default function HomeScreen({navigation}:any){

const [rutas,setRutas]=useState<Ruta[]>([])
const [busqueda,setBusqueda]=useState('')

useEffect(()=>{

const unsubscribe=firestore()
.collection('rutas')
.where('activa','==',true)
.onSnapshot(snapshot=>{

const lista:Ruta[]=snapshot.docs.map(doc=>({

id:doc.id,
...(doc.data() as any)

}))

setRutas(lista)

})

return unsubscribe

},[])

const toggleFavorito = async (ruta:Ruta)=>{

await firestore()
.collection('rutas')
.doc(ruta.id)
.update({
favorita:!ruta.favorita
})

}

const rutasFiltradas = rutas
.filter(r=>r.nombre.toLowerCase().includes(busqueda.toLowerCase()))
.sort((a,b)=> (b.favorita ? 1:0)-(a.favorita ? 1:0))

const renderRuta = ({item}:{item:Ruta})=>{

return(

<TouchableOpacity
style={styles.card}
onPress={()=>navigation.navigate('RouteMap',{rutaId:item.id})}
>

<View style={[styles.colorBar,{backgroundColor:item.color}]}/>

<View style={styles.info}>

<Text style={styles.routeName}>
{item.nombre}
</Text>

<Text style={styles.tipo}>
{item.tipoTransporte === 'urban'
? '🚐 Urban'
: '🚌 Micro'}
</Text>

</View>

<TouchableOpacity
onPress={()=>toggleFavorito(item)}
>

<Feather
name={item.favorita ? "heart":"heart"}
size={20}
color={item.favorita ? "#ef4444":"#64748b"}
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

const styles = StyleSheet.create({

container:{
flex:1,
backgroundColor:'#1634b7',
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
padding:18,
borderRadius:18,
marginBottom:15,
flexDirection:'row',
alignItems:'center'
},

colorBar:{
width:6,
height:45,
borderRadius:4,
marginRight:15
},

info:{
flex:1
},

routeName:{
color:'white',
fontSize:16,
fontWeight:'bold'
},

tipo:{
color:'#94a3b8',
marginTop:4
}

})