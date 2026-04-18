import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { useAuth } from '../hooks/useAuth';

const SettingsScreen = ({ navigation }) => {
  const { user, clearAuthData } = useAuth();
  const [settings, setSettings] = useState({
    autoTriggerEnabled: true,
    distressThreshold: 7,
    locationHistoryEnabled: true,
    pushNotificationsEnabled: true,
  });

  const handleLogout = async () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', onPress: () => {} },
      {
        text: 'Logout',
        onPress: async () => {
          await AsyncStorage.removeItem('authToken');
          await AsyncStorage.removeItem('user');
          clearAuthData();
        },
      },
    ]);
  };

  const handleSettingChange = (key, value) => {
    setSettings({ ...settings, [key]: value });
  };

  return (
    <ScrollView style={styles.container}>
      {/* Profile Section */}
      <View style={styles.profileSection}>
        <View style={styles.profileAvatar}>
          <Text style={styles.profileAvatarText}>
            {user?.name?.charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text style={styles.profileName}>{user?.name}</Text>
        <Text style={styles.profileEmail}>{user?.email}</Text>
        <Text style={styles.profilePhone}>{user?.phone}</Text>
      </View>

      {/* SOS Settings */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Icon name="warning" size={24} color="#FF4757" />
          <Text style={styles.sectionTitle}>SOS Settings</Text>
        </View>

        <View style={styles.settingItem}>
          <View>
            <Text style={styles.settingName}>Auto-Trigger SOS</Text>
            <Text style={styles.settingDescription}>
              Trigger alert automatically when distress detected
            </Text>
          </View>
          <Switch
            value={settings.autoTriggerEnabled}
            onValueChange={(value) =>
              handleSettingChange('autoTriggerEnabled', value)
            }
          />
        </View>

        <View style={styles.settingItem}>
          <View>
            <Text style={styles.settingName}>Distress Threshold</Text>
            <Text style={styles.settingDescription}>
              Sensitivity: {settings.distressThreshold}/10
            </Text>
          </View>
        </View>
      </View>

      {/* Privacy & Location */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Icon name="privacy-tip" size={24} color="#2E86DE" />
          <Text style={styles.sectionTitle}>Privacy & Location</Text>
        </View>

        <View style={styles.settingItem}>
          <View>
            <Text style={styles.settingName}>Location History</Text>
            <Text style={styles.settingDescription}>
              Keep 24-hour location history
            </Text>
          </View>
          <Switch
            value={settings.locationHistoryEnabled}
            onValueChange={(value) =>
              handleSettingChange('locationHistoryEnabled', value)
            }
          />
        </View>

        <View style={styles.settingItem}>
          <View>
            <Text style={styles.settingName}>Push Notifications</Text>
            <Text style={styles.settingDescription}>
              Receive emergency alerts & updates
            </Text>
          </View>
          <Switch
            value={settings.pushNotificationsEnabled}
            onValueChange={(value) =>
              handleSettingChange('pushNotificationsEnabled', value)
            }
          />
        </View>
      </View>

      {/* About Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Icon name="info" size={24} color="#666" />
          <Text style={styles.sectionTitle}>About</Text>
        </View>

        <View style={styles.aboutItem}>
          <Text style={styles.aboutLabel}>Version</Text>
          <Text style={styles.aboutValue}>1.0.0</Text>
        </View>

        <View style={styles.aboutItem}>
          <Text style={styles.aboutLabel}>Build Number</Text>
          <Text style={styles.aboutValue}>2024.001</Text>
        </View>

        <TouchableOpacity style={styles.aboutLink}>
          <Text style={styles.aboutLinkText}>Privacy Policy</Text>
          <Icon name="chevron-right" size={20} color="#2E86DE" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.aboutLink}>
          <Text style={styles.aboutLinkText}>Terms of Service</Text>
          <Icon name="chevron-right" size={20} color="#2E86DE" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.aboutLink}>
          <Text style={styles.aboutLinkText}>Help & Support</Text>
          <Icon name="chevron-right" size={20} color="#2E86DE" />
        </TouchableOpacity>
      </View>

      {/* Emergency Contact */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Icon name="emergency" size={24} color="#A4161A" />
          <Text style={styles.sectionTitle}>Emergency</Text>
        </View>

        <TouchableOpacity style={styles.emergencyButton}>
          <Icon name="call" size={20} color="#fff" />
          <Text style={styles.emergencyButtonText}>Call 911 / Emergency</Text>
        </TouchableOpacity>
      </View>

      {/* Danger Zone */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Icon name="delete" size={24} color="#FF4757" />
          <Text style={styles.sectionTitle}>Danger Zone</Text>
        </View>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteButton}>
          <Text style={styles.deleteButtonText}>Delete Account</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          🛡️ Stay Safe • Stay Connected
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
  profileSection: {
    backgroundColor: '#fff',
    paddingVertical: 24,
    alignItems: 'center',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  profileAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FF4757',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  profileAvatarText: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
  },
  profileName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  profileEmail: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  profilePhone: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  section: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 8,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 10,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  settingDescription: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  aboutItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  aboutLabel: {
    fontSize: 14,
    color: '#666',
  },
  aboutValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  aboutLink: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  aboutLinkText: {
    fontSize: 14,
    color: '#2E86DE',
  },
  emergencyButton: {
    backgroundColor: '#A4161A',
    paddingVertical: 14,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emergencyButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  logoutButton: {
    backgroundColor: '#FFF3E0',
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  logoutButtonText: {
    color: '#FF6B6B',
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: '#FFEBEE',
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#C62828',
    fontWeight: '600',
  },
  footer: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#999',
  },
});

export default SettingsScreen;
