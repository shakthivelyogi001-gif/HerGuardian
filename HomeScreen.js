import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';

import PanicButton from '../components/PanicButton';
import { sosService } from '../services/apiService';
import { getCurrentLocation } from '../services/geolocationService';
import { useAuth } from '../hooks/useAuth';

const HomeScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [isTriggering, setIsTriggering] = useState(false);
  const [sosHistory, setSOSHistory] = useState([]);
  const [lastSOSTime, setLastSOSTime] = useState(null);

  useEffect(() => {
    loadSOSHistory();
  }, []);

  const loadSOSHistory = async () => {
    try {
      const response = await sosService.getHistory(5);
      setSOSHistory(response.data.sosEvents || []);
    } catch (error) {
      console.error('Failed to load SOS history:', error);
    }
  };

  const handlePanicPress = async () => {
    // Check rate limiting (1 per minute)
    if (lastSOSTime && Date.now() - lastSOSTime < 60000) {
      Alert.alert(
        'Rate Limited',
        'Please wait before sending another SOS alert.'
      );
      return;
    }

    try {
      setIsTriggering(true);

      // Get current location
      const coords = await getCurrentLocation();
      const location = {
        latitude: coords.latitude,
        longitude: coords.longitude,
        address: `${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`,
      };

      // Trigger SOS
      const response = await sosService.trigger(
        location.latitude,
        location.longitude,
        location.address
      );

      setLastSOSTime(Date.now());

      Alert.alert(
        '⚠️ SOS Alert Triggered',
        `Alert sent to ${response.data.contactsNotified} trusted contacts.\n\nYour location: ${location.address}`,
        [{ text: 'OK' }]
      );

      // Reload history
      loadSOSHistory();
    } catch (error) {
      console.error('SOS trigger error:', error);
      Alert.alert('Error', 'Failed to send SOS alert. Please try again.');
    } finally {
      setIsTriggering(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Greeting */}
      <View style={styles.greetingSection}>
        <Text style={styles.greeting}>
          Hello, {user?.name?.split(' ')[0] || 'User'}! 👋
        </Text>
        <Text style={styles.subGreeting}>
          Stay safe with women safety at your fingertips
        </Text>
      </View>

      {/* Panic Button Section */}
      <View style={styles.panicSection}>
        <View style={styles.sectionTitle}>
          <Icon name="warning" size={24} color="#FF4757" />
          <Text style={styles.sectionTitleText}>Emergency Alert</Text>
        </View>
        <View style={styles.panicContainer}>
          {isTriggering ? (
            <View style={styles.spinnerContainer}>
              <ActivityIndicator size="large" color="#FF4757" />
              <Text style={styles.spinnerText}>Sending Alert...</Text>
            </View>
          ) : (
            <PanicButton onPress={handlePanicPress} />
          )}
        </View>
        <Text style={styles.panicNote}>
          🚨 Tap the panic button to immediately alert your trusted contacts
          with your location and request immediate help.
        </Text>
      </View>

      {/* Quick Actions */}
      <View style={styles.actionsSection}>
        <View style={styles.sectionTitle}>
          <Icon name="lightning-bolt" size={24} color="#2E86DE" />
          <Text style={styles.sectionTitleText}>Quick Actions</Text>
        </View>

        <View style={styles.actionsGrid}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('Location')}
          >
            <Icon name="location-on" size={32} color="#2E86DE" />
            <Text style={styles.actionText}>Share Location</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('Contacts')}
          >
            <Icon name="contacts" size={32} color="#00A651" />
            <Text style={styles.actionText}>Manage Contacts</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard}>
            <Icon name="phone" size={32} color="#A4161A" />
            <Text style={styles.actionText}>Fake Call</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('Settings')}
          >
            <Icon name="settings" size={32} color="#666" />
            <Text style={styles.actionText}>Settings</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Recent SOS History */}
      {sosHistory.length > 0 && (
        <View style={styles.historySection}>
          <View style={styles.sectionTitle}>
            <Icon name="history" size={24} color="#666" />
            <Text style={styles.sectionTitleText}>Recent Alerts</Text>
          </View>

          {sosHistory.map((sos, index) => (
            <View key={index} style={styles.historyCard}>
              <View style={styles.historyHeader}>
                <Icon name="schedule" size={16} color="#666" />
                <Text style={styles.historyTime}>
                  {new Date(sos.timestamp).toLocaleString()}
                </Text>
              </View>
              <Text style={styles.historyStatus}>
                Status:{' '}
                <Text
                  style={[
                    styles.statusBadge,
                    sos.status === 'triggered'
                      ? { color: '#FF4757' }
                      : { color: '#00A651' },
                  ]}
                >
                  {sos.status.toUpperCase()}
                </Text>
              </Text>
              <Text style={styles.historyContacts}>
                📞 {sos.notifiedContacts.length} contacts notified
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Safety Tips */}
      <View style={styles.tipsSection}>
        <Text style={styles.tipsTitle}>💡 Safety Tips</Text>
        <Text style={styles.tipItem}>
          • Always keep your trusted contacts updated{'\n'}
          • Enable location services for accurate tracking{'\n'}
          • Update your emergency information regularly{'\n'}
          • Test your contacts periodically{'\n'}
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  greetingSection: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  greeting: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#333',
  },
  subGreeting: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  panicSection: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: '#fff',
    marginVertical: 10,
  },
  sectionTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitleText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 10,
  },
  panicContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  spinnerContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  spinnerText: {
    marginTop: 10,
    fontSize: 14,
    color: '#FF4757',
    fontWeight: '600',
  },
  panicNote: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: 20,
    fontStyle: 'italic',
  },
  actionsSection: {
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 20,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionText: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  historySection: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    marginTop: 10,
  },
  historyCard: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#FF4757',
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  historyTime: {
    fontSize: 12,
    color: '#666',
    marginLeft: 6,
  },
  historyStatus: {
    fontSize: 12,
    color: '#333',
    marginBottom: 4,
  },
  statusBadge: {
    fontWeight: 'bold',
  },
  historyContacts: {
    fontSize: 12,
    color: '#666',
  },
  tipsSection: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#FFF3E0',
    marginTop: 10,
    marginBottom: 20,
    borderRadius: 8,
    marginHorizontal: 20,
  },
  tipsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  tipItem: {
    fontSize: 12,
    color: '#555',
    lineHeight: 18,
  },
});

export default HomeScreen;
