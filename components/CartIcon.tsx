import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';

interface CartIconProps {
  itemCount: number;
  onPress: () => void;
  isCartOpen: boolean;
}

export default function CartIcon({ itemCount, onPress, isCartOpen }: CartIconProps) {
  return (
    <TouchableOpacity style={styles.cartIcon} onPress={onPress}>
      <View style={[styles.iconContainer, isCartOpen && styles.openCart]}>
        <Text style={styles.cartText}>🛒</Text>
        {isCartOpen && (
          <View style={styles.closeOverlay}>
            <Text style={styles.closeText}>✕</Text>
          </View>
        )}
        {itemCount > 0 && !isCartOpen && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{itemCount}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  cartIcon: {
    position: 'absolute',
    top: 60,
    right: 20,
    zIndex: 1000,
  },
  iconContainer: {
    position: 'relative',
    backgroundColor: '#d32f2f',
    borderRadius: 25,
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  openCart: {
    backgroundColor: '#d32f2f',
  },
  cartText: {
    fontSize: 20,
    color: '#fff',
  },
  closeOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#666',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#fff',
  },
  closeText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: 'bold',
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#ff4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
});