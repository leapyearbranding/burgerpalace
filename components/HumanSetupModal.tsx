import React, { useState, useEffect } from 'react';
import { View, Text, Modal, TouchableOpacity, TextInput, StyleSheet, Alert, Switch } from 'react-native';
import { saveHumanSettings, loadHumanSettings } from '../utils/settingsStorage';

interface HumanSetupModalProps {
  visible: boolean;
  onClose: () => void;
  onSettingsChange?: () => void;
}

export default function HumanSetupModal({ visible, onClose, onSettingsChange }: HumanSetupModalProps) {
  const [meetingUrl, setMeetingUrl] = useState('');
  const [isEnabled, setIsEnabled] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      loadSettings();
    }
  }, [visible]);

  const loadSettings = async () => {
    try {
      const settings = await loadHumanSettings();
      setMeetingUrl(settings.meetingUrl);
      setIsEnabled(settings.isEnabled);
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };

  const saveSettings = async () => {
    if (isEnabled && !meetingUrl.trim()) {
      Alert.alert('Error', 'Please enter a meeting URL when enabling Talk to Human');
      return;
    }

    setLoading(true);
    try {
      console.log('Attempting to save settings:', { isEnabled, meetingUrl: meetingUrl.trim() });
      
      const savedSettings = await saveHumanSettings({ 
        isEnabled, 
        meetingUrl: meetingUrl.trim() 
      });
      
      console.log('Settings saved successfully:', savedSettings);
      
      // Force a longer delay to ensure storage is complete
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Verify the save by reloading
      const verification = await loadHumanSettings();
      console.log('Verification load:', verification);
      
      if (verification.isEnabled !== isEnabled || verification.meetingUrl !== meetingUrl.trim()) {
        throw new Error('Settings verification failed - values do not match');
      }
      
      Alert.alert(
        'Settings Saved Successfully', 
        `Talk to Human is now ${isEnabled ? 'ENABLED' : 'DISABLED'}${isEnabled ? `\n\nMeeting URL: ${meetingUrl.trim()}` : ''}`,
        [{ 
          text: 'OK', 
          onPress: () => {
            onSettingsChange?.(); // Notify parent component of changes
            onClose();
          }
        }]
      );
      
    } catch (error) {
      console.error('Failed to save settings:', error);
      Alert.alert('Save Error', `Failed to save settings: ${error.message}. Please try again.`);
    } finally {
      setLoading(false);
    }
  };
  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <View style={styles.header}>
            <Text style={styles.title}>Talk to Human Setup</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.content}>
            <View style={styles.toggleContainer}>
              <Text style={styles.label}>Enable Talk to Human:</Text>
              <Switch
                value={isEnabled}
                onValueChange={setIsEnabled}
                trackColor={{ false: '#ddd', true: '#007AFF' }}
                thumbColor={isEnabled ? '#fff' : '#f4f3f4'}
              />
            </View>

            <Text style={styles.label}>Meeting URL:</Text>
            <TextInput
              style={styles.input}
              value={meetingUrl}
              onChangeText={setMeetingUrl}
              placeholder="Enter Zoom meeting URL"
              multiline
              numberOfLines={3}
              editable={isEnabled}
            />
            
            <TouchableOpacity
              style={[styles.saveBtn, loading && styles.disabled]}
              onPress={saveSettings}
              disabled={loading}
            >
              <Text style={styles.saveBtnText}>
                {loading ? 'Saving...' : 'Save'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modal: {
    backgroundColor: 'white',
    borderRadius: 12,
    width: '90%',
    maxWidth: 400,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  closeBtn: {
    padding: 5,
  },
  closeText: {
    fontSize: 18,
    color: '#666',
  },
  content: {
    padding: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    textAlignVertical: 'top',
    marginBottom: 20,
  },
  saveBtn: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  disabled: {
    opacity: 0.6,
  },
  saveBtnText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  toggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingVertical: 8,
  },
});