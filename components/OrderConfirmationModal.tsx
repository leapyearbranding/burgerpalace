import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Modal, StyleSheet, Alert } from 'react-native';
import { supabase } from '../app/lib/supabase';
import { calculateOrderItemPrice, calculateOrderTotal } from '../utils/orderCalculations';
import { sendOrderNotifications } from './NotificationService';

interface OrderItem {
  item: any;
  quantity: number;
  customizations: any;
  id: string;
}

interface OrderConfirmationModalProps {
  visible: boolean;
  onClose: () => void;
  orderItems: OrderItem[];
  onOrderComplete: () => void;
  adminSettings: any;
}

export default function OrderConfirmationModal({ 
  visible, 
  onClose, 
  orderItems, 
  onOrderComplete,
  adminSettings 
}: OrderConfirmationModalProps) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const totalAmount = calculateOrderTotal(orderItems);

  const handleConfirmOrder = async () => {
    if (!firstName || !lastName || !email || !phone) {
      Alert.alert('Missing Information', 'Please fill in all fields');
      return;
    }

    setIsProcessing(true);
    try {
      // Save order to database
      const orderData = {
        customer_first_name: firstName,
        customer_last_name: lastName,
        customer_email: email,
        customer_phone: phone,
        order_items: orderItems,
        total_amount: totalAmount,
        status: 'pending'
      };

      const { data, error } = await supabase
        .from('orders')
        .insert([orderData])
        .select();

      if (error) {
        console.error('Database error:', error);
        throw error;
      }

      // Send notifications
      await sendNotifications(orderData, data[0].id);
      
      setIsProcessing(false);
      onOrderComplete();
      resetForm();
    } catch (error) {
      setIsProcessing(false);
      console.error('Order error:', error);
      Alert.alert('Order Error', 'Failed to process order. Please try again.');
    }
  };

  const sendNotifications = async (orderData: any, orderId: string) => {
    try {
      const customerInfo = {
        name: `${firstName} ${lastName}`,
        email: email,
        phone: phone
      };

      const result = await sendOrderNotifications(orderItems, customerInfo, adminSettings);
      
      if (!result.success) {
        console.error('Notification failed:', result.error);
      }
    } catch (error) {
      console.error('Notification error:', error);
    }
  };

  const resetForm = () => {
    setFirstName('');
    setLastName('');
    setEmail('');
    setPhone('');
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <ScrollView style={styles.content}>
            <Text style={styles.title}>Confirm Your Order</Text>
            
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Customer Information</Text>
              <TextInput
                style={styles.input}
                placeholder="First Name"
                value={firstName}
                onChangeText={setFirstName}
              />
              <TextInput
                style={styles.input}
                placeholder="Last Name"
                value={lastName}
                onChangeText={setLastName}
              />
              <TextInput
                style={styles.input}
                placeholder="Email Address"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
              />
              <TextInput
                style={styles.input}
                placeholder="Phone Number"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Order Summary</Text>
              {orderItems.map((orderItem) => (
                <View key={orderItem.id} style={styles.orderItem}>
                  <Text style={styles.itemName}>{orderItem.item.name}</Text>
                  <Text style={styles.itemDetails}>
                    Qty: {orderItem.quantity} × ${orderItem.item.price?.toFixed(2) || orderItem.item.sizes?.[0]?.price?.toFixed(2)}
                  </Text>
                </View>
              ))}
              <View style={styles.totalRow}>
                <Text style={styles.totalText}>Total: ${totalAmount.toFixed(2)}</Text>
              </View>
            </View>
          </ScrollView>

          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.confirmButton, isProcessing && styles.disabledButton]} 
              onPress={handleConfirmOrder}
              disabled={isProcessing}
            >
              <Text style={styles.confirmText}>
                {isProcessing ? 'Processing...' : 'Confirm Order'}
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
  container: {
    backgroundColor: 'white',
    borderRadius: 12,
    width: '90%',
    maxHeight: '80%',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    fontSize: 16,
  },
  orderItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  itemName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  itemDetails: {
    fontSize: 14,
    color: '#666',
  },
  totalRow: {
    paddingTop: 10,
    borderTopWidth: 2,
    borderTopColor: '#333',
  },
  totalText: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'right',
  },
  buttonRow: {
    flexDirection: 'row',
    padding: 20,
    paddingTop: 0,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    padding: 15,
    borderRadius: 8,
    marginRight: 10,
  },
  cancelText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
  },
  confirmButton: {
    flex: 1,
    backgroundColor: '#8B4513',
    padding: 15,
    borderRadius: 8,
  },
  confirmText: {
    textAlign: 'center',
    fontSize: 16,
    color: 'white',
    fontWeight: 'bold',
  },
  disabledButton: {
    opacity: 0.6,
  },
});