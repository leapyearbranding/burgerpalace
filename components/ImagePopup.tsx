import React from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet, Image, Dimensions } from 'react-native';

interface ImagePopupProps {
  visible: boolean;
  onClose: () => void;
  imageUrl: string;
  itemName: string;
}

const { width: screenWidth } = Dimensions.get('window');

export default function ImagePopup({ visible, onClose, imageUrl, itemName }: ImagePopupProps) {
  const isPlaceholder = imageUrl.includes('685829a08a754eaa7507fd82');
  
  return (
    <Modal visible={visible} animationType="fade" transparent>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <View style={styles.modal}>
          <View style={styles.header}>
            <Text style={styles.title}>{itemName}</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.imageContainer}>
            <Image 
              source={{ uri: imageUrl }} 
              style={styles.image}
              resizeMode="contain"
              defaultSource={{ uri: 'https://d64gsuwffb70l.cloudfront.net/685829a08a754eaa7507fd82_1758779716643_a6096756.webp' }}
            />
            {isPlaceholder && (
              <Text style={styles.placeholderText}>No custom image available</Text>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.8)', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  modal: { 
    backgroundColor: 'white', 
    borderRadius: 12, 
    width: Math.min(screenWidth * 0.9, 500), 
    maxHeight: '80%' 
  },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    padding: 16, 
    borderBottomWidth: 1, 
    borderBottomColor: '#eee' 
  },
  title: { 
    fontSize: 18, 
    fontWeight: 'bold', 
    color: '#333',
    flex: 1,
    marginRight: 10
  },
  closeBtn: { 
    padding: 5 
  },
  closeText: { 
    fontSize: 20, 
    color: '#666',
    fontWeight: 'bold'
  },
  imageContainer: { 
    padding: 20, 
    alignItems: 'center' 
  },
  image: { 
    width: '100%', 
    height: 300,
    backgroundColor: '#f5f5f5',
    borderRadius: 8
  },
  placeholderText: {
    marginTop: 10,
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic'
  }
});