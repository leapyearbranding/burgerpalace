import React, { useState, useRef, useEffect } from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet, ScrollView, Alert, Platform, TextInput } from 'react-native';
import { menuData } from '../data/menuData';
import { 
  saveMenuData, 
  loadMenuData, 
  backupMenuData, 
  restoreFromBackup, 
  resetToDefaultMenu,
  getMenuVersionInfo,
  MenuItem
} from '../utils/menuStorage';

interface MenuSpreadsheetModalProps {
  visible: boolean;
  onClose: () => void;
  onMenuUpdate?: (menuItems: MenuItem[]) => void;
}

export default function MenuSpreadsheetModal({ visible, onClose, onMenuUpdate }: MenuSpreadsheetModalProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [csvContent, setCsvContent] = useState('');
  const [showCsvPopup, setShowCsvPopup] = useState(false);
  const [currentMenu, setCurrentMenu] = useState<MenuItem[]>([]);
  const [hasBackup, setHasBackup] = useState(false);
  const fileInputRef = useRef<any>(null);

  // Load current menu on mount
  useEffect(() => {
    loadCurrentMenu();
    checkBackupStatus();
  }, [visible]);

  const loadCurrentMenu = async () => {
    try {
      const menu = await loadMenuData();
      setCurrentMenu(menu);
    } catch (error) {
      console.error('Error loading menu:', error);
    }
  };

  const checkBackupStatus = async () => {
    try {
      const versionInfo = await getMenuVersionInfo();
      setHasBackup(!!versionInfo.backupVersion);
    } catch (error) {
      console.error('Error checking backup status:', error);
    }
  };
  const generateCSV = async () => {
    try {
      setIsProcessing(true);
      console.log('Generating CSV content...');
      
      // Use current menu from storage instead of static data
      const menuToExport = currentMenu.length > 0 ? currentMenu : menuData;
      
      // Build CSV content
      const headers = ['ID', 'Name', 'Description', 'Price', 'Category', 'Customizable', 'Ingredients', 'Sizes', 'Image URL'];
      const csvRows = [headers.join(',')];
      
      menuToExport.forEach(item => {
        // Properly escape and format each field
        const escapeCsvField = (field: string) => {
          if (field.includes(',') || field.includes('"') || field.includes('\n')) {
            return `"${field.replace(/"/g, '""')}"`;
          }
          return field;
        };
        
        const row = [
          item.id,
          escapeCsvField(item.name),
          escapeCsvField(item.description),
          item.price.toString(),
          item.category,
          item.customizable ? 'true' : 'false',
          escapeCsvField(item.ingredients?.join(';') || ''),
          escapeCsvField(item.sizes ? JSON.stringify(item.sizes) : ''),
          item.image || ''
        ];
        csvRows.push(row.join(','));
      });
      
      const generatedCsv = csvRows.join('\n');
      console.log('CSV content created, rows:', csvRows.length);
      
      // Set the CSV content and show the popup
      setCsvContent(generatedCsv);
      setShowCsvPopup(true);
      
    } catch (error) {
      console.error('CSV generation error:', error);
      Alert.alert('Error', 'Failed to generate CSV content');
    } finally {
      setIsProcessing(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      if (Platform.OS === 'web' && navigator.clipboard) {
        await navigator.clipboard.writeText(csvContent);
        Alert.alert('Success', 'CSV content copied to clipboard!');
      } else {
        Alert.alert('Manual Copy', 'Please select all text and copy manually (Ctrl+C or Cmd+C)');
      }
    } catch (error) {
      console.error('Copy error:', error);
      Alert.alert('Copy Failed', 'Please select and copy the text manually');
    }
  };

  const downloadCSV = () => {
    try {
      if (Platform.OS === 'web') {
        const filename = `menu_export_${Date.now()}.csv`;
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        Alert.alert('Success', `Menu exported to ${filename}`);
      }
    } catch (error) {
      console.error('Download error:', error);
      Alert.alert('Download Failed', 'Please copy the text and save manually');
    }
  };

  const importFromCSV = () => {
    if (Platform.OS === 'web' && fileInputRef.current) {
      fileInputRef.current.click();
    } else {
      Alert.alert('Import', 'CSV import is currently only available on web platform');
    }
  };

  const handleFileSelect = (event: any) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        processCSVData(text);
      } catch (error) {
        Alert.alert('Import Error', 'Failed to read CSV file');
        console.error('Import error:', error);
      }
    };
    reader.readAsText(file);
  };

  const processCSVData = (csvText: string) => {
    try {
      console.log('Processing CSV data...');
      
      // Function to parse CSV line properly handling quoted fields
      const parseCSVLine = (line: string): string[] => {
        const result = [];
        let current = '';
        let inQuotes = false;
        
        for (let i = 0; i < line.length; i++) {
          const char = line[i];
          const nextChar = line[i + 1];
          
          if (char === '"') {
            if (inQuotes && nextChar === '"') {
              // Escaped quote
              current += '"';
              i++; // Skip next quote
            } else {
              // Toggle quote state
              inQuotes = !inQuotes;
            }
          } else if (char === ',' && !inQuotes) {
            // End of field
            result.push(current.trim());
            current = '';
          } else {
            current += char;
          }
        }
        
        // Add last field
        result.push(current.trim());
        return result;
      };
      
      // Split by newlines but handle quoted fields with newlines
      const lines = csvText.split('\n').filter(line => line.trim());
      
      if (lines.length < 2) {
        Alert.alert('Import Error', 'CSV file must contain headers and at least one data row');
        return;
      }
      
      // Parse headers
      const headers = parseCSVLine(lines[0]);
      console.log('Headers found:', headers);
      
      // Validate required headers
      const requiredHeaders = ['ID', 'Name', 'Description', 'Price', 'Category'];
      const missingHeaders = requiredHeaders.filter(h => 
        !headers.some(header => header.toLowerCase() === h.toLowerCase())
      );
      
      if (missingHeaders.length > 0) {
        Alert.alert('Import Error', `Missing required columns: ${missingHeaders.join(', ')}`);
        return;
      }
      
      const newMenuData: any[] = [];
      let errorCount = 0;
      const errors: string[] = [];
      
      // Process data rows
      for (let i = 1; i < lines.length; i++) {
        try {
          const values = parseCSVLine(lines[i]);
          
          if (values.length < headers.length) {
            console.warn(`Row ${i + 1}: Insufficient columns, skipping`);
            errorCount++;
            errors.push(`Row ${i + 1}: Insufficient columns`);
            continue;
          }
          
          // Parse sizes field - handle both JSON and simple format
          let sizes = undefined;
          const sizesIndex = headers.findIndex(h => h.toLowerCase() === 'sizes');
          if (sizesIndex >= 0 && values[sizesIndex] && values[sizesIndex].trim()) {
            const sizesValue = values[sizesIndex].trim();
            try {
              // Try parsing as JSON first
              if (sizesValue.startsWith('[') || sizesValue.startsWith('{')) {
                sizes = JSON.parse(sizesValue);
              }
            } catch (e) {
              console.warn(`Row ${i + 1}: Could not parse sizes as JSON, ignoring`);
            }
          }
          
          // Parse ingredients - handle semicolon-separated list
          let ingredients: string[] = [];
          const ingredientsIndex = headers.findIndex(h => h.toLowerCase() === 'ingredients');
          if (ingredientsIndex >= 0 && values[ingredientsIndex]) {
            ingredients = values[ingredientsIndex]
              .split(';')
              .map(ing => ing.trim())
              .filter(ing => ing.length > 0);
          }
          
          // Create menu item with proper type conversions
          const item = {
            id: values[headers.findIndex(h => h.toLowerCase() === 'id')] || `item_${Date.now()}_${i}`,
            name: values[headers.findIndex(h => h.toLowerCase() === 'name')] || 'Unnamed Item',
            description: values[headers.findIndex(h => h.toLowerCase() === 'description')] || '',
            price: parseFloat(values[headers.findIndex(h => h.toLowerCase() === 'price')] || '0') || 0,
            category: values[headers.findIndex(h => h.toLowerCase() === 'category')] || 'Other',
            customizable: values[headers.findIndex(h => h.toLowerCase() === 'customizable')]?.toLowerCase() === 'true',
            ingredients: ingredients,
            sizes: sizes,
            image: values[headers.findIndex(h => h.toLowerCase().includes('image'))] || undefined
          };
          
          // Validate item data
          if (!item.name || item.name === 'Unnamed Item') {
            errorCount++;
            errors.push(`Row ${i + 1}: Missing item name`);
            continue;
          }
          
          if (isNaN(item.price) || item.price < 0) {
            errorCount++;
            errors.push(`Row ${i + 1}: Invalid price value`);
            continue;
          }
          
          newMenuData.push(item);
          console.log(`Imported item ${i}:`, item.name);
          
        } catch (rowError) {
          console.error(`Error processing row ${i + 1}:`, rowError);
          errorCount++;
          errors.push(`Row ${i + 1}: ${rowError.message}`);
        }
      }
      
      // Show results and save to storage
      if (newMenuData.length === 0) {
        Alert.alert('Import Failed', 'No valid menu items could be imported from the CSV file.');
      } else {
        // Ask user to confirm import
        Alert.alert(
          'Confirm Import',
          `Import ${newMenuData.length} menu items?\n\nThis will replace your current menu. A backup will be created automatically.`,
          [
            {
              text: 'Cancel',
              style: 'cancel'
            },
            {
              text: 'Import',
              onPress: async () => {
                try {
                  setIsProcessing(true);
                  
                  // Create backup of current menu before importing
                  await backupMenuData();
                  
                  // Save the new menu data
                  await saveMenuData(newMenuData as MenuItem[]);
                  
                  // Update local state
                  setCurrentMenu(newMenuData as MenuItem[]);
                  // Update local state
                  setCurrentMenu(newMenuData as MenuItem[]);
                  
                  // Call the update callback if provided
                  if (onMenuUpdate) {
                    onMenuUpdate(newMenuData as MenuItem[]);
                  }
                  
                  // Refresh backup status
                  await checkBackupStatus();
                  
                  let message = `Successfully imported ${newMenuData.length} menu items.`;
                  if (errorCount > 0) {
                    message += `\n\n${errorCount} rows had errors and were skipped.`;
                    if (errors.length > 0) {
                      message += `\n\nErrors:\n${errors.slice(0, 5).join('\n')}`;
                      if (errors.length > 5) {
                        message += `\n... and ${errors.length - 5} more errors`;
                      }
                    }
                  }
                  
                  // Show success with enhanced admin notification
                  Alert.alert(
                    '✅ MENU IMPORT SUCCESSFUL', 
                    `${message}\n\n🔥 ADMIN NOTIFICATION: Menu has been updated and is now LIVE in the restaurant!\n\n📱 Customers will immediately see the new menu items.\n\n⚡ All changes are active right now!`,
                    [{ text: 'Excellent!' }]
                  );
                  
                  console.log('Successfully imported and saved menu data:', newMenuData);
                  console.log('Errors encountered:', errors);
                  
                } catch (saveError) {
                  console.error('Error saving imported menu:', saveError);
                  Alert.alert('Save Error', 'Failed to save imported menu. Please try again.');
                } finally {
                  setIsProcessing(false);
                }
              }
            }
          ]
        );
      }
      
    } catch (error) {
      Alert.alert('Import Error', `Failed to parse CSV file: ${error.message}`);
      console.error('CSV parse error:', error);
    }
  };

  const handleRestoreBackup = async () => {
    Alert.alert(
      'Restore Backup',
      'This will restore the previously backed up menu. Current menu will be lost. Continue?',
      [
        {
          text: 'Cancel',
          style: 'cancel'
        },
        {
          text: 'Restore',
          onPress: async () => {
            try {
              setIsProcessing(true);
              const restoredMenu = await restoreFromBackup();
              setCurrentMenu(restoredMenu);
              
              if (onMenuUpdate) {
                onMenuUpdate(restoredMenu);
              }
              
              Alert.alert('Success', 'Menu restored from backup successfully');
            } catch (error) {
              console.error('Restore error:', error);
              Alert.alert('Restore Failed', 'Could not restore backup. No backup found or restore failed.');
            } finally {
              setIsProcessing(false);
            }
          }
        }
      ]
    );
  };

  const handleResetToDefault = async () => {
    Alert.alert(
      'Reset to Default',
      'This will reset the menu to the original default items. Current menu will be backed up. Continue?',
      [
        {
          text: 'Cancel',
          style: 'cancel'
        },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsProcessing(true);
              
              // Backup current menu first
              await backupMenuData();
              
              // Reset to default
              const defaultMenu = await resetToDefaultMenu();
              setCurrentMenu(defaultMenu);
              
              if (onMenuUpdate) {
                onMenuUpdate(defaultMenu);
              }
              
              await checkBackupStatus();
              Alert.alert('Success', 'Menu reset to default successfully. Previous menu was backed up.');
            } catch (error) {
              console.error('Reset error:', error);
              Alert.alert('Reset Failed', 'Could not reset menu to default.');
            } finally {
              setIsProcessing(false);
            }
          }
        }
      ]
    );
  };

  return (
    <>
      <Modal visible={visible} animationType="slide" transparent>
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <View style={styles.header}>
              <Text style={styles.title}>Menu Spreadsheet Manager</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                <Text style={styles.closeText}>✕</Text>
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.content}>
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>📤 Export Menu</Text>
                <Text style={styles.description}>Generate CSV content from current menu items.</Text>
                <TouchableOpacity 
                  style={[styles.actionBtn, isProcessing && styles.disabledBtn]} 
                  onPress={generateCSV}
                  disabled={isProcessing}
                >
                  <Text style={styles.actionBtnText}>
                    {isProcessing ? 'Generating...' : 'Generate CSV'}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>📥 Import Menu</Text>
                <Text style={styles.description}>Browse and select a CSV file to import menu items.</Text>
                <TouchableOpacity 
                  style={[styles.actionBtn, isProcessing && styles.disabledBtn]} 
                  onPress={importFromCSV}
                  disabled={isProcessing}
                >
                  <Text style={styles.actionBtnText}>
                    {isProcessing ? 'Processing...' : 'Browse & Import CSV File'}
                  </Text>
                </TouchableOpacity>
                {Platform.OS === 'web' && (
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv"
                    style={{ display: 'none' }}
                    onChange={handleFileSelect}
                  />
                )}
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>🔧 Menu Management</Text>
                <Text style={styles.description}>Backup, restore, or reset your menu data.</Text>
                
                <View style={styles.buttonRow}>
                  <TouchableOpacity 
                    style={[styles.managementBtn, !hasBackup && styles.disabledBtn]} 
                    onPress={handleRestoreBackup}
                    disabled={!hasBackup || isProcessing}
                  >
                    <Text style={styles.managementBtnText}>
                      {hasBackup ? '↩️ Restore Backup' : 'No Backup Available'}
                    </Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={[styles.managementBtn, styles.resetBtn]} 
                    onPress={handleResetToDefault}
                    disabled={isProcessing}
                  >
                    <Text style={styles.managementBtnText}>🔄 Reset to Default</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>ℹ️ CSV Format</Text>
                <Text style={styles.guide}>
                  Required columns: ID, Name, Description, Price, Category, Customizable, Ingredients, Sizes, Image URL
                </Text>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* CSV Content Popup */}
      {showCsvPopup && (
        <Modal visible={showCsvPopup} animationType="fade" transparent>
          <View style={styles.overlay}>
            <View style={[styles.modal, styles.csvModal]}>
              <View style={styles.header}>
                <Text style={styles.title}>CSV Export Content</Text>
                <TouchableOpacity onPress={() => setShowCsvPopup(false)} style={styles.closeBtn}>
                  <Text style={styles.closeText}>✕</Text>
                </TouchableOpacity>
              </View>
              
              <ScrollView style={styles.csvContent}>
                <TextInput
                  style={styles.csvTextArea}
                  value={csvContent}
                  multiline
                  editable
                  selectTextOnFocus
                />
              </ScrollView>
              
              <View style={styles.csvActions}>
                <TouchableOpacity style={styles.csvBtn} onPress={copyToClipboard}>
                  <Text style={styles.csvBtnText}>Copy to Clipboard</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.csvBtn, styles.downloadBtn]} onPress={downloadCSV}>
                  <Text style={styles.csvBtnText}>Try Download</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </>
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
    borderRadius: 12, 
    width: '95%', 
    maxHeight: '90%' 
  },
  csvModal: {
    maxWidth: 800,
    height: '80%'
  },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    padding: 20, 
    borderBottomWidth: 1, 
    borderBottomColor: '#eee' 
  },
  title: { 
    fontSize: 18, 
    fontWeight: 'bold', 
    color: '#333' 
  },
  closeBtn: { 
    padding: 5 
  },
  closeText: { 
    fontSize: 18, 
    color: '#666' 
  },
  content: { 
    padding: 20 
  },
  csvContent: {
    flex: 1,
    padding: 20
  },
  csvTextArea: {
    fontFamily: Platform.OS === 'web' ? 'monospace' : 'Courier',
    fontSize: 12,
    color: '#333',
    backgroundColor: '#f5f5f5',
    padding: 10,
    borderRadius: 4,
    minHeight: 300
  },
  csvActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#eee'
  },
  csvBtn: {
    backgroundColor: '#007AFF',
    padding: 12,
    paddingHorizontal: 24,
    borderRadius: 8
  },
  downloadBtn: {
    backgroundColor: '#28a745'
  },
  csvBtnText: {
    color: 'white',
    fontWeight: '600'
  },
  section: { 
    marginBottom: 24 
  },
  sectionTitle: { 
    fontSize: 16, 
    fontWeight: 'bold', 
    color: '#333', 
    marginBottom: 8 
  },
  description: { 
    fontSize: 14, 
    color: '#666', 
    marginBottom: 12 
  },
  actionBtn: { 
    backgroundColor: '#007AFF', 
    padding: 12, 
    borderRadius: 8, 
    alignItems: 'center' 
  },
  disabledBtn: { 
    backgroundColor: '#ccc' 
  },
  actionBtnText: { 
    color: 'white', 
    fontWeight: '600', 
    fontSize: 16 
  },
  guide: { 
    fontSize: 12, 
    color: '#666', 
    marginBottom: 4 
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10
  },
  managementBtn: {
    flex: 1,
    backgroundColor: '#17a2b8',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center'
  },
  resetBtn: {
    backgroundColor: '#dc3545'
  },
  managementBtnText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14
  }
});