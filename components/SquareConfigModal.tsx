import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal, StyleSheet, Alert } from 'react-native';

interface SquareConfigModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (config: SquareConfig) => void;
}

interface SquareConfig {
  applicationId: string;
  accessToken: string;
  environment: 'sandbox' | 'production';
  locationId?: string;
  terminalMode: boolean;
}

export default function SquareConfigModal({ visible, onClose, onSave }: SquareConfigModalProps) {
  const [config, setConfig] = useState<SquareConfig>({
    applicationId: '',
    accessToken: '',
    environment: 'sandbox',
    locationId: '',
    terminalMode: false
  });
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!config.applicationId || !config.accessToken) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    setIsSaving(true);
    try {
      // Call the parent's onSave function
      onSave(config);
      
      Alert.alert('Success', 'Square configuration saved successfully!', [
        { text: 'OK', onPress: onClose }
      ]);
    } catch (error) {
      console.error('Save error:', error);
      Alert.alert('Error', 'Failed to save configuration');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.title}>Square Configuration</Text>
          
          <Text style={styles.label}>Application ID *</Text>
          <TextInput
            style={styles.input}
            value={config.applicationId}
            onChangeText={(text) => setConfig({...config, applicationId: text})}
            placeholder="Enter Square Application ID"
          />
          
          <Text style={styles.label}>Access Token *</Text>
          <TextInput
            style={styles.input}
            value={config.accessToken}
            onChangeText={(text) => setConfig({...config, accessToken: text})}
            placeholder="Enter Square Access Token"
            secureTextEntry
          />
          
          <Text style={styles.label}>Environment</Text>
          <View style={styles.radioGroup}>
            <TouchableOpacity 
              style={[styles.radio, config.environment === 'sandbox' && styles.radioSelected]}
              onPress={() => setConfig({...config, environment: 'sandbox'})}
            >
              <Text style={config.environment === 'sandbox' ? styles.radioTextSelected : styles.radioText}>Sandbox</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.radio, config.environment === 'production' && styles.radioSelected]}
              onPress={() => setConfig({...config, environment: 'production'})}
            >
              <Text style={config.environment === 'production' ? styles.radioTextSelected : styles.radioText}>Production</Text>
            </TouchableOpacity>
          </View>
          
          <Text style={styles.label}>Location ID (for terminals)</Text>
          <TextInput
            style={styles.input}
            value={config.locationId}
            onChangeText={(text) => setConfig({...config, locationId: text})}
            placeholder="Optional: Square Location ID"
          />
          
          <TouchableOpacity 
            style={[styles.checkbox, config.terminalMode && styles.checkboxSelected]}
            onPress={() => setConfig({...config, terminalMode: !config.terminalMode})}
          >
            <Text style={config.terminalMode ? styles.checkboxTextSelected : styles.checkboxText}>Enable Terminal Mode</Text>
          </TouchableOpacity>
          
          <View style={styles.buttons}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose} disabled={isSaving}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.saveButton, isSaving && styles.saveButtonDisabled]} 
              onPress={handleSave}
              disabled={isSaving}
            >
              <Text style={styles.saveText}>{isSaving ? 'Saving...' : 'Save Configuration'}</Text>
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
    alignItems: 'center'
  },
  modal: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    width: '90%',
    maxWidth: 400
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center'
  },
  label: {
    fontSize: 16,
    marginBottom: 5,
    fontWeight: '500'
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 10,
    borderRadius: 5,
    marginBottom: 15
  },
  radioGroup: {
    flexDirection: 'row',
    marginBottom: 15
  },
  radio: {
    flex: 1,
    padding: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    marginRight: 10,
    borderRadius: 5,
    alignItems: 'center'
  },
  radioSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF'
  },
  radioText: {
    color: '#333'
  },
  radioTextSelected: {
    color: 'white',
    fontWeight: 'bold'
  },
  checkbox: {
    padding: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    marginBottom: 20,
    alignItems: 'center'
  },
  checkboxSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF'
  },
  checkboxText: {
    color: '#333'
  },
  checkboxTextSelected: {
    color: 'white',
    fontWeight: 'bold'
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  cancelButton: {
    flex: 1,
    padding: 15,
    marginRight: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center'
  },
  saveButton: {
    flex: 1,
    padding: 15,
    backgroundColor: '#007AFF',
    borderRadius: 5,
    alignItems: 'center'
  },
  saveButtonDisabled: {
    backgroundColor: '#ccc'
  },
  cancelText: {
    color: '#666'
  },
  saveText: {
    color: 'white',
    fontWeight: 'bold'
  }
});