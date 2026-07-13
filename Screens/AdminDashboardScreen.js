import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import COLORS from '../colors';

const AdminDashboardScreen = () => {
  const navigation = useNavigation();
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [totalUsers, setTotalUsers] = useState(null);
  const [bannedUsers, setBannedUsers] = useState(null);

  const handleLogout = () => {
    navigation.navigate('LoginScreen');
  };

  const options = [
    {
      id: '1',
      title: 'Manage Users',
      icon: 'people-outline',
      screen: 'AdminUsers',
    },
    {
      id: '2',
      title: 'View Contact Messages',
      icon: 'call-outline',
      screen: 'AdminContacts',
    },
  ];

  const filteredOptions = options.filter((option) =>
    option.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleRefresh = () => {
    setLoading(true);
    setSearchQuery('');
    fetchUserCount();
    fetchBannedUserCount();
    setTimeout(() => {
      setLoading(false);
    }, 500);
  };

  const fetchUserCount = async () => {
    try {
      const response = await fetch('http://10.93.89.183/Reactnative/get_user_count.php');
      const data = await response.json();
      if (data.total_users !== undefined) {
        setTotalUsers(data.total_users);
      } else {
        console.error('Failed to fetch total users');
      }
    } catch (error) {
      console.error('Error fetching user count:', error);
    }
  };

  const fetchBannedUserCount = async () => {
    try {
      const response = await fetch('http://10.93.89.183/Reactnative/get_banned_user_count.php');
      const data = await response.json();
      if (data.banned_users !== undefined) {
        setBannedUsers(data.banned_users);
      } else {
        console.error('Failed to fetch banned users');
      }
    } catch (error) {
      console.error('Error fetching banned user count:', error);
    }
  };

  // Initial fetch on first load
  useEffect(() => {
    fetchUserCount();
    fetchBannedUserCount();
  }, []);

  // Auto refresh when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchUserCount();
      fetchBannedUserCount();
    });

    return unsubscribe;
  }, [navigation]);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Admin Dashboard</Text>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Ionicons name="log-out-outline" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Search Box */}
      <TextInput
        style={styles.searchBox}
        placeholder="Search options..."
        value={searchQuery}
        onChangeText={(text) => setSearchQuery(text)}
      />

      {/* Stats Row */}
      <View style={styles.statsRow}>
        {/* Total Users */}
        <View style={[styles.statsCard, styles.totalUsersCard]}>
          <Ionicons name="people" size={28} color={COLORS.primary} />
          <View style={{ marginLeft: 12 }}>
            <Text style={styles.statsTitle}>Total Users</Text>
            <Text style={styles.statsValue}>
              {totalUsers !== null ? totalUsers : '--'}
            </Text>
          </View>
        </View>

        {/* Banned Users */}
        <TouchableOpacity
          style={[styles.statsCard, styles.bannedUsersCard]}
          onPress={() => navigation.navigate('BannedUsers', { filter: 'banned' })}
          disabled={bannedUsers === null}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Ionicons name="ban" size={25} color="#fff" style={{ marginRight: 10, marginLeft:-10}} />
          <View>
            <Text style={[styles.statsTitle, { color: '#fff' }]}>Banned Users</Text>
            <Text style={[styles.statsValue, { color: '#fff' }]}>
              {bannedUsers !== null ? bannedUsers : '--'}
            </Text>
          </View>
        </View>

        </TouchableOpacity>
      </View>

      {/* Dashboard Options */}
      {loading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : (
        filteredOptions.map((option) => (
          <TouchableOpacity
            key={option.id}
            style={styles.card}
            onPress={() => navigation.navigate(option.screen)}
          >
            <Ionicons name={option.icon} size={30} color={COLORS.primary} />
            <Text style={styles.cardText}>{option.title}</Text>
          </TouchableOpacity>
        ))
      )}

      {/* Refresh Button */}
      {!loading && (
        <TouchableOpacity style={styles.refreshButton} onPress={handleRefresh}>
          <Ionicons name="refresh" size={20} color="#fff" />
          <Text style={styles.refreshButtonText}>Refresh</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f0f4f7',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginTop: 50,
    color: COLORS.primary,
  },
  logoutButton: {
    padding: 6,
    marginTop: 50,
    borderRadius: 8,
  },
  searchBox: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 10,
    fontSize: 16,
    marginBottom: 10,
    elevation: 2,
  },
  statsRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  statsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderRadius: 12,
    elevation: 4,
    marginBottom: 0,
  },
  totalUsersCard: {
    backgroundColor: 'green',
    flex: 1,
    marginRight: 10,
  },
  bannedUsersCard: {
    backgroundColor: 'red',
    flex: 1,
  },
  statsTitle: {
    fontSize: 16,
    color: COLORS.gray,
    fontWeight: '500',
  },
  statsValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  card: {
    backgroundColor: '#fff',
    padding: 20,
    marginVertical: 10,
    borderRadius: 12,
    elevation: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardText: {
    marginLeft: 20,
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  refreshButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.black,
    padding: 12,
    borderRadius: 10,
    marginTop: 'auto',
    marginBottom: 10,
    marginLeft: 100,
    marginRight: 100,
  },
  refreshButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});

export default AdminDashboardScreen;
