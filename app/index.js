import { Text, View } from "react-native";
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from "./screens/HomeScreen";
import LoginScreen from "./screens/LoginScreen"
import ProfileScreen from "./screens/ProfileScreen";
import SearchScreen from "./screens/SearchScreen";
import CreatePostScreen from "./screens/CreatePostScreen";
import SignUpScreen from "./screens/SignUpScreen";
import UserProfileScreen from "./screens/UserProfileScreen";
import { MaterialCommunityIcons } from '@expo/vector-icons';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabNavigator() {
  return (
    <Tab.Navigator
      initialRouteName='Home'
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          // this will specific which icon to use for each tab
          // the outline is the 'empty' one for when its NOT selected
          if (route.name === 'Home') {
            iconName = focused
              ? 'home'
              : 'home-outline';
          }
          else if (route.name === 'Profile') {
            iconName = focused
              ? 'account-circle'
              : 'account-circle-outline'
          }
          else if (route.name === 'Create Post') {
            iconName = focused
              ? 'plus-box'
              : 'plus-box-outline'
          }
          else if (route.name === 'Search') {
            iconName = focused
              ? 'feature-search'
              : 'feature-search-outline'
          }
          return <MaterialCommunityIcons name={iconName} size={26} color='black' />
        },
        tabBarActiveTintColor: 'blue',
        tabBarInactiveTintColor: 'grey',
      })}
    >
      <Tab.Screen name='Home' component={HomeScreen} options={{ headerShown: false }} />
      <Tab.Screen name='Create Post' component={CreatePostScreen} options={{ headerShown: false }} />
      <Tab.Screen name='Search' component={SearchScreen} options={{ headerShown: false }} />
      <Tab.Screen name='Profile' component={ProfileScreen} options={{ headerShown: false }} />
    </Tab.Navigator>
  );
}

export default function Index() {
  return (
    <NavigationContainer independent={true}>
      <Stack.Navigator initialRouteName='Login'>
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{ title: 'Login', headerShown: false}} />
        <Stack.Screen
          name="Sign Up"
          component={SignUpScreen}
          options={{ title: 'Sign Up', headerShown: false}} />
        <Stack.Screen
          name="Main"
          component={MainTabNavigator}
          options={{ headerShown: false }} />
        <Stack.Screen
          name="User Profile"
          component={UserProfileScreen}
          options={{ title: 'Profile'}} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}