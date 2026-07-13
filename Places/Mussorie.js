import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  ScrollView,
  Modal,
  Pressable,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SliderBox } from 'react-native-image-slider-box';
import MapView, { Marker } from 'react-native-maps';

const Mussorie = () => {
  const images = [
    'https://www.holidify.com/images/cmsuploads/compressed/K1_20170923162007.PNG',
    'https://www.holidify.com/images/cmsuploads/compressed/10743468630805372886964713923326280309886352n_20220325185042.jpeg',
    'https://www.holidify.com/images/cmsuploads/compressed/jharpanifalls_20190511145913_20190511145952.jpg',
    'https://www.holidify.com/images/cmsuploads/compressed/kellogg-memorial-church-mussoorie-tourism-entry-fee-timings-holidays-reviews-header_20220325190127.jpeg',
    'https://www.holidify.com/images/cmsuploads/compressed/799px-Jwala_Devi_Temple_NEW_20200707165428.jpg',
  ];

  const imageTexts = [
    'Kempty Falls',
    'Dalai Hills',
    'Jharipani Falls',
    'Kellogg Memorial Church',
    'Jwala Devi Temple',
  ];

  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [alertMessage, setAlertMessage] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedDay, setSelectedDay] = useState(null);
  const [showForecast, setShowForecast] = useState(false);

  useEffect(() => {
    const apiKey = 'e4811f53341b46e68ce05eed4678e522';
    const city = 'Mussoorie';

    const fetchWeather = async () => {
      try {
        const weatherRes = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}`
        );
        const weatherData = await weatherRes.json();
        setWeather(weatherData);

        const tempC = weatherData.main?.temp - 273.15;
        const weatherDescription = weatherData.weather?.[0]?.description?.toLowerCase() || '';

        let alerts = [];
        if (tempC > 30) alerts.push('⚠️ High temperature alert: above 30°C');

        if (weatherDescription.includes('light rain')) {
          alerts.push('🌧️ Rain in Mussoorie');
        } else if (
          weatherDescription.includes('moderate rain') ||
          weatherDescription.includes('heavy rain')
        ) {
          alerts.push('⚠️ Rain alert in Mussoorie');
        }

        setAlertMessage(
          alerts.length > 0
            ? alerts.join('\n') + '\n🧳 Plan your visit accordingly!'
            : '✅ Weather looks great! Have a nice day.'
        );

        const forecastRes = await fetch(
          `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}`
        );
        const forecastData = await forecastRes.json();
        const dailyForecast = forecastData.list.filter(item =>
          item.dt_txt.includes('12:00:00')
        );
        setForecast(dailyForecast.slice(0, 5));
      } catch (error) {
        console.error('Weather fetch error:', error);
        setAlertMessage('❌ Failed to fetch weather.');
      }
    };

    fetchWeather();
  }, []);

  const openModal = (day) => {
    setSelectedDay(day);
    setModalVisible(true);
  };

  const getWeatherIcon = (main) => {
    const icons = {
      Clear: '☀️',
      Rain: '🌧️',
      Clouds: '☁️',
      Thunderstorm: '⛈️',
      Snow: '❄️',
      Drizzle: '🌦️',
      Mist: '🌫️',
    };
    return icons[main] || '🌡️';
  };

  const attractions = [
    { lat: 30.4576, lon: 78.0668, title: 'Kempty Falls' },
    { lat: 30.4601, lon: 78.0692, title: 'Dalai Hills' },
    { lat: 30.4320, lon: 78.1014, title: 'Jharipani Falls' },
    { lat: 30.4575, lon: 78.0735, title: 'Kellogg Memorial Church' },
    { lat: 30.4398, lon: 78.0921, title: 'Jwala Devi Temple' },
  ];

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Explore the Beauty Of Mussorie</Text>

      <SliderBox
        images={images}
        autoplay
        circleLoop
        sliderBoxHeight={250}
        dotColor="#FF6347"
        inactiveDotColor="#90A4AE"
        imageLoadingColor="#2196F3"
        onCurrentImagePressed={(index) =>
          Alert.alert('Place Selected', `You clicked on ${imageTexts[index]}`)
        }
      />

      {weather && (
        <View style={styles.weatherContainer}>
          <Text style={styles.weatherText}>
            {weather.weather[0].description}, {Math.round(weather.main.temp - 273.15)}°C
          </Text>
        </View>
      )}

      <View style={styles.alertContainer}>
        <Text style={styles.alertText}>{alertMessage}</Text>
      </View>

      <TouchableOpacity onPress={() => setShowForecast(!showForecast)}>
        <Text style={styles.forecastToggle}>
          🌤 5-Day Forecast {showForecast ? '▲' : '▼'}
        </Text>
      </TouchableOpacity>

      {showForecast && (
        <View style={styles.forecastBox}>
          <Text style={styles.forecastTitle}>Upcoming Weather</Text>
          <View style={styles.forecastContainer}>
            {forecast.map((day, index) => (
              <Pressable
                key={index}
                style={styles.forecastCard}
                onPress={() => openModal(day)}
              >
                <Text style={styles.dateText}>{day.dt_txt.split(' ')[0]}</Text>
                <Text style={styles.icon}>{getWeatherIcon(day.weather[0].main)}</Text>
                <Text style={styles.tempText}>
                  {Math.round(day.main.temp - 273.15)}°C
                </Text>
                <Text style={styles.conditionText}>{day.weather[0].main}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            {selectedDay && (
              <>
                <Text style={styles.modalTitle}>📅 {selectedDay.dt_txt.split(' ')[0]}</Text>
                <Text style={styles.modalText}>
                  🌡 Temp: {Math.round(selectedDay.main.temp - 273.15)}°C
                </Text>
                <Text style={styles.modalText}>
                  💧 Humidity: {selectedDay.main.humidity}%
                </Text>
                <Text style={styles.modalText}>
                  ☁️ Weather: {selectedDay.weather[0].description}
                </Text>

                {/* 🟡 Rain Alert Logic in Modal */}
                {(() => {
                  const desc = selectedDay.weather[0].description.toLowerCase();
                  if (desc.includes('light rain')) {
                    return <Text style={styles.modalText}>🌧️ Rain in Mussoorie</Text>;
                  } else if (
                    desc.includes('moderate rain') ||
                    desc.includes('heavy rain')
                  ) {
                    return <Text style={styles.modalText}>⚠️ Rain alert in Mussoorie</Text>;
                  }
                  return null;
                })()}

                <Pressable
                  onPress={() => setModalVisible(false)}
                  style={styles.closeButton}
                >
                  <Text style={{ color: '#fff', fontWeight: 'bold' }}>Close</Text>
                </Pressable>
              </>
            )}
          </View>
        </View>
      </Modal>

      <Text style={styles.sectionTitle}>🗺 Tourist Attractions</Text>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: 30.4576,
          longitude: 78.0668,
          latitudeDelta: 0.08,
          longitudeDelta: 0.08,
        }}
      >
        {attractions.map((place, idx) => (
          <Marker
            key={idx}
            coordinate={{ latitude: place.lat, longitude: place.lon }}
            title={place.title}
          />
        ))}
      </MapView>

      <Text style={styles.bottomText}>
        Plan your Mussoorie trip with joy and readiness!
      </Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, marginTop: 40 },
  title: { fontSize: 20, marginBottom: 10, marginLeft: 20, fontWeight: 'bold' },
  bottomText: { fontSize: 16, margin: 15, textAlign: 'center' },
  weatherContainer: {
    padding: 10,
    backgroundColor: '#e3f2fd',
    borderRadius: 10,
    margin: 10,
    alignSelf: 'center',
  },
  weatherText: { fontSize: 16 },
  alertContainer: {
    padding: 10,
    backgroundColor: '#fff3cd',
    borderRadius: 10,
    margin: 10,
    borderColor: '#ffcc00',
    borderWidth: 1,
  },
  alertText: {
    fontSize: 16,
    color: '#665c00',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  forecastToggle: {
    fontSize: 18,
    fontWeight: '600',
    margin: 15,
    color: '#007bff',
  },
  forecastBox: {
    backgroundColor: '#f0f9ff',
    marginHorizontal: 15,
    padding: 15,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 4,
  },
  forecastTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
    color: '#333',
  },
  forecastContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
  },
  forecastCard: {
    backgroundColor: '#f5fafd',
    padding: 12,
    margin: 5,
    borderRadius: 12,
    width: '42%',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  dateText: {
    fontWeight: 'bold',
    fontSize: 14,
    marginBottom: 5,
  },
  icon: {
    fontSize: 30,
    marginVertical: 5,
  },
  tempText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  conditionText: {
    fontSize: 14,
    color: '#333',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    margin: 15,
  },
  map: {
    width: Dimensions.get('window').width - 30,
    height: 300,
    margin: 15,
    borderRadius: 10,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: '#000000aa',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
  },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  modalText: { fontSize: 16, marginVertical: 3 },
  closeButton: {
    marginTop: 15,
    backgroundColor: '#007BFF',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
  },
});

export default Mussorie;
