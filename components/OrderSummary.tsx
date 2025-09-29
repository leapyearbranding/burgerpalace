import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import OrderConfirmationModal from './OrderConfirmationModal';
import OrderSuccessModal from './OrderSuccessModal';
import { calculateOrderItemPrice, calculateOrderTotal } from '../utils/orderCalculations';

interface OrderItem {
  item: any;
  quantity: number;
  customizations: any;
  id: string;
}

interface OrderSummaryProps {
  items: OrderItem[];
  onSubmit: () => void;
  onClear: () => void;
  onRemoveItem: (id: string) => void;
  onUpdateQuantity: (id: string, quantity: number) => void;
  squareConfig?: any;
  adminSettings?: any;
}

export default function OrderSummary({ 
  items, 
  onSubmit, 
  onClear, 
  onRemoveItem, 
  onUpdateQuantity,
  squareConfig,
  adminSettings
}: OrderSummaryProps) {
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const totalPrice = calculateOrderTotal(items);

  const handleOrderPress = () => {
    if (items.length === 0) {
      Alert.alert('Empty Cart', 'Please add items to your order first');
      return;
    }
    setShowConfirmation(true);
  };

  const handleOrderComplete = () => {
    setShowConfirmation(false);
    setShowSuccess(true);
  };

  const handleSuccessClose = () => {
    setShowSuccess(false);
    onClear(); // Clear the cart
    onSubmit(); // Return to home screen
  };
  return (
    <>
      <View style={styles.container}>
        <Text style={styles.title}>Your Order ({items.length} items)</Text>
        <ScrollView style={styles.itemsList} showsVerticalScrollIndicator={false}>
          {items.map((orderItem) => {
            const itemTotal = calculateOrderItemPrice(orderItem);
            
            return (
              <View key={orderItem.id} style={styles.orderItem}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemName}>{orderItem.item.name}</Text>
                  <Text style={styles.itemPrice}>${itemTotal.toFixed(2)}</Text>
                </View>
                
                <View style={styles.quantityRow}>
                  <TouchableOpacity 
                    style={styles.quantityBtn} 
                    onPress={() => onUpdateQuantity(orderItem.id, orderItem.quantity - 1)}
                  >
                    <Text style={styles.quantityBtnText}>-</Text>
                  </TouchableOpacity>
                  <Text style={styles.quantityText}>Qty: {orderItem.quantity}</Text>
                  <TouchableOpacity 
                    style={styles.quantityBtn} 
                    onPress={() => onUpdateQuantity(orderItem.id, orderItem.quantity + 1)}
                  >
                    <Text style={styles.quantityBtnText}>+</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.removeBtn} 
                    onPress={() => onRemoveItem(orderItem.id)}
                  >
                    <Text style={styles.removeBtnText}>Remove</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </ScrollView>
        
        <View style={styles.totalRow}>
          <Text style={styles.totalText}>Total: ${totalPrice.toFixed(2)}</Text>
        </View>
        
        <View style={styles.buttons}>
          <TouchableOpacity style={styles.clearButton} onPress={onClear}>
            <Text style={styles.clearText}>Clear All</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.orderButton} 
            onPress={handleOrderPress}
          >
            <Text style={styles.orderText}>Order</Text>
          </TouchableOpacity>
        </View>
      </View>
      
      <OrderConfirmationModal
        visible={showConfirmation}
        onClose={() => setShowConfirmation(false)}
        orderItems={items}
        onOrderComplete={handleOrderComplete}
        adminSettings={adminSettings}
      />
      
      <OrderSuccessModal
        visible={showSuccess}
        onClose={handleSuccessClose}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: { 
    backgroundColor: '#f8f9fa', 
    margin: 16, 
    padding: 16, 
    borderRadius: 12, 
    borderWidth: 1, 
    borderColor: '#e9ecef', 
    maxHeight: 350 
  },
  title: { 
    fontSize: 18, 
    fontWeight: 'bold', 
    marginBottom: 12, 
    color: '#333' 
  },
  itemsList: { 
    maxHeight: 120 
  },
  orderItem: { 
    backgroundColor: '#fff', 
    padding: 12, 
    marginBottom: 8, 
    borderRadius: 8 
  },
  itemHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginBottom: 8 
  },
  itemName: { 
    flex: 1, 
    fontSize: 14, 
    fontWeight: 'bold', 
    color: '#333' 
  },
  itemPrice: { 
    fontSize: 14, 
    fontWeight: 'bold', 
    color: '#e74c3c' 
  },
  quantityRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: 4 
  },
  quantityBtn: { 
    backgroundColor: '#ff6b35', 
    width: 30, 
    height: 30, 
    borderRadius: 15, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginHorizontal: 5 
  },
  quantityBtnText: { 
    color: 'white', 
    fontSize: 16, 
    fontWeight: 'bold' 
  },
  quantityText: { 
    fontSize: 12, 
    marginHorizontal: 10, 
    minWidth: 50 
  },
  removeBtn: { 
    backgroundColor: '#dc3545', 
    paddingHorizontal: 12, 
    paddingVertical: 6, 
    borderRadius: 4, 
    marginLeft: 10 
  },
  removeBtnText: { 
    color: 'white', 
    fontSize: 12, 
    fontWeight: 'bold' 
  },
  totalRow: { 
    borderTopWidth: 1, 
    borderTopColor: '#dee2e6', 
    paddingTop: 8, 
    marginTop: 8 
  },
  totalText: { 
    fontSize: 16, 
    fontWeight: 'bold', 
    textAlign: 'right', 
    color: '#333' 
  },
  buttons: { 
    flexDirection: 'row', 
    marginTop: 16, 
    gap: 12 
  },
  clearButton: { 
    flex: 1, 
    backgroundColor: '#6c757d', 
    padding: 12, 
    borderRadius: 8, 
    alignItems: 'center' 
  },
  clearText: { 
    color: '#fff', 
    fontWeight: 'bold' 
  },
  orderButton: { 
    flex: 2, 
    backgroundColor: '#28a745', 
    padding: 12, 
    borderRadius: 8, 
    alignItems: 'center' 
  },
  orderText: { 
    color: '#fff', 
    fontWeight: 'bold', 
    fontSize: 16 
  }
});