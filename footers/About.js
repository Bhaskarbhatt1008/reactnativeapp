import React from 'react';
import {View, Text, ImageBackground} from 'react-native';
import COLORS from '../colors';


const About = ({}) => {
  return (
    <ImageBackground source={require('../assets/bgimage.jpg')} 
     style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: 20 }}>
        
        <View style={{ alignSelf: 'center', height: 20, width: 20, paddingBottom: 50 }}>
          
        </View>
        <Text style={{ color: COLORS.hex, fontSize: 40, fontWeight: 'bold', paddingBottom:20 }}>
          About Us
        </Text>
        <Text style={{ color: COLORS.black, fontSize: 18, marginVertical: 10 }}>
        Travelling App is owned and operated by Bharat Pvt Ltd. A company that prides itself on being a 100% remote workplace. Our technology stacks Reactnative, JavaScript, MySQL.
        </Text>
      </View>
    </ImageBackground>
  );
};

export default About;
