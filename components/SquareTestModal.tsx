import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal, Alert, StyleSheet } from 'react-native';

interface SquareTestModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function SquareTestModal({ visible, onClose }: SquareTestModalProps) {
  const [loading, setLoading] = useState(false);
  const [applicationId, setApplicationId] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [locationId, setLocationId] = useState('');
  const [environment, setEnvironment] = useState('sandbox');
  const [testResult, setTestResult] = useState('');

  const testSquarePayment = async () => {
    if (!applicationId || !accessToken || !locationId) {
      Alert.alert('Error', 'Please fill in all Square configuration fields');
      return;
    }

    setLoading(true);
    setTestResult('');

    try {
      const response = await fetch(
        'https://kxfvmleuqeoxnymnlrna.supabase.co/functions/v1/ed08b482-58dd-4517-aa38-323826ddea13',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            cardNumber: '4111111111111111',
            expiryDate: '12/25',
            cvv: '123',
            tableNumber: 1,
            total: 10.00,
            orderItems: [{ name: 'Test Item', price: 10.00 }],
            squareConfig: {
              applicationId,
              accessToken,
              locationId,
              environment,
              terminalMode: false
            }
          })
        }
      );

      const result = await response.json();
      
      if (result.success) {
        setTestResult(`✅ SUCCESS: ${result.message}\nPayment ID: ${result.paymentId}`);
      } else {
        setTestResult(`❌ ERROR: ${result.error}`);
      }
    } catch (error) {
      setTestResult(`❌ NETWORK ERROR: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide">
      <View style={styles.container}>
        <Text style={styles.title}>Test Square Payment Function</Text>
        
        <TextInput
          style={styles.input}
          placeholder="Application ID"
          value={applicationId}
          onChangeText={setApplicationId}
        />
        
        <TextInput
          style={styles.input}
          placeholder="Access Token"
          value={accessToken}
          onChangeText={setAccessToken}
          secureTextEntry
        />
        
        <TextInput
          style={styles.input}
          placeholder="Location ID"
          value={locationId}
          onChangeText={setLocationId}
        />
        
        <TouchableOpacity
          style={[styles.button, { backgroundColor: environment === 'sandbox' ? '#4CAF50' : '#FF9800' }]}
          onPress={() => setEnvironment(environment === 'sandbox' ? 'production' : 'sandbox')}
        >
          <Text style={styles.buttonText}>Environment: {environment}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={testSquarePayment}
          disabled={loading}
        >
          <Text style={styles.buttonText}>{loading ? 'Testing...' : 'Test Payment'}</Text>
        </TouchableOpacity>
        
        {testResult ? (
          <View style={styles.resultContainer}>
            <Text style={styles.resultText}>{testResult}</Text>
          </View>
        ) : null}
        
        <TouchableOpacity style={[styles.button, styles.closeButton]} onPress={onClose}>
          <Text style={styles.buttonText}>Close</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 15,
    marginBottom: 15,
    borderRadius: 8,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  closeButton: {
    backgroundColor: '#666',
  },
  resultContainer: {
    backgroundColor: '#f5f5f5',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
  },
  resultText: {
    fontSize: 14,
    fontFamily: 'monospace',
  },
});