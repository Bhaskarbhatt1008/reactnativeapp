import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../colors';

const AdminUsersScreen = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [sortBy, setSortBy] = useState('name');
  const [selectedUserId, setSelectedUserId] = useState(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://10.93.89.183/Reactnative/get_users.php');
      const json = await response.json();
      if (json.success) {
        setUsers(json.users);
      } else {
        Alert.alert('Error', 'Failed to load users');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Could not fetch users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleBanUnban = async (id, action) => {
    try {
      const params = new URLSearchParams();
      params.append('id', id.toString());
      params.append('action', action);

      const response = await fetch('http://10.93.89.183/Reactnative/ban_unban_user.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params.toString(),
      });

      const json = await response.json();
      if (json.success) {
        Alert.alert('Success', action === 'ban' ? 'User has been banned' : 'User has been unbanned');
        fetchUsers();
      } else {
        Alert.alert('Error', json.message || 'Operation failed');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Could not perform action');
    }
  };

  const handleDelete = (id) => {
    Alert.alert('Delete User', 'Are you sure you want to delete this user?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const response = await fetch('http://10.93.89.183/Reactnative/delete_user.php', {
              method: 'POST',
              headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
              body: `id=${id}`,
            });

            const json = await response.json();
            if (json.success) {
              setUsers((prevUsers) => prevUsers.filter((user) => user.id !== id));
              Alert.alert('Success', 'User deleted successfully');
            } else {
              Alert.alert('Error', json.message || 'Failed to delete user');
            }
          } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Could not delete user');
          }
        },
      },
    ]);
  };

  const handleRefresh = () => {
    setSearch('');
    fetchUsers();
  };

  const filtered = users.filter(
    (u) =>
      `${u.firstname} ${u.lastname}`.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'name') {
      return (a.firstname + a.lastname).localeCompare(b.firstname + b.lastname);
    } else if (sortBy === 'dateAsc') {
      return new Date(a.created_at) - new Date(b.created_at);
    } else if (sortBy === 'dateDesc') {
      return new Date(b.created_at) - new Date(a.created_at);
    }
    return 0;
  });

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Registered Users</Text>

      <View style={styles.controlBox}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={18} color="#888" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search users..."
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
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
          data={sorted}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => setSelectedUserId(selectedUserId === item.id ? null : item.id)}
              style={[
                styles.userCard,
                item.status === 'banned' && { backgroundColor: '#ffe6e6' }, // light red bg
              ]}
              activeOpacity={0.8}
            >
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.userName,
                    item.status === 'banned' && { color: '#d32f2f' }, // red text
                  ]}
                >
                  {item.firstname} {item.lastname}
                </Text>
                <Text style={styles.userEmail}>{item.email}</Text>
                <Text style={styles.userDate}>
                  {item.created_at ? new Date(item.created_at).toLocaleString() : ''}
                </Text>

                {selectedUserId === item.id && (
                  <View style={styles.actionButtons}>
                    <TouchableOpacity
                      onPress={() => handleBanUnban(item.id, 'ban')}
                      style={[styles.actionBtn, { backgroundColor: '#f44336' }]}
                    >
                      <Text style={styles.actionText}>Ban</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleBanUnban(item.id, 'unban')}
                      style={[styles.actionBtn, { backgroundColor: '#4caf50' }]}
                    >
                      <Text style={styles.actionText}>Unban</Text>
                    </TouchableOpacity>

                    {item.status === 'banned' && (
                      <View style={styles.bannedTag}>
                        <Text style={styles.bannedTagText}>BANNED</Text>
                      </View>
                    )}
                  </View>
                )}
              </View>
              <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.deleteBtn}>
                <Ionicons name="trash-outline" size={20} color="white" />
              </TouchableOpacity>
            </TouchableOpacity>
          )}
          ListEmptyComponent={<Text style={styles.noUserText}>No users found</Text>}
        />
      )}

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
  container: { flex: 1, padding: 20, backgroundColor: '#f0f4f7' },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 50,
    marginBottom: 20,
    color: COLORS.primary,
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
    padding: 15,
    marginBottom: 12,
    borderRadius: 12,
    elevation: 3,
  },
  userName: { fontSize: 16, fontWeight: 'bold', color: COLORS.black },
  userEmail: { fontSize: 14, color: '#666', marginTop: 4 },
  userDate: { fontSize: 12, color: '#aaa', marginTop: 4 },
  deleteBtn: {
    backgroundColor: COLORS.red,
    padding: 8,
    borderRadius: 50,
    position: 'absolute',
    right: 10,
    top: 10,
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 10,
  },
  actionBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  actionText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  bannedTag: {
    backgroundColor: '#e53935',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
    marginLeft: 10,
  },
  bannedTagText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  noUserText: { textAlign: 'center', color: '#888', marginTop: 40 },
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

export default AdminUsersScreen;
