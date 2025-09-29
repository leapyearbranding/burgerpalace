import React, { useState } from 'react';
import { View, Text, Modal, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { MenuItem as MenuItemType } from '../data/menuData';
import CustomizationOptions from './CustomizationOptions';
import { customizationOptions } from '../data/customizationData';

interface CustomizeModalProps {
  visible: boolean;
  onClose: () => void;
  item: MenuItemType | null;
  onAddToOrder: (item: MenuItemType, quantity: number, customizations: any) => void;
}

export default function CustomizeModal({ visible, onClose, item, onAddToOrder }: CustomizeModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedOptions, setSelectedOptions] = useState<{[key: string]: string[]}>({});
  const [sauceLevels, setSauceLevels] = useState<{[key: string]: string}>({});

  const handleToggleOption = (category: string, optionId: string) => {
    setSelectedOptions(prev => {
      const categoryOptions = prev[category] || [];
      const isSelected = categoryOptions.includes(optionId);
      
      if (['patty', 'cheese', 'protein', 'dressing', 'bread', 'side'].includes(category)) {
        return { ...prev, [category]: isSelected ? [] : [optionId] };
      } else {
        return {
          ...prev,
          [category]: isSelected 
            ? categoryOptions.filter(id => id !== optionId)
            : [...categoryOptions, optionId]
        };
      }
    });
    
    // Set default sauce level to 'Normal' when sauce is selected
    if (category === 'sauce' && !selectedOptions.sauce?.includes(optionId)) {
      setSauceLevels(prev => ({ ...prev, [optionId]: 'Normal' }));
    }
  };

  const handleSauceLevelChange = (sauceId: string, level: string) => {
    setSauceLevels(prev => ({ ...prev, [sauceId]: level }));
  };

  const calculatePrice = () => {
    if (!item) return 0;
    let basePrice = item.sizes ? 
      (selectedSize ? item.sizes.find(s => s.name === selectedSize)?.price || item.price : item.sizes[0].price) 
      : item.price;
    
    let additionalCost = 0;
    Object.entries(selectedOptions).forEach(([category, optionIds]) => {
      optionIds.forEach(optionId => {
        const allOptions = Object.values(customizationOptions).flat();
        const option = allOptions.find(opt => opt.id === optionId);
        if (option?.price) {
          additionalCost += option.price;
        }
      });
    });
    
    return (basePrice + additionalCost) * quantity;
  };

  const handleAddToOrder = () => {
    if (!item) return;
    const customizations = {
      size: selectedSize,
      options: selectedOptions,
      sauceLevels: sauceLevels
    };
    onAddToOrder(item, quantity, customizations);
    onClose();
    resetForm();
  };

  const resetForm = () => {
    setQuantity(1);
    setSelectedSize('');
    setSelectedOptions({});
    setSauceLevels({});
  };

  if (!item) return null;

  const isBurger = item.category === 'Wagyu Burgers';
  const isSalad = item.category === 'Salads';
  const isSandwich = item.category === 'Sandwiches';
  const isCustomizable = item.customizable || isBurger || isSalad || isSandwich;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <ScrollView>
            <Text style={styles.title}>{item.name}</Text>
            <Text style={styles.description}>{item.description}</Text>
            
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Quantity</Text>
              <View style={styles.quantityRow}>
                <TouchableOpacity 
                  style={styles.quantityBtn} 
                  onPress={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  <Text style={styles.quantityBtnText}>-</Text>
                </TouchableOpacity>
                <Text style={styles.quantityText}>{quantity}</Text>
                <TouchableOpacity 
                  style={styles.quantityBtn} 
                  onPress={() => setQuantity(quantity + 1)}
                >
                  <Text style={styles.quantityBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            {item.sizes && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Size</Text>
                {item.sizes.map(size => (
                  <TouchableOpacity 
                    key={size.name}
                    style={[styles.option, selectedSize === size.name && styles.selectedOption]}
                    onPress={() => setSelectedSize(size.name)}
                  >
                    <Text style={[styles.optionText, selectedSize === size.name && styles.selectedText]}>
                      {size.name} - ${size.price.toFixed(2)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {isCustomizable && (
              <>
                {isBurger && (
                  <>
                    <CustomizationOptions
                      title="Patty"
                      options={customizationOptions.pattyOptions}
                      selectedOptions={selectedOptions.patty || []}
                      onToggleOption={(optionId) => handleToggleOption('patty', optionId)}
                      multiSelect={false}
                    />
                    <CustomizationOptions
                      title="Cheese"
                      options={customizationOptions.cheeseOptions}
                      selectedOptions={selectedOptions.cheese || []}
                      onToggleOption={(optionId) => handleToggleOption('cheese', optionId)}
                      multiSelect={false}
                    />
                    <CustomizationOptions
                      title="Toppings"
                      options={customizationOptions.toppings}
                      selectedOptions={selectedOptions.topping || []}
                      onToggleOption={(optionId) => handleToggleOption('topping', optionId)}
                    />
                    <CustomizationOptions
                      title="Sauces"
                      options={customizationOptions.sauces}
                      selectedOptions={selectedOptions.sauce || []}
                      onToggleOption={(optionId) => handleToggleOption('sauce', optionId)}
                      sauceLevels={sauceLevels}
                      onSauceLevelChange={handleSauceLevelChange}
                    />
                  </>
                )}
                {isSalad && (
                  <>
                    <CustomizationOptions
                      title="Add Protein"
                      options={customizationOptions.proteins}
                      selectedOptions={selectedOptions.protein || []}
                      onToggleOption={(optionId) => handleToggleOption('protein', optionId)}
                      multiSelect={false}
                    />
                    <CustomizationOptions
                      title="Dressing"
                      options={customizationOptions.dressings}
                      selectedOptions={selectedOptions.dressing || []}
                      onToggleOption={(optionId) => handleToggleOption('dressing', optionId)}
                      multiSelect={false}
                    />
                  </>
                )}
                {isSandwich && (
                  <>
                    <CustomizationOptions
                      title="Bread"
                      options={customizationOptions.breadOptions}
                      selectedOptions={selectedOptions.bread || []}
                      onToggleOption={(optionId) => handleToggleOption('bread', optionId)}
                      multiSelect={false}
                    />
                    <CustomizationOptions
                      title="Cheese"
                      options={customizationOptions.cheeseOptions}
                      selectedOptions={selectedOptions.cheese || []}
                      onToggleOption={(optionId) => handleToggleOption('cheese', optionId)}
                      multiSelect={false}
                    />
                    <CustomizationOptions
                      title="Add Toppings"
                      options={customizationOptions.toppings}
                      selectedOptions={selectedOptions.topping || []}
                      onToggleOption={(optionId) => handleToggleOption('topping', optionId)}
                    />
                    <CustomizationOptions
                      title="Sauces"
                      options={customizationOptions.sauces}
                      selectedOptions={selectedOptions.sauce || []}
                      onToggleOption={(optionId) => handleToggleOption('sauce', optionId)}
                      sauceLevels={sauceLevels}
                      onSauceLevelChange={handleSauceLevelChange}
                    />
                    <CustomizationOptions
                      title="Side"
                      options={customizationOptions.sides}
                      selectedOptions={selectedOptions.side || []}
                      onToggleOption={(optionId) => handleToggleOption('side', optionId)}
                      multiSelect={false}
                    />
                  </>
                )}
              </>
            )}

            <View style={styles.priceSection}>
              <Text style={styles.totalPrice}>Total: ${calculatePrice().toFixed(2)}</Text>
            </View>
          </ScrollView>

          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.addBtn} onPress={handleAddToOrder}>
              <Text style={styles.addText}>Add to Order</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modal: { backgroundColor: 'white', borderRadius: 15, maxHeight: '90%' },
  title: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', padding: 20, color: '#8B4513' },
  description: { fontSize: 14, color: '#666', textAlign: 'center', paddingHorizontal: 20, marginBottom: 10 },
  section: { padding: 15, borderBottomWidth: 1, borderBottomColor: '#eee' },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 10 },
  quantityRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  quantityBtn: { backgroundColor: '#8B4513', width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginHorizontal: 15 },
  quantityBtnText: { color: 'white', fontSize: 20, fontWeight: 'bold' },
  quantityText: { fontSize: 18, fontWeight: 'bold', minWidth: 30, textAlign: 'center' },
  option: { padding: 12, backgroundColor: '#f5f5f5', marginVertical: 2, borderRadius: 8 },
  selectedOption: { backgroundColor: '#8B4513' },
  optionText: { fontSize: 14 },
  selectedText: { color: 'white', fontWeight: 'bold' },
  priceSection: { padding: 20, alignItems: 'center' },
  totalPrice: { fontSize: 18, fontWeight: 'bold', color: '#8B4513' },
  buttonRow: { flexDirection: 'row', padding: 20 },
  cancelBtn: { flex: 1, padding: 15, backgroundColor: '#ccc', borderRadius: 8, marginRight: 10 },
  addBtn: { flex: 1, padding: 15, backgroundColor: '#8B4513', borderRadius: 8 },
  cancelText: { textAlign: 'center', fontSize: 16 },
  addText: { textAlign: 'center', fontSize: 16, color: 'white', fontWeight: 'bold' }
});