import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet, Alert, ScrollView } from 'react-native';
import AdminSettingsModal from './AdminSettingsModal';
import OpenOrdersModal from './OpenOrdersModal';
import HumanSetupModal from './HumanSetupModal';
import MenuSpreadsheetModal from './MenuSpreadsheetModal';

interface AdminModalProps {
  visible: boolean;
  onClose: () => void;
  onSquareConfig: () => void;
  onSquareTest: () => void;
  onRefreshHelp: () => void;
  onMenuUpdate: (menu: any[]) => void;
  onAdminSettingsChange?: (settings: any) => void;
}

export default function AdminModal({ 
  visible, 
  onClose, 
  onSquareConfig, 
  onSquareTest, 
  onRefreshHelp,
  onMenuUpdate,
  onAdminSettingsChange
}: AdminModalProps) {
  const [showHumanSetup, setShowHumanSetup] = useState(false);
  const [showMenuSpreadsheet, setShowMenuSpreadsheet] = useState(false);
  const [showAdminSettings, setShowAdminSettings] = useState(false);
  const [showOpenOrders, setShowOpenOrders] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleHumanSettingsChange = () => {
    setRefreshTrigger(prev => prev + 1); // Trigger refresh of HelpButton
  };

  const adminOptions = [
    { id: 'square', title: 'Square Payment Processing', icon: '💳', action: onSquareConfig },
    { id: 'squareTest', title: 'Test Square Payment Function', icon: '🧪', action: onSquareTest },
    { id: 'human', title: 'Talk to Human Setup', icon: '👤', action: () => setShowHumanSetup(true) },
    { id: 'menu', title: 'Menu Spreadsheet Import/Export', icon: '📊', action: () => setShowMenuSpreadsheet(true) },
    { id: 'adminSettings', title: 'Display & Notification Settings', icon: '🔧', action: () => setShowAdminSettings(true) },
    { id: 'open', title: 'Open Orders', icon: '📋', action: () => console.log('Open orders') },
    { id: 'today', title: "Today's Orders", icon: '📈', action: () => console.log('Today orders') },
    { id: 'reports', title: 'Sales Reports', icon: '📈', action: () => console.log('Reports') },
  ];

  return (
    <>
      <Modal visible={visible} animationType="slide" transparent>
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <View style={styles.header}>
              <Text style={styles.title}>Admin Panel</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                <Text style={styles.closeText}>✕</Text>
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.content}>
              {adminOptions.map(option => (
                <TouchableOpacity
                  key={option.id}
                  style={styles.optionBtn}
                   onPress={() => {
                     option.action();
                     if (option.id !== 'square' && option.id !== 'squareTest' && option.id !== 'human' && option.id !== 'menu' && option.id !== 'adminSettings') onClose();
                   }}
                >
                  <Text style={styles.optionIcon}>{option.icon}</Text>
                  <Text style={styles.optionText}>{option.title}</Text>
                  <Text style={styles.arrow}>→</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
      
      <HumanSetupModal
        visible={showHumanSetup}
        onClose={() => setShowHumanSetup(false)}
        onSettingsChange={() => {
          handleHumanSettingsChange();
          onRefreshHelp?.();
        }}
      />
      
      <MenuSpreadsheetModal
        visible={showMenuSpreadsheet}
        onClose={() => setShowMenuSpreadsheet(false)}
        onMenuUpdate={onMenuUpdate}
      />
      
      <AdminSettingsModal
        visible={showAdminSettings}
        onClose={() => setShowAdminSettings(false)}
        onSettingsChange={(settings) => {
          console.log('Admin settings updated:', settings);
          onAdminSettingsChange?.(settings);
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modal: {
    backgroundColor: 'white',
    borderRadius: 12,
    width: '90%',
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  closeBtn: {
    padding: 5,
  },
  closeText: {
    fontSize: 18,
    color: '#666',
  },
  content: {
    padding: 20,
  },
  optionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  optionIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  optionText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  arrow: {
    fontSize: 16,
    color: '#666',
  },
});