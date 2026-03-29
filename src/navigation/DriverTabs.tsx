import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Feather from 'react-native-vector-icons/Feather';

import DriverHomeScreen from '../screens/DriverHomeScreen';
import DriverProfileScreen from '../screens/DriverProfileScreen';
import DriverUnitScreen from '../screens/DriverUnitScreen';

const Tab = createBottomTabNavigator();

export default function DriverTabs(){

return(

<Tab.Navigator
screenOptions={({route})=>({

headerShown:false,

tabBarStyle:{
backgroundColor:'#020617'
},

tabBarActiveTintColor:'#3b82f6',
tabBarInactiveTintColor:'#94a3b8',

tabBarIcon:({color,size})=>{

let iconName:any;

if(route.name==="Inicio") iconName="truck";
if(route.name==="Unidad") iconName="archive";
if(route.name==="Perfil") iconName="user";

return <Feather name={iconName} size={size} color={color}/>;

}

})}
>

<Tab.Screen name="Inicio" component={DriverHomeScreen}/>
<Tab.Screen name="Unidad" component={DriverUnitScreen}/>
<Tab.Screen name="Perfil" component={DriverProfileScreen}/>

</Tab.Navigator>

);

}