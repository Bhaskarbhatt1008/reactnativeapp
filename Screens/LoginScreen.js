import React from 'react';
import {
  View,
  Text,
  Keyboard,
  Alert,
  ImageBackground,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CommonActions } from '@react-navigation/native';

import COLORS from '../colors';
import Button from '../Button';
import Input from '../Input';
import Loader from '../Loader';

const LoginScreen = ({ navigation }) => {
  const [inputs, setInputs] = React.useState({ email: '', password: '' });
  const [errors, setErrors] = React.useState({});
  const [loading, setLoading] = React.useState(false);

  const ADMIN_EMAIL = 'Admin@example.com';
  const ADMIN_PASSWORD = 'admin123';

  const handleOnchange = (text, input) => {
    setInputs((prevState) => ({ ...prevState, [input]: text }));
  };

  const handleError = (error, input) => {
    setErrors((prevState) => ({ ...prevState, [input]: error }));
  };

  const validate = () => {
    Keyboard.dismiss();
    let isValid = true;

    if (!inputs.email) {
      handleError('Please input email', 'email');
      isValid = false;
    }
    if (!inputs.password) {
      handleError('Please input password', 'password');
      isValid = false;
    }

    if (isValid) {
      login();
    }
  };

  const login = async () => {
    setLoading(true);

    if (
      inputs.email.toLowerCase() === ADMIN_EMAIL.toLowerCase() &&
      inputs.password === ADMIN_PASSWORD
    ) {
      const adminUser = {
        name: 'Admin',
        email: ADMIN_EMAIL,
        isAdmin: true,
        loggedIn: true,
      };

      await AsyncStorage.setItem('currentUser', JSON.stringify(adminUser));
      setLoading(false);

      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'AdminDashboard' }],
        })
      );
      return;
    }

    try {
      const response = await fetch('http://10.93.89.183/Reactnative/login.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: inputs.email,
          password: inputs.password,
        }),
      });

      const data = await response.json();
      setLoading(false);

      if (!response.ok) {
        // Handle banned user or invalid credentials
        Alert.alert('Login Failed', data.message || 'Invalid credentials');
        return;
      }

      if (!data.user) {
        Alert.alert('Login Failed', data.message || 'Login unsuccessful');
        return;
      }

      const user = { ...data.user, loggedIn: true };
      await AsyncStorage.setItem('currentUser', JSON.stringify(user));

      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'MainDrawer' }],
        })
      );
    } catch (error) {
      setLoading(false);
      console.error('Login error:', error);
      Alert.alert('Error', 'Network error. Make sure the server is running and reachable.');
    }
  };

  return (
    <ImageBackground
      source={{ uri: 'https://wallpapercave.com/wp/wp2855649.jpg' }}
      style={{ flex: 1 }}
    >
      <SafeAreaView style={{ flex: 1 }}>
        <Loader visible={loading} />

        <View style={{ flex: 1 }}>
          <ScrollView
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Logo */}
            <View
              style={{
                alignSelf: 'flex-start',
                height: 20,
                width: 50,
                paddingBottom: 30,
                marginLeft: 70,
              }}
            >
              <Image
                source={{
                  uri: 'https://img.freepik.com/free-vector/template-login-green-background_1017-7451.jpg?w=2000',
                }}
                style={styles.logo}
              />
            </View>

            <Text style={styles.title}>Log In</Text>

            <View style={styles.fullBox}>
              <Input
                onChangeText={(text) => handleOnchange(text, 'email')}
                onFocus={() => handleError(null, 'email')}
                iconName="email-outline"
                label="Email"
                placeholder="Enter your email address"
                error={errors.email}
              />
              <Input
                onChangeText={(text) => handleOnchange(text, 'password')}
                onFocus={() => handleError(null, 'password')}
                iconName="lock-outline"
                label="Password"
                placeholder="Enter your password"
                error={errors.password}
                password
              />

              <TouchableOpacity onPress={() => navigation.navigate('ForgetPasswordScreen')}>
                <Text style={styles.forget}>Forget Password?</Text>
              </TouchableOpacity>

              <Button title="Log In" onPress={validate} />

              <TouchableOpacity onPress={() => navigation.navigate('RegistrationScreen')}>
                <Text style={styles.register}>Don't have an account? Register</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>© 2026 Travel App. All rights reserved.</Text>
          </View>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  logo: {
    width: 150,
    height: 150,
    borderRadius: 100,
    marginLeft: 80,
    marginTop: 60,
  },
  title: {
    color: COLORS.hex,
    fontSize: 40,
    fontWeight: 'bold',
    marginLeft: -200,
    marginTop: 60,
    backgroundColor: 'transparent',
    textAlign: 'center',
  },
  fullBox: {
    backgroundColor: '#ffffffcc',
    borderRadius: 20,
    padding: 25,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    marginTop: 90,
  },
  forget: {
    color: COLORS.black,
    fontWeight: 'bold',
    textAlign: 'right',
    fontSize: 16,
    marginBottom: 20,
  },
  register: {
    color: COLORS.black,
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 16,
    marginTop: 15,
  },
  footer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderColor: '#ccc',
    backgroundColor: '#ffffffaa',
  },
  footerText: {
    fontSize: 12,
    color: '#555',
  },
});

export default LoginScreen;
