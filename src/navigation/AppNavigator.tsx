import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import RouteMapScreen from '../screens/RouteMapScreen';
import AdminMenuScreen from '../screens/AdminMenuScreen';
import UsersManagementScreen from '../screens/UsersManagementScreen';
import UnitsManagementScreen from '../screens/UnitsManagementScreen';
import CreateRouteScreen from '../screens/CreateRouteScreen';
import DriverHomeScreen from '../screens/DriverHomeScreen';
import RoutesManagementScreen from '../screens/RoutesManagementScreen';
import UserTabs from './UserTabs';
import RouteMapScreen1 from '../screens/RouteMapScreen1';
import DriverMapScreen from '../screens/DriverMapScreen';
import DriverTabs from './DriverTabs';
import UserDetailScreen from '../screens/UserDetailScreen';
import AdminStatsScreen from '../screens/AdminStatsScreen';
import AdminLiveMapScreen from '../screens/AdminLiveMapScreen';

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  UserTabs: undefined;
  RouteMap: { rutaId: string };
  AdminHome: undefined;
  UsersManagement: undefined;
  UnitsManagement: undefined;
  CreateRoute: undefined;
  DriverHome: undefined;
  RoutesManagement: undefined;
  DriverMap: undefined;
  UserDetail: { userId: string };
  AdminStats: undefined;
  LiveMap: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
 const [userRole, setUserRole] = useState<'usuario' | 'chofer' | 'admin' | null>(null);
const [authUser, setAuthUser] = useState<any>(null);

  const [loading, setLoading] = useState(true);

useEffect(() => {

const unsubscribe = auth().onAuthStateChanged(async (user) => {

setAuthUser(user)

if(user){

try{

const doc = await firestore()
.collection('users')
.doc(user.uid)
.get()

if(doc.exists()){

const rol = doc.data()?.rol ?? 'usuario'
setUserRole(rol)

}else{

setUserRole('usuario')

}

}catch(error){

console.log(error)

}

}else{

setUserRole(null)

}

setLoading(false)

})

return unsubscribe

},[])

  if (loading) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator>

        {}
        {!authUser ? (
          <>
            <Stack.Screen
              name="Login"
              component={LoginScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Register"
              component={RegisterScreen}
              options={{ title: 'Registro' }}
            />
          </>
        )

        : userRole === 'usuario' ? (
          <>
            <Stack.Screen
              name="UserTabs"
              component={UserTabs}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="RouteMap"
              component={RouteMapScreen}
           options={{
    title: 'Mapa de la Ruta',
    headerStyle: {
      backgroundColor: '#0f172a',
    },
    headerTintColor: '#fff',
    headerTitleStyle: {
      fontWeight: 'bold',
    },
  }}
/>
</>
        )

: userRole === 'chofer' ? (

<>
<Stack.Screen
name="DriverHome"
component={DriverTabs}
options={{ headerShown:false }}
/>

<Stack.Screen
name="DriverMap"
component={DriverMapScreen}
           options={{
    title: 'Ruta seleccionada',
    headerStyle: {
      backgroundColor: '#0f172a',
    },
    headerTintColor: '#fff',
    headerTitleStyle: {
      fontWeight: 'bold',
    },
  }}
/>
</>

)

        : (
          <>
           <Stack.Screen
  name="AdminHome"
  component={AdminMenuScreen}
  options={{ headerShown: false }}
/>
            <Stack.Screen
  name="UsersManagement"
  component={UsersManagementScreen}
  options={{
    title: 'Gestión de Usuarios',
    headerStyle: {
      backgroundColor: '#0f172a',
    },
    headerTintColor: '#fff',
    headerTitleStyle: {
      fontWeight: 'bold',
    },
  }}
/>
            <Stack.Screen
              name="UnitsManagement"
              component={UnitsManagementScreen}
              options={{
                title: 'Gestión de Unidades',
                headerStyle: {
                  backgroundColor: '#0f172a',
                },
                headerTintColor: '#fff',
                headerTitleStyle: {
                  fontWeight: 'bold',
                },
              }}
            />
            <Stack.Screen
              name="CreateRoute"
              component={CreateRouteScreen}
              options={{
                title: 'Crear Ruta',
                headerStyle: {
                  backgroundColor: '#0f172a',
                },
                headerTintColor: '#fff',
                headerTitleStyle: {
                  fontWeight: 'bold',
                },
              }}
              
            />
            <Stack.Screen
              name="RoutesManagement"
              component={RoutesManagementScreen}
               options={{
                title: 'Gestion de rutas',
                headerStyle: {
                  backgroundColor: '#0f172a',
                },
                headerTintColor: '#fff',
                headerTitleStyle: {
                  fontWeight: 'bold',
                },
              }}
            />
           <Stack.Screen
name="UserDetail"
component={UserDetailScreen}
options={{
title: 'Detalle de Usuario',
headerStyle: { backgroundColor: '#0f172a' },
headerTintColor: '#fff',
}}
/>

<Stack.Screen
name="AdminStats"
component={AdminStatsScreen}
options={{
title: 'Estadísticas',
headerStyle:{ backgroundColor:'#0f172a' },
headerTintColor:'#fff'
}}
/>

<Stack.Screen
  name="LiveMap"
  component={AdminLiveMapScreen}
  options={{
    title: 'Mapa en vivo',
    headerStyle: { backgroundColor: '#0f172a' },
    headerTintColor: '#fff',
  }}
/>

          </>
        )}

      </Stack.Navigator>
    </NavigationContainer>
  );
}