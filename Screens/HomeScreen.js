import React, { useCallback, useState } from 'react';
import {
  Text,
  View,
  Image,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ImageBackground,
  TextInput,
  Keyboard,
  Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import COLORS from '../colors';

const TravelHomeScreen = ({ navigation }) => {
  const [userDetails, setUserDetails] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [footerVisible, setFooterVisible] = useState(false);
  const footerAnim = useState(new Animated.Value(0))[0];

  useFocusEffect(
    useCallback(() => {
      const getUserData = async () => {
        try {
          const userData = await AsyncStorage.getItem('currentUser');
          if (userData) {
            setUserDetails(JSON.parse(userData));
          }
        } catch (error) {
          console.log('Failed to load user data:', error);
        }
      };
      getUserData();
    }, [])
  );

  const handleSearchSubmit = () => {
    const input = searchText.trim().toLowerCase();
    const validPlaces = ['rishikesh', 'haridwar', 'nainital', 'mussorie'];

    const matchedPlace = validPlaces.find(place => place === input);
    if (matchedPlace) {
      const formattedScreen = matchedPlace.charAt(0).toUpperCase() + matchedPlace.slice(1);
      navigation.navigate(formattedScreen);
      setSearchText('');
      Keyboard.dismiss();
    } else {
      alert('Destination not found. Please enter a valid destination name.');
    }
  };

  const handleScroll = (event) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    if (offsetY > 200 && !footerVisible) {
      setFooterVisible(true);
      Animated.timing(footerAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else if (offsetY < 100 && footerVisible) {
      setFooterVisible(false);
      Animated.timing(footerAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  };

  return (
    <ImageBackground source={require('../assets/bgimage.jpg')} style={styles.container}>
      <SafeAreaView style={styles.overlay}>
        <ScrollView
          contentContainerStyle={styles.scrollViewContent}
          showsVerticalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
        >
          <View style={styles.searchBarContainer}>
            <TextInput
              style={styles.searchBar}
              placeholder="Search"
              placeholderTextColor={COLORS.hex}
              value={searchText}
              onChangeText={setSearchText}
              onSubmitEditing={handleSearchSubmit}
            />
          </View>

          <View style={styles.contentContainer}>
            <Text style={styles.welcomeText}>
              Welcome {userDetails?.firstname || ''} {userDetails?.lastname || ''}
            </Text>

            <View style={styles.imageRow}>
              <TouchableOpacity onPress={() => navigation.navigate('Rishikesh')}>
                <View style={styles.circleImageContainer}>
                  <Image source={require('../assets/Rishikesh.png')} style={styles.destinationImage} />
                </View>
                <Text style={styles.imageText}>Rishikesh</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => navigation.navigate('Haridwar')}>
                <View style={styles.circleImageContainer}>
                  <Image source={require('../assets/Haridwar.png')} style={styles.destinationImage} />
                </View>
                <Text style={styles.imageText}>Haridwar</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.imageRow}>
              <TouchableOpacity onPress={() => navigation.navigate('Nainital')}>
                <View style={styles.circleImageContainer}>
                  <Image source={require('../assets/Nainital.png')} style={styles.destinationImage} />
                </View>
                <Text style={styles.imageText}>Nainital</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => navigation.navigate('Mussorie')}>
                <View style={styles.circleImageContainer}>
                  <Image source={require('../assets/Mussorie.png')} style={styles.destinationImage} />
                </View>
                <Text style={styles.imageText}>Mussorie</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.descriptionText}>
              Explore these amazing travel destinations. Click on the images to learn more about each destination.
            </Text>
          </View>
        </ScrollView>

        <Animated.View
          style={[
            styles.footer,
            {
              transform: [
                {
                  translateY: footerAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [100, 0],
                  }),
                },
              ],
              opacity: footerAnim,
            },
          ]}
        >
          <View style={styles.footerRow}>
            <TouchableOpacity onPress={() => navigation.navigate('TravelHomeScreen')}>
              <Icon name="home-outline" size={24} color="#000" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('About')}>
              <Icon name="information-circle-outline" size={24} color="#000" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('TermsAndCondition')}>
              <Icon name="document-text-outline" size={24} color="#000" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('Contact')}>
              <Icon name="mail-outline" size={24} color="#000" />
            </TouchableOpacity>
          </View>
        </Animated.View>
      </SafeAreaView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    resizeMode: 'cover',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  scrollViewContent: {
    paddingBottom: 200,
  },
  searchBarContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    alignItems: 'center',
  },
  searchBar: {
    backgroundColor: 'white',
    height: 40,
    borderRadius: 20,
    paddingLeft: 15,
    fontSize: 16,
    color: COLORS.hex,
    width: '80%',
    maxWidth: 400,
  },
  contentContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    marginTop: 20,
  },
  welcomeText: {
    fontSize: 20,
    fontWeight: 'normal',
    marginTop: 30,
    marginBottom: 40,
    color: 'white',
  },
  imageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 40,
  },
  circleImageContainer: {
    width: 150,
    height: 150,
    borderRadius: 40,
    overflow: 'hidden',
    marginHorizontal: 5,
  },
  destinationImage: {
    width: '100%',
    height: '100%',
  },
  imageText: {
    textAlign: 'center',
    marginTop: 5,
    color: 'white',
    fontSize: 20,
  },
  descriptionText: {
    color: 'white',
    textAlign: 'center',
    paddingHorizontal: 20,
    marginBottom: 40,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    backgroundColor: '#ffffffee',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderColor: '#ccc',
    zIndex: 10,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 30,
  },
});

export default TravelHomeScreen;