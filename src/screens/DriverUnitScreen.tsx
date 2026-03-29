import React,{useEffect,useState} from 'react';
import {View,Text,StyleSheet} from 'react-native';

import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

export default function DriverUnitScreen(){

const user = auth().currentUser;

const [unidad,setUnidad] = useState<any>(null);

useEffect(()=>{

cargarUnidad();

},[]);

const cargarUnidad = async()=>{

const snapshot = await firestore()
.collection('unidades')
.where('choferId','==',user?.uid)
.get();

if(!snapshot.empty){

setUnidad(snapshot.docs[0].data());

}

};

return(

<View style={styles.container}>

<Text style={styles.title}>Mi Unidad</Text>

{unidad ? (

<View style={styles.card}>

<Text style={styles.text}>Unidad #{unidad.numero}</Text>

<Text style={styles.text}>
Tipo: {unidad.tipoTransporte}
</Text>

<Text style={styles.text}>
Estado: {unidad.enServicio ? "En servicio" : "Fuera de servicio"}
</Text>

</View>

) : (

<Text style={styles.text}>No tienes unidad asignada</Text>

)}

</View>

);

}

const styles = StyleSheet.create({

container:{
flex:1,
backgroundColor:'#020617',
padding:20
},

title:{
color:'white',
fontSize:22,
marginBottom:20
},

card:{
backgroundColor:'#1e293b',
padding:20,
borderRadius:12
},

text:{
color:'white',
marginBottom:10
}

});