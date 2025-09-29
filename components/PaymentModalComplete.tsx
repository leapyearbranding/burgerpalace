import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { handlePaymentSubmit } from './PaymentModalHandler';

interface SquareConfig {
  applicationId: string;
  accessToken: string;
  environment: 'sandbox' | 'production';
  locationId?: string;
  terminalMode: boolean;
}

interface PaymentModalProps {
  visible: boolean;
  total: number;
  orderItems: any[];
  squareConfig?: SquareConfig | null;
  onClose: () => void;
  onPaymentComplete: (paymentData: any) => void;
}

export default function PaymentModal({ visible, total, orderItems, squareConfig, onClose, onPaymentComplete }: PaymentModalProps) {
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [paymentError, setPaymentError] = useState('');

  const formatCardNumber = (text: string) => {
    const cleaned = text.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = cleaned.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    return parts.length ? parts.join(' ') : cleaned;
  };

  const formatExpiryDate = (text: string) => {
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.length >= 2) {
      return cleaned.substring(0, 2) + '/' + cleaned.substring(2, 4);
    }
    return cleaned;
  };

  const isAmexCard = (cardNum: string) => {
    const cleaned = cardNum.replace(/\s/g, '');
    return cleaned.startsWith('34') || cleaned.startsWith('37');
  };

  const getMaxCvvLength = () => {
    return isAmexCard(cardNumber) ? 4 : 3;
  };

  const validateFields = () => {
    const newErrors: {[key: string]: string} = {};
    
    if (!cardNumber.trim()) {
      newErrors.cardNumber = 'Card number is required';
    } else if (cardNumber.replace(/\s/g, '').length < 13) {
      newErrors.cardNumber = 'Please enter a valid card number';
    }
    
    if (!expiryDate.trim()) {
      newErrors.expiryDate = 'Expiry date is required';
    } else if (!/^\d{2}\/\d{2}$/.test(expiryDate)) {
      newErrors.expiryDate = 'Please enter date as MM/YY';
    }
    
    const expectedCvvLength = isAmexCard(cardNumber) ? 4 : 3;
    if (!cvv.trim()) {
      newErrors.cvv = 'CVV is required';
    } else if (cvv.length !== expectedCvvLength) {
      const cardType = isAmexCard(cardNumber) ? 'American Express' : 'Visa/Mastercard';
      newErrors.cvv = `${cardType} requires ${expectedCvvLength} digits`;
    }
    
    if (!tableNumber.trim()) {
      newErrors.tableNumber = 'Table number is required';
    } else if (isNaN(parseInt(tableNumber)) || parseInt(tableNumber) <= 0) {
      newErrors.tableNumber = 'Please enter a valid table number';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    setPaymentError('');
    
    if (!validateFields()) {
      return;
    }

    if (!squareConfig) {
      setPaymentError('Square payment is not configured. Please contact support.');
      return;
    }

    await handlePaymentSubmit({
      cardNumber,
      expiryDate,
      cvv,
      tableNumber,
      total,
      orderItems,
      squareConfig,
      setIsProcessing,
      setPaymentError,
      onPaymentComplete,
      setCardNumber,
      setExpiryDate,
      setCvv,
      setTableNumber,
      setErrors
    });
  };

  const getPaymentMethodText = () => {
    if (!squareConfig) return 'Square (Not Configured)';
    if (squareConfig.terminalMode) return `Square Terminal (${squareConfig.environment})`;
    return `Square Online (${squareConfig.environment})`;
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.title}>Payment Details</Text>
          <Text style={styles.total}>Total: ${total.toFixed(2)}</Text>
          
          <View style={styles.paymentMethodContainer}>
            <Text style={styles.paymentMethodLabel}>Payment Method:</Text>
            <Text style={[styles.paymentMethodText, squareConfig ? styles.configured : styles.notConfigured]}>
              {getPaymentMethodText()}
            </Text>
          </View>
          
          {squareConfig?.terminalMode && (
            <View style={styles.terminalNotice}>
              <Text style={styles.terminalNoticeText}>
                💳 This payment will be processed through your Square Terminal
              </Text>
            </View>
          )}
          
          {paymentError ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>❌ {paymentError}</Text>
            </View>
          ) : null}
          
          <TextInput
            style={[styles.input, errors.cardNumber && styles.inputError]}
            placeholder="Card Number"
            value={cardNumber}
            onChangeText={(text) => {
              setCardNumber(formatCardNumber(text));
              if (errors.cardNumber) {
                setErrors(prev => ({...prev, cardNumber: ''}));
              }
            }}
            keyboardType="numeric"
            maxLength={19}
            editable={!isProcessing}
          />
          {errors.cardNumber ? <Text style={styles.fieldError}>{errors.cardNumber}</Text> : null}
          
          <View style={styles.row}>
            <View style={styles.halfInputContainer}>
              <TextInput
                style={[styles.input, styles.halfInput, errors.expiryDate && styles.inputError]}
                placeholder="MM/YY"
                value={expiryDate}
                onChangeText={(text) => {
                  setExpiryDate(formatExpiryDate(text));
                  if (errors.expiryDate) {
                    setErrors(prev => ({...prev, expiryDate: ''}));
                  }
                }}
                keyboardType="numeric"
                maxLength={5}
                editable={!isProcessing}
              />
              {errors.expiryDate ? <Text style={styles.fieldError}>{errors.expiryDate}</Text> : null}
            </View>
            <View style={styles.halfInputContainer}>
              <TextInput
                style={[styles.input, styles.halfInput, errors.cvv && styles.inputError]}
                placeholder={isAmexCard(cardNumber) ? "CVV (4 digits)" : "CVV (3 digits)"}
                value={cvv}
                onChangeText={(text) => {
                  setCvv(text);
                  if (errors.cvv) {
                    setErrors(prev => ({...prev, cvv: ''}));
                  }
                }}
                keyboardType="numeric"
                maxLength={getMaxCvvLength()}
                secureTextEntry
                editable={!isProcessing}
              />
              {errors.cvv ? <Text style={styles.fieldError}>{errors.cvv}</Text> : null}
            </View>
          </View>
          
          <TextInput
            style={[styles.input, errors.tableNumber && styles.inputError]}
            placeholder="Table Number"
            value={tableNumber}
            onChangeText={(text) => {
              setTableNumber(text);
              if (errors.tableNumber) {
                setErrors(prev => ({...prev, tableNumber: ''}));
              }
            }}
            keyboardType="numeric"
            editable={!isProcessing}
          />
          {errors.tableNumber ? <Text style={styles.fieldError}>{errors.tableNumber}</Text> : null}
          
          <View style={styles.buttons}>
            <TouchableOpacity 
              style={[styles.cancelButton, isProcessing && styles.disabledButton]} 
              onPress={onClose}
              disabled={isProcessing}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.payButton, (isProcessing || !squareConfig) && styles.disabledButton]} 
              onPress={handleSubmit}
              disabled={isProcessing || !squareConfig}
            >
              <Text style={styles.payText}>
                {isProcessing ? 'Processing...' : 'Pay with Square'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modal: { backgroundColor: 'white', margin: 20, padding: 20, borderRadius: 12, width: '90%', maxHeight: '90%' },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 10, textAlign: 'center' },
  total: { fontSize: 18, fontWeight: 'bold', color: '#e74c3c', textAlign: 'center', marginBottom: 15 },
  paymentMethodContainer: { backgroundColor: '#f8f9fa', padding: 10, borderRadius: 8, marginBottom: 15 },
  paymentMethodLabel: { fontSize: 12, color: '#666', marginBottom: 4 },
  paymentMethodText: { fontSize: 14, fontWeight: 'bold' },
  configured: { color: '#28a745' },
  notConfigured: { color: '#dc3545' },
  terminalNotice: { backgroundColor: '#e3f2fd', padding: 10, borderRadius: 8, marginBottom: 15 },
  terminalNoticeText: { fontSize: 12, color: '#1976d2', textAlign: 'center' },
  errorContainer: { backgroundColor: '#ffebee', padding: 12, borderRadius: 8, marginBottom: 15, borderLeftWidth: 4, borderLeftColor: '#f44336' },
  errorText: { color: '#d32f2f', fontSize: 14, fontWeight: '500' },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, marginBottom: 4, fontSize: 16 },
  inputError: { borderColor: '#f44336', borderWidth: 2 },
  fieldError: { color: '#f44336', fontSize: 12, marginBottom: 8, marginLeft: 4 },
  row: { flexDirection: 'row', gap: 10, marginBottom: 4 },
  halfInputContainer: { flex: 1 },
  halfInput: { marginBottom: 4 },
  buttons: { flexDirection: 'row', gap: 10, marginTop: 10 },
  cancelButton: { flex: 1, backgroundColor: '#6c757d', padding: 12, borderRadius: 8, alignItems: 'center' },
  cancelText: { color: 'white', fontWeight: 'bold' },
  payButton: { flex: 1, backgroundColor: '#28a745', padding: 12, borderRadius: 8, alignItems: 'center' },
  payText: { color: 'white', fontWeight: 'bold' },
  disabledButton: { opacity: 0.6 }
});