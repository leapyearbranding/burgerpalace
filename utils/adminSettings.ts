import { storage } from './settingsStorage';

export interface AdminSettings {
  showPhotoIcons: boolean;
  textRecipients: TextRecipient[];
  customerNotifications: boolean;
  lastUpdated?: string;
}

export interface TextRecipient {
  id: string;
  name: string;
  phone: string;
}

export interface OrderDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  items: any[];
  total: number;
  timestamp: string;
}

export const saveAdminSettings = async (settings: AdminSettings) => {
  try {
    const settingsToSave = {
      ...settings,
      lastUpdated: new Date().toISOString()
    };
    
    await storage.setItem('adminSettings', JSON.stringify(settingsToSave));
    console.log('Admin settings saved:', settingsToSave);
    return settingsToSave;
  } catch (error) {
    console.error('Failed to save admin settings:', error);
    throw error;
  }
};

export const loadAdminSettings = async (): Promise<AdminSettings> => {
  try {
    const data = await storage.getItem('adminSettings');
    
    if (!data) {
      return {
        showPhotoIcons: true,
        textRecipients: [],
        customerNotifications: true
      };
    }
    
    const settings = JSON.parse(data);
    return {
      showPhotoIcons: settings.showPhotoIcons ?? true,
      textRecipients: settings.textRecipients || [],
      customerNotifications: settings.customerNotifications ?? true,
      lastUpdated: settings.lastUpdated
    };
  } catch (error) {
    console.error('Failed to load admin settings:', error);
    return {
      showPhotoIcons: true,
      textRecipients: [],
      customerNotifications: true
    };
  }
};