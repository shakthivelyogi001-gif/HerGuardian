import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

const LocationShareScreen = () => {
  const [isSharingActive, setIsSharingActive] = useState(false);
  const [selectedContacts, setSelectedContacts] = useState([]);

  const handleToggleSharing = () => {
    setIsSharingActive(!isSharingActive);
    if (!isSharingActive) {
      Alert.alert('✓ Sharing Enabled', 'Your location is now being shared with your trusted contacts');
    } else {
      Alert.alert('✓ Sharing Disabled', 'Location sharing has been stopped');
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Status Card */}
      <View style={[styles.statusCard, isSharingActive ? styles.statusActive : styles.statusInactive]}>
        <Icon
          name={isSharingActive ? 'location-on' : 'location-off'}
          size={40}
          color={isSharingActive ? '#00A651' : '#999'}
        />
        <Text style={styles.statusTitle}>
          {isSharingActive ? 'Location Sharing Active' : 'Location Sharing Not Active'}
        </Text>
        <Text style={styles.statusDescription}>
          {isSharingActive
            ? 'Your position is being shared in real-time'
            : 'Enable to share your live location'}
        </Text>
      </View>

      {/* Toggle Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Enable Location Sharing</Text>
          <Switch
            value={isSharingActive}
            onValueChange={handleToggleSharing}
            trackColor={{ false: '#ccc', true: '#81C784' }}
            thumbColor={isSharingActive ? '#00A651' : '#999'}
          />
        </View>
      </View>

      {/* Shared Contacts */}
      {isSharingActive && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📍 Sharing With</Text>
          <View style={styles.contactsList}>
            <View style={styles.contactItem}>
              <Icon name="person" size={24} color="#FF4757" />
              <Text style={styles.contactName}>Mom</Text>
              <Icon name="check-circle" size={24} color="#00A651" />
            </View>
            <View style={styles.contactItem}>
              <Icon name="person" size={24} color="#FF4757" />
              <Text style={styles.contactName}>Best Friend</Text>
              <Icon name="check-circle" size={24} color="#00A651" />
            </View>
          </View>
        </View>
      )}

      {/* Map Preview */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📱 Live Map</Text>
        <View style={styles.mapPlaceholder}>
          <Icon name="map" size={80} color="#ddd" />
          <Text style={styles.mapText}>Map view will appear here</Text>
          <Text style={styles.mapSubtext}>Integration with Google Maps</Text>
        </View>
      </View>

      {/* History */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📊 Route History</Text>
        <View style={styles.historyCard}>
          <Text style={styles.historyText}>✓ Today: 2.3 km traveled</Text>
          <Text style={styles.historyText}>✓ This Week: 15.4 km</Text>
          <Text style={styles.historyText}>✓ Safe zones visited: 8</Text>
        </View>
      </View>

      {/* Report Unsafe Area */}
      <View style={styles.section}>
        <TouchableOpacity style={styles.reportButton}>
          <Icon name="warning" size={20} color="#fff" />
          <Text style={styles.reportButtonText}>Report Unsafe Area</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  statusCard: {
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 16,
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusActive: {
    backgroundColor: '#E8F5E9',
  },
  statusInactive: {
    backgroundColor: '#F5F5F5',
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 12,
  },
  statusDescription: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  section: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  contactsList: {
    marginTop: 12,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  contactName: {
    flex: 1,
    marginLeft: 12,
    fontSize: 14,
    color: '#333',
  },
  mapPlaceholder: {
    height: 200,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
  },
  mapText: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
  },
  mapSubtext: {
    fontSize: 12,
    color: '#bbb',
    marginTop: 4,
  },
  historyCard: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  historyText: {
    fontSize: 12,
    color: '#333',
    marginVertical: 4,
  },
  reportButton: {
    flexDirection: 'row',
    backgroundColor: '#FF6B6B',
    padding: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
  },
  reportButtonText: {
    color: '#fff',
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
  },
});

export default LocationShareScreen;
