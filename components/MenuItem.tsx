import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import IngredientsModal from './IngredientsModal';
import CustomizeModal from './CustomizeModal';
import ImagePopup from './ImagePopup';
import { MenuItem as MenuItemType } from '../data/menuData';

interface MenuItemProps {
  item: MenuItemType;
  onAddToOrder: (item: MenuItemType, quantity: number, customizations: any) => void;
  showPhotoIcon?: boolean;
}

export default function MenuItem({ item, onAddToOrder, showPhotoIcon = true }: MenuItemProps) {
  const [showIngredients, setShowIngredients] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [showImage, setShowImage] = useState(false);

  const displayPrice = item.sizes ? item.sizes[0].price : item.price;
  const imageUrl = item.image || 'https://d64gsuwffb70l.cloudfront.net/685829a08a754eaa7507fd82_1758779716643_a6096756.webp';

  return (
    <>
      <View style={styles.container}>
        <View style={styles.content}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <Text style={styles.name}>{item.name}</Text>
              {showPhotoIcon && (
                <TouchableOpacity 
                  style={styles.imageIcon}
                  onPress={() => setShowImage(true)}
                >
                  <Text style={styles.imageIconText}>📷</Text>
                </TouchableOpacity>
              )}
            </View>
            <Text style={styles.price}>${displayPrice.toFixed(2)}</Text>
          </View>
          <Text style={styles.description}>{item.description}</Text>
          {item.sizes && (
            <Text style={styles.sizeInfo}>Small: ${item.sizes[0].price} | Regular: ${item.sizes[1].price}</Text>
          )}
          <View style={styles.buttonRow}>
            <TouchableOpacity 
              style={styles.infoButton}
              onPress={() => setShowIngredients(true)}
            >
              <Text style={styles.infoText}>Ingredients</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.customizeButton}
              onPress={() => setShowCustomize(true)}
            >
              <Text style={styles.customizeText}>Add to Order</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
      
      <IngredientsModal
        visible={showIngredients}
        onClose={() => setShowIngredients(false)}
        itemName={item.name}
        ingredients={item.ingredients || []}
      />
      
      <CustomizeModal
        visible={showCustomize}
        onClose={() => setShowCustomize(false)}
        item={item}
        onAddToOrder={onAddToOrder}
      />
      
      <ImagePopup
        visible={showImage}
        onClose={() => setShowImage(false)}
        imageUrl={imageUrl}
        itemName={item.name}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginVertical: 6,
    marginHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  imageIcon: {
    marginLeft: 8,
    padding: 4,
    backgroundColor: '#f0f0f0',
    borderRadius: 6,
  },
  imageIconText: {
    fontSize: 16,
  },
  description: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    lineHeight: 20,
  },
  price: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#8B4513',
  },
  sizeInfo: {
    fontSize: 12,
    color: '#888',
    marginBottom: 12,
    fontStyle: 'italic',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoButton: {
    backgroundColor: '#f0f0f0',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    flex: 0.4,
  },
  infoText: {
    color: '#666',
    fontSize: 14,
    textAlign: 'center',
  },
  customizeButton: {
    backgroundColor: '#8B4513',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    flex: 0.55,
  },
  customizeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});