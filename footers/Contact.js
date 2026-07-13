import React, { useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ImageBackground,
  TextInput,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import COLORS from '../colors';
import Button from '../Button';
import Input from '../Input';

const Contact = () => {
  const [inputs, setInputs] = useState({ name: '', email: '', message: '' });

  const handleOnchange = (text, field) => {
    setInputs(prev => ({ ...prev, [field]: text }));
  };

  const handleOnSubmit = async () => {
    const { name, email, message } = inputs;

    if (!name || !email || !message) {
      Alert.alert("Validation Error", "All fields are required.");
      return;
    }

    try {
      const res = await fetch('http://10.93.89.183/Reactnative/contact.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(inputs),
      });

      const text = await res.text();
      console.log('Raw response from PHP:', text);

      let result;
      try {
        result = JSON.parse(text);
      } catch (err) {
        throw new Error("Invalid JSON returned from server.");
      }

      if (result.success) {
        Alert.alert("Success", result.message);
        setInputs({ name: '', email: '', message: '' });
      } else {
        Alert.alert("Error", result.message);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to connect to server.");
      console.error('Request error:', error.message);
    }
  };

  return (
    <ImageBackground
      source={require('../assets/bgimage.jpg')}
      style={{ flex: 1 }}
    >
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={{ paddingHorizontal: 35, paddingBottom: 40 }}
            showsVerticalScrollIndicator={false}
          >
            <Text style={{
              color: COLORS.hex,
              fontSize: 40,
              fontWeight: 'bold',
              paddingBottom: 50,
              paddingTop: 40,
              alignSelf: 'center'
            }}>
              Contact Us
            </Text>

            <Text style={{
              color: COLORS.black,
              fontSize: 20,
              alignSelf: 'center'
            }}>
              <FontAwesome name="envelope" size={20} color={COLORS.black} /> Let's talk
            </Text>

            <Text style={{
              color: COLORS.black,
              fontSize: 15,
              alignSelf: 'center'
            }}>
              We need some details to get started
            </Text>

            <View style={{ marginVertical: 20 }}>
              <Input
                onChangeText={(text) => handleOnchange(text, 'name')}
                label="Name"
                placeholder="Enter Your Name"
                value={inputs.name}
              />

              <Input
                onChangeText={(text) => handleOnchange(text, 'email')}
                label="Email"
                placeholder="Enter your email address"
                value={inputs.email}
              />

              <Text style={{ marginBottom: 5, color: COLORS.black }}>Message</Text>
              <TextInput
                multiline
                numberOfLines={5}
                style={{
                  height: 100,
                  borderColor: COLORS.grey,
                  borderWidth: 1,
                  padding: 10,
                  borderRadius: 10,
                  marginBottom: 20,
                  textAlignVertical: 'top',
                  backgroundColor: 'white',
                  color: COLORS.black,
                }}
                placeholder="Type your message here..."
                placeholderTextColor="#888"
                value={inputs.message}
                onChangeText={(text) => handleOnchange(text, 'message')}
              />

              <Button title="Continue" onPress={handleOnSubmit} />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ImageBackground>
  );
};

export default Contact;
