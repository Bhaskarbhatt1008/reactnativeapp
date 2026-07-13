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
  Modal,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../colors';

const AdminContactsScreen = () => {
  const [contacts, setContacts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedContact, setSelectedContact] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all'); // ✅ ADDED

  const API_URL = 'http://10.93.89.183/reactnative/get_contacts.php';
  const UPDATE_URL = 'http://10.93.89.183/reactnative/update_status.php';
  const DELETE_URL = 'http://10.93.89.183/reactnative/delete_contact.php';

  const fetchContacts = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();

      if (data.success) {
        setContacts(data.contacts);
      } else {
        Alert.alert('Error', 'Failed to fetch contacts');
      }
    } catch (error) {
      Alert.alert('Error', 'Server error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const handleRefresh = () => {
    setSearch('');
    setFilterStatus('all'); // ✅ RESET FILTER
    setLoading(true);
    fetchContacts();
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
        const updatedContacts = contacts.map((c) =>
          c.id === selectedContact.id ? { ...c, status } : c
        );

        setContacts(updatedContacts);

        const updatedSelected = updatedContacts.find(
          (c) => c.id === selectedContact.id
        );

        setSelectedContact(updatedSelected);

        Alert.alert(
          "Success",
          "Status Updated Successfully",
          [{ text: "OK", onPress: () => setModalVisible(false) }],
          { cancelable: false }
        );
      } else {
        Alert.alert("Error", json.message);
      }
    } catch (error) {
      Alert.alert("Error", "Update failed");
    }
  };

  const handleDelete = (id) => {
    Alert.alert(
      'Delete Message',
      'Are you sure you want to delete this message?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(DELETE_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: `id=${id}`,
              });

              const json = await response.json();

              if (json.success) {
                setContacts((prev) => prev.filter((c) => c.id !== id));
              } else {
                Alert.alert('Error', 'Delete failed');
              }
            } catch (error) {
              Alert.alert('Error', 'Server error');
            }
          },
        },
      ]
    );
  };

  // ✅ UPDATED FILTER LOGIC
  const filtered = contacts.filter((item) => {
    const matchesSearch =
      item.name?.toLowerCase().includes(search.toLowerCase()) ||
      item.email?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      filterStatus === 'all' || item.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const renderItem = ({ item }) => (
    <View style={styles.userCard}>
      <TouchableOpacity
        style={{ flex: 1 }}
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

        <View
          style={[
            styles.statusBadge,
            item.status === 'solved'
              ? styles.solvedBadge
              : styles.pendingBadge,
          ]}
        >
          <Text style={styles.statusText}>
            {item.status === 'solved' ? 'Solved' : 'Pending'}
          </Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={() => handleDelete(item.id)}
      >
        <Ionicons name="trash-outline" size={20} color="#fff" />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Contact Messages</Text>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={18} color="#888" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search contacts..."
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color="#888" />
          </TouchableOpacity>
        )}
      </View>

      {/* Status Filter */}
      <View style={styles.filterRow}>
        {['all', 'pending', 'solved'].map((status) => (
          <Pressable
            key={status}
            style={[
              styles.filterButton,
              filterStatus === status && styles.activeFilter,
            ]}
            onPress={() => setFilterStatus(status)}
          >
            <Text
              style={
                filterStatus === status
                  ? styles.activeFilterText
                  : styles.filterText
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

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.primary} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          ListEmptyComponent={
            <Text style={styles.noUserText}>No contacts found</Text>
          }
        />
      )}

      {!loading && (
        <TouchableOpacity style={styles.refreshButton} onPress={handleRefresh}>
          <Ionicons name="refresh" size={20} color="#fff" />
          <Text style={styles.refreshButtonText}>Refresh</Text>
        </TouchableOpacity>
      )}

      {/* Modal */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setModalVisible(false)}
        >
          <Pressable style={styles.modalContent}>
            <Text style={styles.modalTitle}>Message</Text>
            <Text style={styles.modalMessage}>
              {selectedContact?.message}
            </Text>

            <View style={styles.statusButtonContainer}>
              <Pressable
                style={[styles.statusButton, styles.pendingBadge]}
                onPress={() => updateStatus('pending')}
              >
                <Text style={styles.statusText}>Pending</Text>
              </Pressable>

              <Pressable
                style={[styles.statusButton, styles.solvedBadge]}
                onPress={() => updateStatus('solved')}
              >
                <Text style={styles.statusText}>Solved</Text>
              </Pressable>
            </View>

            <Pressable
              style={styles.closeButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.closeText}>Close</Text>
            </Pressable>
          </Pressable>
        </Pressable>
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
  filterRow: { flexDirection: 'row', justifyContent: 'space-between' },
  filterButton: {
    flex: 1,
    backgroundColor: '#eaeaea',
    paddingVertical: 8,
    marginHorizontal: 4,
    borderRadius: 8,
    alignItems: 'center',
  },
  activeFilter: {
    borderWidth: 2,
    borderColor: '#1976D2',
    backgroundColor: '#E3F2FD',
  },
  filterText: { color: '#444' },
  activeFilterText: { color: '#1976D2', fontWeight: 'bold' },
  userCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    marginBottom: 12,
    borderRadius: 12,
    elevation: 3,
  },
  userName: { fontSize: 16, fontWeight: 'bold', color: COLORS.black },
  userEmail: { fontSize: 14, color: '#666', marginTop: 4 },
  userDate: { fontSize: 12, color: '#aaa', marginTop: 4 },
  statusBadge: {
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  solvedBadge: { backgroundColor: 'green' },
  pendingBadge: { backgroundColor: '#f1c40f' },
  statusText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
  deleteBtn: {
    backgroundColor: COLORS.red,
    padding: 8,
    borderRadius: 50,
  },
  noUserText: {
    textAlign: 'center',
    color: '#888',
    marginTop: 40,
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
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    width: '100%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: COLORS.primary,
  },
  modalMessage: {
    fontSize: 16,
    color: COLORS.black,
    marginBottom: 20,
  },
  statusButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  statusButton: {
    flex: 1,
    marginHorizontal: 5,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  closeButton: {
    alignSelf: 'flex-end',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 8,
  },
  closeText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default AdminContactsScreen;