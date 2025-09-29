import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, SafeAreaView, TouchableOpacity, Image, Alert } from 'react-native';
import MenuItem from '../components/MenuItem';
import HelpButton from '../components/HelpButton';
import OrderSummary from '../components/OrderSummary';
import OrderTimer from '../components/OrderTimer';
import CartIcon from '../components/CartIcon';
import SquareConfigModal from '../components/SquareConfigModal';
import AdminModal from '../components/AdminModal';
import SquareTestModal from '../components/SquareTestModal';
import { menuData } from '../data/menuData';
import type { MenuItem as MenuItemType } from '../data/menuData';
import { loadMenuData } from '../utils/menuStorage';
import { loadAdminSettings, AdminSettings } from '../utils/adminSettings';
interface OrderItem {
  item: MenuItemType;
  quantity: number;
  customizations: any;
  id: string;
}

interface SquareConfig {
  applicationId: string;
  accessToken: string;
  environment: 'sandbox' | 'production';
  locationId?: string;
  terminalMode: boolean;
}
export default function Index() {
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [isOrderSubmitted, setIsOrderSubmitted] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isCartVisible, setIsCartVisible] = useState(false);
  const [showSquareConfig, setShowSquareConfig] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [showSquareTest, setShowSquareTest] = useState(false);
  const [squareConfig, setSquareConfig] = useState<SquareConfig | null>(null);
  const [adminTapCount, setAdminTapCount] = useState(0);
  const [zoomVisible, setZoomVisible] = useState(false);
  const [helpButtonRefresh, setHelpButtonRefresh] = useState(0);
  const [currentMenuData, setCurrentMenuData] = useState<MenuItemType[]>(menuData);
  const [adminSettings, setAdminSettings] = useState<AdminSettings>({
    showPhotoIcons: true,
    textRecipients: [],
    customerNotifications: true
  });
  // Load menu data and admin settings on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const [loadedMenu, loadedSettings] = await Promise.all([
          loadMenuData(),
          loadAdminSettings()
        ]);
        setCurrentMenuData(loadedMenu);
        setAdminSettings(loadedSettings);
      } catch (error) {
        console.error('Error loading data:', error);
        setCurrentMenuData(menuData);
      }
    };
    loadData();
  }, []);

  const categories = ['All', 'Starters', 'Kids', 'Salads', 'Sandwiches', 'Wagyu Burgers', 'Tacos', 'Extras'];
  
  const filteredItems = selectedCategory === 'All' 
    ? currentMenuData 
    : currentMenuData.filter(item => item.category === selectedCategory);

  const totalItems = orderItems.reduce((sum, orderItem) => sum + orderItem.quantity, 0);

  const handleLogoPress = () => {
    const newCount = adminTapCount + 1;
    setAdminTapCount(newCount);
    
    if (newCount >= 5) {
      setShowAdminModal(true);
      setAdminTapCount(0);
    }
    
    setTimeout(() => {
      if (newCount < 5) setAdminTapCount(0);
    }, 2000);
  };

  const handleAddToOrder = (item: MenuItemType, quantity: number, customizations: any) => {
    const orderItem: OrderItem = {
      item,
      quantity,
      customizations,
      id: Date.now().toString() + Math.random().toString()
    };
    setOrderItems(prev => [...prev, orderItem]);
    setIsCartVisible(true);
  };

  const handleSubmitOrder = () => {
    setIsOrderSubmitted(true);
    setIsCartVisible(false);
    console.log('Order submitted to kitchen printer');
  };

  const handleClearOrder = () => {
    setOrderItems([]);
  };

  const handleTimerComplete = () => {
    setIsOrderSubmitted(false);
    setOrderItems([]);
  };

  const handleRemoveItem = (id: string) => {
    setOrderItems(prev => prev.filter(orderItem => orderItem.id !== id));
  };

  const handleUpdateQuantity = (id: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      handleRemoveItem(id);
      return;
    }
    setOrderItems(prev => 
      prev.map(orderItem => 
        orderItem.id === id ? { ...orderItem, quantity: newQuantity } : orderItem
      )
    );
  };

  const toggleCart = () => {
    setIsCartVisible(!isCartVisible);
  };

  const handleSquareConfigSave = (config: SquareConfig) => {
    setSquareConfig(config);
    console.log('Square config saved:', config);
    
    Alert.alert(
      'Configuration Saved',
      `Square ${config.environment} environment configured successfully.\n\nApplication ID: ${config.applicationId.substring(0, 8)}...\nTerminal Mode: ${config.terminalMode ? 'Enabled' : 'Disabled'}`,
      [{ text: 'OK' }]
    );
  };

  const handleAdminSquareConfig = () => {
    setShowAdminModal(false);
    setShowSquareConfig(true);
  };

  const handleAdminSquareTest = () => {
    setShowAdminModal(false);
    setShowSquareTest(true);
  };

  const handleZoomToggle = (isVisible: boolean) => {
    setZoomVisible(isVisible);
  };

  const handleMenuUpdate = (updatedMenu: MenuItemType[]) => {
    setCurrentMenuData(updatedMenu);
  };

  return (
    <SafeAreaView style={styles.container}>
      <HelpButton onZoomToggle={handleZoomToggle} refreshTrigger={helpButtonRefresh} />
      
      <CartIcon 
        itemCount={totalItems}
        onPress={toggleCart}
        isCartOpen={isCartVisible}
      />
      
      <View style={[styles.header, zoomVisible && styles.headerWithZoom]}>
        <TouchableOpacity onPress={handleLogoPress}>
          <Image 
            source={{ uri: 'https://d64gsuwffb70l.cloudfront.net/685822efe5b412d124795e15_1750622509100_7263cdcb.jpg' }}
            style={styles.logo}
            resizeMode="contain"
          />
        </TouchableOpacity>
      </View>

      <OrderTimer 
        isActive={isOrderSubmitted} 
        onComplete={handleTimerComplete}
      />

      <View style={[styles.content, zoomVisible && styles.contentWithZoom]}>
        <View style={styles.categoryContainer}>
          {categories.slice(0, 4).map(category => (
            <TouchableOpacity
              key={category}
              style={[styles.categoryBtn, selectedCategory === category && styles.activeCategoryBtn]}
              onPress={() => setSelectedCategory(category)}
            >
              <Text style={[styles.categoryText, selectedCategory === category && styles.activeCategoryText]}>
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.categoryContainer}>
          {categories.slice(4).map(category => (
            <TouchableOpacity
              key={category}
              style={[styles.categoryBtn, selectedCategory === category && styles.activeCategoryBtn]}
              onPress={() => setSelectedCategory(category)}
            >
              <Text style={[styles.categoryText, selectedCategory === category && styles.activeCategoryText]}>
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <FlatList
          data={filteredItems}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <MenuItem 
              item={item} 
              onAddToOrder={handleAddToOrder}
              showPhotoIcon={adminSettings.showPhotoIcons}
            />
          )}
          contentContainerStyle={styles.menuList}
        />
      </View>

      {isCartVisible && (
        <OrderSummary
          items={orderItems}
          onSubmit={handleSubmitOrder}
          onClear={handleClearOrder}
          onRemoveItem={handleRemoveItem}
          onUpdateQuantity={handleUpdateQuantity}
          squareConfig={squareConfig}
          adminSettings={adminSettings}
        />
      )}

      <AdminModal
        visible={showAdminModal}
        onClose={() => setShowAdminModal(false)}
        onSquareConfig={handleAdminSquareConfig}
        onSquareTest={handleAdminSquareTest}
        onRefreshHelp={() => setHelpButtonRefresh(prev => prev + 1)}
        onMenuUpdate={handleMenuUpdate}
        onAdminSettingsChange={setAdminSettings}
      />

      <SquareConfigModal
        visible={showSquareConfig}
        onClose={() => setShowSquareConfig(false)}
        onSave={handleSquareConfigSave}
      />

      <SquareTestModal
        visible={showSquareTest}
        onClose={() => setShowSquareTest(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#000',
    padding: 10,
    alignItems: 'center',
    marginTop: 40,
  },
  headerWithZoom: {
    marginTop: 0,
  },
  logo: {
    width: 200,
    height: 60,
  },
  content: {
    flex: 1,
  },
  contentWithZoom: {
    marginTop: 0,
  },
  categoryContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 3,
  },
  categoryBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginRight: 6,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  activeCategoryBtn: {
    backgroundColor: '#d32f2f',
    borderColor: '#d32f2f',
  },
  categoryText: {
    fontSize: 10,
    color: '#666',
  },
  activeCategoryText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  menuList: {
    paddingBottom: 20,
  },
});