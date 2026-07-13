import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  TextInput,
  Pressable,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../colors';

const AdminContactsScreen = () => {
  const [contacts, setContacts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('dateDesc');

  const [selectedContact, setSelectedContact] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  const API_URL = 'http://10.93.89.183/reactnative/get_contacts.php';
  const UPDATE_URL = 'http://10.93.89.183/reactnative/update_status.php';
  const DELETE_URL = 'http://10.93.89.183/reactnative/delete_contact.php';

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      if (data.success) {
        setContacts(data.contacts);
      }
    } catch {
      Alert.alert('Error', 'Server error');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (status) => {
    try {
      const response = await fetch(UPDATE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `id=${selectedContact.id}&status=${status}`,
      });

      const json = await response.json();

      if (json.success) {
        setContacts((prev) =>
          prev.map((c) =>
            c.id === selectedContact.id ? { ...c, status } : c
          )
        );
        setModalVisible(false);
      }
    } catch {
      Alert.alert('Error', 'Update failed');
    }
  };

  const deleteContact = async () => {
    Alert.alert('Confirm Delete', 'Are you sure?', [
      { text: 'Cancel' },
      {
        text: 'Delete',
        onPress: async () => {
          try {
            const response = await fetch(DELETE_URL, {
              method: 'POST',
              headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
              body: `id=${selectedContact.id}`,
            });

            const json = await response.json();

            if (json.success) {
              setContacts((prev) =>
                prev.filter((c) => c.id !== selectedContact.id)
              );
              setModalVisible(false);
            }
          } catch {
            Alert.alert('Error', 'Delete failed');
          }
        },
      },
    ]);
  };

  const searched = contacts.filter(
    (item) =>
      item.name?.toLowerCase().includes(search.toLowerCase()) ||
      item.email?.toLowerCase().includes(search.toLowerCase())
  );

  const statusFiltered =
    filterStatus === 'all'
      ? searched
      : searched.filter((item) => item.status === filterStatus);

  const finalData = [...statusFiltered].sort((a, b) => {
    if (sortBy === 'dateAsc') {
      return new Date(a.created_at) - new Date(b.created_at);
    }
    return new Date(b.created_at) - new Date(a.created_at);
  });

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Contact Messages</Text>

      {/* Controls */}
      <View style={styles.controlBox}>

        {/* Search */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={18} color="#888" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search contacts..."
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* Status Filter */}
        <View style={styles.sortTabs}>
          {['all', 'pending', 'solved'].map((status) => (
            <Pressable
              key={status}
              android_ripple={{ color: 'transparent' }}
              style={[
                styles.sortTab,
                filterStatus === status && styles.sortTabActive,
              ]}
              onPress={() => setFilterStatus(status)}
            >
              <Text
                style={
                  filterStatus === status
                    ? styles.sortTextActive
                    : styles.sortText
                }
              >
                {status === 'all'
                  ? 'All'
                  : status === 'pending'
                  ? 'Pending'
                  : 'Solved'}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Date Sort */}
        <View style={styles.sortTabs}>
          <Pressable
            style={styles.sortTab}
            onPress={() => setSortBy('dateAsc')}
          >
            <Text
              style={
                sortBy === 'dateAsc'
                  ? styles.dateActiveText
                  : styles.sortText
              }
            >
              Date ↑
            </Text>
          </Pressable>

          <Pressable
            style={styles.sortTab}
            onPress={() => setSortBy('dateDesc')}
          >
            <Text
              style={
                sortBy === 'dateDesc'
                  ? styles.dateActiveText
                  : styles.sortText
              }
            >
              Date ↓
            </Text>
          </Pressable>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.primary} />
      ) : (
        <FlatList
          data={finalData}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.userCard}
              onPress={() => {
                setSelectedContact(item);
                setModalVisible(true);
              }}
            >
              <Text style={styles.userName}>{item.name}</Text>
              <Text style={styles.userEmail}>{item.email}</Text>
              <Text style={styles.userDate}>
                {new Date(item.created_at).toLocaleString()}
              </Text>
            </TouchableOpacity>
          )}
        />
      )}

      {/* Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            {selectedContact && (
              <>
                <Text style={styles.modalTitle}>
                  {selectedContact.name}
                </Text>
                <Text style={styles.modalText}>
                  {selectedContact.message}
                </Text>

                <View style={styles.modalButtons}>
                  <TouchableOpacity
                    style={styles.solveBtn}
                    onPress={() => updateStatus('solved')}
                  >
                    <Text style={styles.btnText}>Mark Solved</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={deleteContact}
                  >
                    <Text style={styles.btnText}>Delete</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={{ marginTop: 15, color: 'gray' }}>
                    Close
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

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

  searchInput: { flex: 1, marginLeft: 10 },

  sortTabs: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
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
    borderWidth: 2,
    borderColor: '#1976D2',
    backgroundColor: '#E3F2FD',
  },

  sortText: { color: '#444' },
  sortTextActive: { color: '#1976D2', fontWeight: 'bold' },
  dateActiveText: { color: '#1976D2', fontWeight: 'bold' },

  userCard: {
    backgroundColor: '#fff',
    padding: 15,
    marginBottom: 12,
    borderRadius: 12,
    elevation: 3,
  },

  userName: { fontSize: 16, fontWeight: 'bold' },
  userEmail: { fontSize: 14, color: '#666', marginTop: 4 },
  userDate: { fontSize: 12, color: '#aaa', marginTop: 4 },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  modalBox: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    width: '85%',
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  modalText: { marginBottom: 20 },

  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  solveBtn: {
    backgroundColor: 'green',
    padding: 10,
    borderRadius: 8,
  },

  deleteBtn: {
    backgroundColor: 'red',
    padding: 10,
    borderRadius: 8,
  },

  btnText: { color: '#fff', fontWeight: 'bold' },
});

export default AdminContactsScreen;