import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  Keyboard,
  ScrollView,
  Alert,
  ImageBackground,
  Image,
  TouchableOpacity,
  Animated,
  Pressable,
  StyleSheet,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { SafeAreaView } from 'react-native';
import COLORS from '../colors';
import Button from '../Button';
import Input from '../Input';
import Loader from '../Loader';
import * as FileSystem from 'expo-file-system';

const RegistrationScreen = ({ navigation }) => {
  const [inputs, setInputs] = useState({
    email: '',
    firstname: '',
    lastname: '',
    phone: '',
    password: '',
    profilePhoto: '',
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const cardAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(cardAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleOnchange = (text, input) => {
    setInputs(prev => ({ ...prev, [input]: text }));
  };

  const handleError = (error, input) => {
    setErrors(prev => ({ ...prev, [input]: error }));
  };

  const validate = () => {
    Keyboard.dismiss();
    let isValid = true;

    if (!inputs.profilePhoto) {
      Alert.alert("Profile photo required", "Please select a profile photo.");
      isValid = false;
    }
    if (!inputs.email) {
      handleError('Please input email', 'email');
      isValid = false;
    }
    if (!inputs.firstname) {
      handleError('Please input firstname', 'firstname');
      isValid = false;
    }
    if (!inputs.lastname) {
      handleError('Please input lastname', 'lastname');
      isValid = false;
    }
    if (!inputs.phone) {
      handleError('Please input phone number', 'phone');
      isValid = false;
    }
    if (!inputs.password) {
      handleError('Please input password', 'password');
      isValid = false;
    }

    if (isValid) register();
  };

  const register = async () => {
    setLoading(true);
    try {
      const formData = new FormData();

      formData.append('email', inputs.email);
      formData.append('firstname', inputs.firstname);
      formData.append('lastname', inputs.lastname);
      formData.append('phone', inputs.phone);
      formData.append('password', inputs.password);

      if (inputs.profilePhoto) {
        const fileInfo = await FileSystem.getInfoAsync(inputs.profilePhoto);
        const fileName = inputs.profilePhoto.split('/').pop();
        const fileType = fileName.split('.').pop();

        formData.append('profilePhoto', {
          uri: inputs.profilePhoto,
          name: fileName,
          type: `image/${fileType}`,
        });
      }

      const response = await fetch('http://10.93.89.183/Reactnative/register.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || data.status === 'error') {
        Alert.alert('Registration Failed', data.message || 'Something went wrong');
      } else {
        Alert.alert('Success', 'Registration successful', [
          { text: 'OK', onPress: () => navigation.navigate('LoginScreen') },
        ]);
      }
    } catch (error) {
      console.error('Error:', error);
      Alert.alert('Error', 'Network error. Make sure the server is running and reachable.');
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert("Permission Denied", "You need to allow permission to access media library.");
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setInputs(prev => ({ ...prev, profilePhoto: result.assets[0].uri }));
    }
  };

  return (
    <ImageBackground
      source={{ uri: 'https://wallpapercave.com/wp/wp2855649.jpg' }}
      style={{ flex: 1 }}
      blurRadius={2}
    >
      <SafeAreaView style={{ backgroundColor: COLORS.transparentWhite, flex: 1 }}>
        <Loader visible={loading} />
        <View style={{ flex: 1, justifyContent: 'space-between' }}>
          <ScrollView
            contentContainerStyle={{ paddingHorizontal: 15, paddingBottom: 100 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <TouchableOpacity
              onPress={pickImage}
              activeOpacity={0.7}
              style={{ alignSelf: 'center', marginTop: 40, marginBottom: 15 }}
            >
              <Image
                source={{
                  uri: inputs.profilePhoto || 'https://cdn-icons-png.flaticon.com/512/149/149071.png',
                }}
                style={{
                  width: 130,
                  height: 130,
                  borderRadius: 65,
                  borderWidth: 3,
                  borderColor: COLORS.hex,
                }}
              />
              <Text
                style={{
                  textAlign: 'center',
                  marginTop: 6,
                  color: COLORS.black,
                  fontWeight: '600',
                }}
              >
                {inputs.profilePhoto ? 'Change Photo' : 'Add Photo'}
              </Text>
            </TouchableOpacity>

            <Animated.View
              style={{
                backgroundColor: 'rgba(255,255,255,0.96)',
                borderRadius: 20,
                padding: 22,
                marginTop: 10,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 5,
                elevation: 6,
                transform: [
                  {
                    translateY: cardAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [50, 0],
                    }),
                  },
                ],
                opacity: cardAnim,
              }}
            >
              <Text style={{
                color: COLORS.hex,
                fontSize: 32,
                fontWeight: 'bold',
                textAlign: 'center',
                marginBottom: 25,
              }}>
                Create Account
              </Text>

              <Input
                onChangeText={text => handleOnchange(text, 'email')}
                onFocus={() => handleError(null, 'email')}
                iconName="email-outline"
                label="Email"
                placeholder="Enter your email address"
                error={errors.email}
                maxLength={40}
              />

              <Input
                onChangeText={text => handleOnchange(text, 'firstname')}
                onFocus={() => handleError(null, 'firstname')}
                iconName="account-outline"
                label="First Name"
                placeholder="Enter your first name"
                error={errors.firstname}
                maxLength={20}
              />

              <Input
                onChangeText={text => handleOnchange(text, 'lastname')}
                onFocus={() => handleError(null, 'lastname')}
                iconName="account-outline"
                label="Last Name"
                placeholder="Enter your last name"
                error={errors.lastname}
                maxLength={20}
              />

              <Input
                keyboardType="numeric"
                onChangeText={text => handleOnchange(text, 'phone')}
                onFocus={() => handleError(null, 'phone')}
                iconName="phone-outline"
                label="Phone Number"
                placeholder="Enter your phone number"
                error={errors.phone}
                maxLength={10}
              />

              <Input
                onChangeText={text => handleOnchange(text, 'password')}
                onFocus={() => handleError(null, 'password')}
                iconName="lock-outline"
                label="Password"
                placeholder="Enter your password"
                error={errors.password}
                password
                maxLength={64}
              />

              <View style={{ marginTop: 10 }}>
                <Button title="Register" onPress={validate} />
              </View>

              <Pressable
                onPress={() => navigation.navigate('LoginScreen')}
                android_ripple={{ color: COLORS.grey }}
                style={{ marginTop: 15, alignItems: 'center' }}
              >
                <Text style={{ color: COLORS.black, fontWeight: '600', fontSize: 16 }}>
                  Already have an account?{' '}
                  <Text style={{ color: COLORS.hex, fontWeight: '700' }}>Login</Text>
                </Text>
              </Pressable>
            </Animated.View>
          </ScrollView>

          <View style={styles.footer}>
            <Text style={styles.footerText}>© 2025 TravelApp. All rights reserved.</Text>
          </View>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  footer: {
    backgroundColor: '#ffffffcc',
    paddingVertical: 10,
    alignItems: 'center',
    borderTopWidth: 1,
    borderColor: '#ccc',
  },
  footerText: {
    color: COLORS.black,
    fontSize: 14,
    opacity: 0.8,
  },
});

export default RegistrationScreen;
