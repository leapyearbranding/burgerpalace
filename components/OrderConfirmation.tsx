import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import OrderTimer from './OrderTimer';

interface OrderConfirmationProps {
  visible: boolean;
  orderNumber: string;
  tableNumber: number;
  total: number;
  onClose: () => void;
}

export default function OrderConfirmation({ visible, orderNumber, tableNumber, total, onClose }: OrderConfirmationProps) {
  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.title}>Order Confirmed!</Text>
          <Text style={styles.orderNumber}>Order #{orderNumber}</Text>
          <Text style={styles.tableNumber}>Table {tableNumber}</Text>
          <Text style={styles.total}>Total: ${total.toFixed(2)}</Text>
          
          <View style={styles.timerContainer}>
            <Text style={styles.timerLabel}>Estimated Time:</Text>
            <OrderTimer initialMinutes={14} />
          </View>
          
          <Text style={styles.message}>
            Your order has been sent to the kitchen!
            Please wait at your table.
          </Text>
          
          <TouchableOpacity style={styles.doneButton} onPress={onClose}>
            <Text style={styles.doneText}>Done</Text>
          </TouchableOpacity>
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
    margin: 20,
    padding: 20,
    borderRadius: 12,
    width: '90%',
    alignItems: 'center'
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#28a745',
    marginBottom: 10
  },
  orderNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5
  },
  tableNumber: {
    fontSize: 16,
    color: '#666',
    marginBottom: 5
  },
  total: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#e74c3c',
    marginBottom: 20
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 20
  },
  timerLabel: {
    fontSize: 16,
    color: '#333',
    marginBottom: 10
  },
  message: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22
  },
  doneButton: {
    backgroundColor: '#28a745',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8
  },
  doneText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16
  }
});