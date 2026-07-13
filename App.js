import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Alert,
  Modal,
  StyleSheet,
} from 'react-native';
import {
  NavigationContainer,
  CommonActions,
  useFocusEffect,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import * as SplashScreen from 'expo-splash-screen';

import LoginScreen from './Screens/LoginScreen';
import ForgetPasswordScreen from './Screens/ForgetPasswordScreen';
import RegistrationScreen from './Screens/RegistrationScreen';
import HomeScreen from './Screens/HomeScreen';
import AdminDashboardScreen from './Screens/AdminDashboardScreen';
import AdminUsersScreen from './Screens/AdminUsersScreen';
import AdminContactsScreen from './Screens/AdminContactsScreen';
import Contact from './footers/Contact';
import About from './footers/About';
import TermsAndCondition from './footers/TermsAndCondition';
import RishikeshScreen from './Places/Rishikesh';
import HaridwarScreen from './Places/Haridwar';
import NainitalScreen from './Places/Nainital';
import MussorieScreen from './Places/Mussorie';
import BannedUsersScreen from './Screens/BannedUsersScreen';

SplashScreen.preventAutoHideAsync();

const Stack = createNativeStackNavigator();
const Drawer = createDrawerNavigator();

const CustomHeader = ({ navigation }) => {
  const [userDetails, setUserDetails] = useState({});
  const [showModal, setShowModal] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const loadUserData = async () => {
        const data = await AsyncStorage.getItem('currentUser');
        if (data) setUserDetails(JSON.parse(data));
      };
      loadUserData();
    }, [])
  );

  const updateProfilePhoto = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Permission Denied', 'Allow permission to change profile photo.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      const updated = { ...userDetails, profilePhoto: result.assets[0].uri };
      await AsyncStorage.setItem('currentUser', JSON.stringify(updated));
      setUserDetails(updated);
      Alert.alert('Success', 'Profile photo updated.');
    }
  };

  return (
    <View style={styles.headerContainer}>
      <TouchableOpacity onPress={() => navigation.openDrawer()}>
        <Image
          source={{ uri: 'https://cdn-icons-png.flaticon.com/512/1828/1828859.png' }}
          style={{ width: 25, height: 25, tintColor: 'black' }}
        />
      </TouchableOpacity>

      <Image
        source={require('./assets/Applogo.png')}
        style={{ width: 180, height: 45 }}
        resizeMode="contain"
      />

      <TouchableOpacity onPress={() => setShowModal(true)}>
        <Image
          source={{
            uri: userDetails?.profilePhoto || 'https://cdn-icons-png.flaticon.com/512/149/149071.png',
          }}
          style={styles.profilePhoto}
        />
      </TouchableOpacity>

      <Modal visible={showModal} transparent animationType="fade">
        <TouchableOpacity
          activeOpacity={1}
          style={styles.modalBackdrop}
          onPress={() => setShowModal(false)}
        >
          <View style={styles.modalBox}>
            <TouchableOpacity>
              <Image
                source={{
                  uri: userDetails?.profilePhoto || 'https://cdn-icons-png.flaticon.com/512/149/149071.png',
                }}
                style={styles.modalImage}
              />
            </TouchableOpacity>
            <Text style={styles.modalName}>
              {userDetails?.firstname || ''} {userDetails?.lastname || ''}
            </Text>
            <Text style={styles.modalText}>📧 {userDetails?.email || ''}</Text>
            <Text style={styles.modalText}>📞 {userDetails?.phone || ''}</Text>
            <TouchableOpacity onPress={updateProfilePhoto} style={styles.updateButton}>
              <Text style={{ color: 'white' }}>Change Profile Photo</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const MainStack = () => (
  <Stack.Navigator
    screenOptions={{
      header: ({ navigation }) => <CustomHeader navigation={navigation} />,
    }}
  >
    <Stack.Screen name="HomeScreen" component={HomeScreen} />
    <Stack.Screen name="About" component={About} />
    <Stack.Screen name="Contact" component={Contact} />
    <Stack.Screen name="TermsAndCondition" component={TermsAndCondition} />
    <Stack.Screen name="Rishikesh" component={RishikeshScreen} />
    <Stack.Screen name="Haridwar" component={HaridwarScreen} />
    <Stack.Screen name="Nainital" component={NainitalScreen} />
    <Stack.Screen name="Mussorie" component={MussorieScreen} />
    <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
    <Stack.Screen name="AdminUsers" component={AdminUsersScreen} />
    <Stack.Screen name="AdminContacts" component={AdminContactsScreen} />
    <Stack.Screen name="BannedUsers" component={BannedUsersScreen} />

  </Stack.Navigator>
);

const CustomDrawerContent = ({ navigation }) => {
  const handleClearUserData = async () => {
    Alert.alert(
      'Clear All User Data',
      'This will delete all users from the database and local storage. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Yes, Clear All',
          onPress: async () => {
            try {
              const res = await fetch('http://10.93.89.183/Reactnative/clear_users.php');
              const result = await res.json();
              if (!res.ok) throw new Error(result.message);

              await AsyncStorage.multiRemove(['currentUser', 'allUsers']);
              Alert.alert('Success', 'All user data cleared from MySQL and device.');

              navigation.dispatch(
                CommonActions.reset({
                  index: 0,
                  routes: [{ name: 'LoginScreen' }],
                })
              );
            } catch (err) {
              console.error('Clear error:', err);
              Alert.alert('Error', err.message || 'Could not clear users.');
            }
          },
        },
      ]
    );
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('currentUser');
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'LoginScreen' }],
      })
    );
  };

  return (
    <View style={{ flex: 1, paddingTop: 70, paddingHorizontal: 20 }}>
      <TouchableOpacity onPress={() => navigation.navigate('Main', { screen: 'HomeScreen' })}>
        <Text style={styles.drawerTitle}>Home</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate('Main', { screen: 'About' })}>
        <Text style={styles.drawerItem}>About</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate('Main', { screen: 'Contact' })}>
        <Text style={styles.drawerItem}>Contact</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate('Main', { screen: 'TermsAndCondition' })}>
        <Text style={styles.drawerItem}>Terms & Conditions</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={handleClearUserData} style={{ marginTop: 30 }}>
        <Text style={{ fontSize: 18, color: 'orange' }}>Clear User Data</Text>
      </TouchableOpacity>

      <View style={{ flex: 1, justifyContent: 'flex-end', marginBottom: 20 }}>
        <TouchableOpacity onPress={handleLogout}>
          <Text style={{ fontSize: 18, color: 'red' }}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const MainDrawer = () => (
  <Drawer.Navigator
    initialRouteName="Main"
    screenOptions={{ headerShown: false }}
    drawerContent={(props) => <CustomDrawerContent {...props} />}
  >
    <Drawer.Screen name="Main" component={MainStack} />
  </Drawer.Navigator>
);

export default function App() {
  const [initialRoute, setInitialRoute] = useState(null);

  useEffect(() => {
    const checkLogin = async () => {
      const current = await AsyncStorage.getItem('currentUser');
      if (current) {
        const user = JSON.parse(current);
        if (user?.isAdmin === true) {
          await AsyncStorage.removeItem('currentUser');
          setInitialRoute('LoginScreen');
        } else {
          setInitialRoute('MainDrawer');
        }
      } else {
        setInitialRoute('LoginScreen');
      }

      await SplashScreen.hideAsync();
    };

    checkLogin();
  }, []);

  if (!initialRoute) {
    return (
      <View style={{ flex: 1 }}>
        <Image
          source={require('./assets/splash.png')}
          style={{ width: '100%', height: '100%', resizeMode: 'cover' }}
        />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName={initialRoute} screenOptions={{ headerShown: false }}>
        <Stack.Screen name="MainDrawer" component={MainDrawer} />
        <Stack.Screen name="LoginScreen" component={LoginScreen} />
        <Stack.Screen name="RegistrationScreen" component={RegistrationScreen} />
        <Stack.Screen name="ForgetPasswordScreen" component={ForgetPasswordScreen} />
        <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
        <Stack.Screen name="AdminUsers" component={AdminUsersScreen} />
        <Stack.Screen name="AdminContacts" component={AdminContactsScreen} />
        <Stack.Screen name="BannedUsers" component={BannedUsersScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 60,
    marginTop: 40,
    backgroundColor: 'white',
    paddingHorizontal: 10,
  },
  profilePhoto: {
    width: 35,
    height: 35,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBox: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    width: 300,
    alignItems: 'center',
  },
  modalImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 10,
  },
  modalName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  modalText: {
    fontSize: 16,
    marginBottom: 4,
  },
  updateButton: {
    marginTop: 10,
    backgroundColor: '#007bff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  drawerTitle: {
    fontSize: 30,
    marginBottom: 20,
  },
  drawerItem: {
    fontSize: 18,
    marginBottom: 20,
  },
});
