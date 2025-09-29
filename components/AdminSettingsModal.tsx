import React, { useState, useEffect } from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet, ScrollView, TextInput, Switch, Alert } from 'react-native';
import { saveAdminSettings, loadAdminSettings, AdminSettings, TextRecipient } from '../utils/adminSettings';

interface AdminSettingsModalProps {
  visible: boolean;
  onClose: () => void;
  onSettingsChange: (settings: AdminSettings) => void;
}

export default function AdminSettingsModal({ visible, onClose, onSettingsChange }: AdminSettingsModalProps) {
  const [settings, setSettings] = useState<AdminSettings>({
    showPhotoIcons: true,
    textRecipients: [],
    customerNotifications: true
  });

  const [newRecipient, setNewRecipient] = useState({ name: '', phone: '' });

  useEffect(() => {
    if (visible) {
      loadSettings();
    }
  }, [visible]);

  const loadSettings = async () => {
    try {
      const loadedSettings = await loadAdminSettings();
      setSettings(loadedSettings);
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };

  const handleSave = async () => {
    try {
      const savedSettings = await saveAdminSettings(settings);
      onSettingsChange(savedSettings);
      Alert.alert('Success', 'Settings saved successfully!');
      onClose();
    } catch (error) {
      Alert.alert('Error', 'Failed to save settings');
    }
  };

  const addRecipient = () => {
    if (newRecipient.name.trim() && newRecipient.phone.trim() && settings.textRecipients.length < 10) {
      const recipient: TextRecipient = {
        id: Date.now().toString(),
        name: newRecipient.name.trim(),
        phone: newRecipient.phone.trim()
      };
      setSettings(prev => ({
        ...prev,
        textRecipients: [...prev.textRecipients, recipient]
      }));
      setNewRecipient({ name: '', phone: '' });
    }
  };

  const removeRecipient = (id: string) => {
    setSettings(prev => ({
      ...prev,
      textRecipients: prev.textRecipients.filter(r => r.id !== id)
    }));
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <View style={styles.header}>
            <Text style={styles.title}>Display & Notification Settings</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.content}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Display Settings</Text>
              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>Show Photo Icons on Menu Items</Text>
                <Switch
                  value={settings.showPhotoIcons}
                  onValueChange={(value) => setSettings(prev => ({ ...prev, showPhotoIcons: value }))}
                />
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Text Notifications</Text>
              <Text style={styles.description}>Add up to 10 people to receive order notifications</Text>
              
              <View style={styles.inputRow}>
                <TextInput
                  style={[styles.input, { flex: 1, marginRight: 8 }]}
                  placeholder="Name"
                  value={newRecipient.name}
                  onChangeText={(text) => setNewRecipient(prev => ({ ...prev, name: text }))}
                />
                <TextInput
                  style={[styles.input, { flex: 1, marginRight: 8 }]}
                  placeholder="Phone Number"
                  value={newRecipient.phone}
                  onChangeText={(text) => setNewRecipient(prev => ({ ...prev, phone: text }))}
                  keyboardType="phone-pad"
                />
                <TouchableOpacity style={styles.addBtn} onPress={addRecipient}>
                  <Text style={styles.addBtnText}>+</Text>
                </TouchableOpacity>
              </View>

              {settings.textRecipients.map((recipient) => (
                <View key={recipient.id} style={styles.recipientRow}>
                  <Text style={styles.recipientText}>{recipient.name} - {recipient.phone}</Text>
                  <TouchableOpacity onPress={() => removeRecipient(recipient.id)}>
                    <Text style={styles.removeText}>Remove</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>Save Settings</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modal: { backgroundColor: 'white', borderRadius: 12, width: '90%', maxHeight: '80%' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#eee' },
  title: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  closeBtn: { padding: 5 },
  closeText: { fontSize: 18, color: '#666' },
  content: { padding: 20 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 12, color: '#333' },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
  switchLabel: { fontSize: 14, color: '#333', flex: 1 },
  description: { fontSize: 12, color: '#666', marginBottom: 12 },
  inputRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, fontSize: 14 },
  addBtn: { backgroundColor: '#007AFF', borderRadius: 8, width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  addBtnText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  recipientRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  recipientText: { fontSize: 14, color: '#333', flex: 1 },
  removeText: { color: '#FF3B30', fontSize: 14 },
  footer: { padding: 20, borderTopWidth: 1, borderTopColor: '#eee' },
  saveBtn: { backgroundColor: '#007AFF', borderRadius: 8, padding: 16, alignItems: 'center' },
  saveBtnText: { color: 'white', fontSize: 16, fontWeight: 'bold' }
});