import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  ImageBackground,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import COLORS from '../colors';
import Button from '../Button';
import Input from '../Input';

const ForgetPasswordScreen = () => {
  const [email, setEmail] = useState('');
  const navigation = useNavigation();

  const handleOnchange = (text, field) => {
    if (field === 'email') {
      setEmail(text);
    }
  };

  const handleError = (error, field) => {
    // Placeholder for handling errors
  };

  const handleResetPassword = async () => {
    try {
      await AsyncStorage.setItem('userEmail', email);
      Alert.alert(
        'Password Reset',
        `Check Your Email For New Password: ${email}`,
        [
          {
            text: 'OK',
            onPress: () => navigation.navigate('LoginScreen'), 
          },
        ]
      );
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <ImageBackground
      source={{
        uri: 'https://wallpapercave.com/wp/wp2855649.jpg',
      }}
      style={{ flex: 1 }}
    >
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 15 }}>
          <Image
            source={{
              uri: 'https://img.freepik.com/free-vector/forgot-password-concept-illustration_114360-1095.jpg?size=626&ext=jpg',
            }}
            style={{
              width: 200,
              height: 190,
              borderRadius: 100,
              marginLeft: 40,
              marginTop: 50,
              marginBottom: -15,
            }}
          />
          <View style={{ paddingHorizontal: 20 }}>
            <Text
              style={{
                color: COLORS.hex,
                fontSize: 40,
                fontWeight: 'bold',
              }}
            >
              Forget Password
            </Text>
            <Text
              style={{
                color: COLORS.black,
                fontSize: 18,
                marginVertical: 30,
              }}
            >
              Enter Your Email to Reset Password
            </Text>
            <View style={{ marginVertical: 10 }}>
              <Input
                onChangeText={(text) => handleOnchange(text, 'email')}
                onFocus={() => handleError(null, 'email')}
                label="Email"
                placeholder="Enter your email address"
              />
              <Button title="Reset Password" onPress={handleResetPassword} />
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </ImageBackground>
  );
};

export default ForgetPasswordScreen;
