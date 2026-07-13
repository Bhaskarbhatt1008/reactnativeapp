import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  TouchableOpacity,
  RefreshControl,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../colors';

const BannedUsersScreen = () => {
  const [bannedUsers, setBannedUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('name');

  const fetchBannedUsers = async () => {
    try {
      const response = await fetch('http://10.93.89.183/Reactnative/get_banned_users.php');
      const data = await response.json();

      const users = data.users || [];
      setBannedUsers(users);
      setFilteredUsers(users);
    } catch (error) {
      console.error('Failed to fetch banned users:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchBannedUsers();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchBannedUsers();
    setSearch('');
  };

  const handleSearch = (text) => {
    setSearch(text);
    const lower = text.toLowerCase();
    const results = bannedUsers.filter(
      (u) =>
        `${u.firstname} ${u.lastname}`.toLowerCase().includes(lower) ||
        u.email?.toLowerCase().includes(lower)
    );
    setFilteredUsers(results);
  };

  const getSortedUsers = () => {
    const sorted = [...filteredUsers];
    if (sortBy === 'name') {
      return sorted.sort((a, b) => (a.firstname + a.lastname).localeCompare(b.firstname + b.lastname));
    } else if (sortBy === 'dateAsc') {
      return sorted.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    } else if (sortBy === 'dateDesc') {
      return sorted.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }
    return sorted;
  };

  const renderUser = ({ item }) => (
    <View style={styles.userCard}>
      <Text style={styles.username}>
        {item.firstname} {item.lastname}
      </Text>
      <Text style={styles.userEmail}>{item.email}</Text>
      <Text style={styles.createdAt}>
        {item.created_at ? new Date(item.created_at).toLocaleString() : ''}
      </Text>
      <Text style={styles.bannedTag}>BANNED</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Banned Users</Text>

      <View style={styles.controlBox}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={18} color="#888" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search banned users..."
            value={search}
            onChangeText={handleSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => handleSearch('')}>
              <Ionicons name="close-circle" size={18} color="#888" />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.sortTabs}>
          <TouchableOpacity
            style={[styles.sortTab, sortBy === 'name' && styles.sortTabActive]}
            onPress={() => setSortBy('name')}
          >
            <Text style={sortBy === 'name' ? styles.sortTextActive : styles.sortText}>Name</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.sortTab, sortBy === 'dateAsc' && styles.sortTabActive]}
            onPress={() => setSortBy('dateAsc')}
          >
            <Text style={sortBy === 'dateAsc' ? styles.sortTextActive : styles.sortText}>Date ↑</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.sortTab, sortBy === 'dateDesc' && styles.sortTabActive]}
            onPress={() => setSortBy('dateDesc')}
          >
            <Text style={sortBy === 'dateDesc' ? styles.sortTextActive : styles.sortText}>Date ↓</Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.primary} />
      ) : (
        <FlatList
          data={getSortedUsers()}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderUser}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={<Text style={styles.emptyText}>No banned users found.</Text>}
        />
      )}

      {!loading && (
        <TouchableOpacity style={styles.refreshButton} onPress={onRefresh}>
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
    backgroundColor: '#f8f9fa',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
    color: COLORS.primary,
    marginTop: 50,
  },
  controlBox: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
    elevation: 3,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: '#333',
  },
  sortTabs: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sortTab: {
    flex: 1,
    backgroundColor: '#eaeaea',
    paddingVertical: 8,
    marginHorizontal: 4,
    borderRadius: 8,
    alignItems: 'center',
  },
  sortTabActive: {
    backgroundColor: COLORS.primary,
  },
  sortText: {
    color: '#444',
    fontSize: 14,
    fontWeight: '500',
  },
  sortTextActive: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  userCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    elevation: 3,
  },
  username: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.black,
  },
  userEmail: {
    fontSize: 14,
    color: '#555',
    marginTop: 4,
  },
  createdAt: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  bannedTag: {
    marginTop: 6,
    fontSize: 13,
    color: '#d32f2f',
    fontWeight: 'bold',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 30,
    fontSize: 16,
    color: COLORS.gray,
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
    marginHorizontal: 100,
  },
  refreshButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});

export default BannedUsersScreen;
