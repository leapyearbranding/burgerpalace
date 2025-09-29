import { storage } from './settingsStorage';
import { menuData as defaultMenuItems } from '../data/menuData';

const MENU_STORAGE_KEY = 'customMenuData';
const BACKUP_STORAGE_KEY = 'backupMenuData';
const MENU_VERSION_KEY = 'menuVersion';

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  image: string;
  ingredients?: string[];
  customizable?: boolean;
  spicyLevel?: number;
  isVegetarian?: boolean;
  isVegan?: boolean;
  isGlutenFree?: boolean;
  calories?: number;
  prepTime?: number;
  popular?: boolean;
  combo?: boolean;
}

// Save current menu to storage
export const saveMenuData = async (menuData: MenuItem[]): Promise<void> => {
  try {
    await storage.setItem(MENU_STORAGE_KEY, JSON.stringify(menuData));
    await storage.setItem(MENU_VERSION_KEY, new Date().toISOString());
  } catch (error) {
    console.error('Error saving menu data:', error);
    throw error;
  }
};

// Load menu from storage
export const loadMenuData = async (): Promise<MenuItem[]> => {
  try {
    const storedMenu = await storage.getItem(MENU_STORAGE_KEY);
    if (storedMenu) {
      return JSON.parse(storedMenu);
    }
    return defaultMenuItems;
  } catch (error) {
    console.error('Error loading menu data:', error);
    return defaultMenuItems;
  }
};

// Create backup of current menu
export const backupMenuData = async (): Promise<void> => {
  try {
    const currentMenu = await loadMenuData();
    await storage.setItem(BACKUP_STORAGE_KEY, JSON.stringify(currentMenu));
    await storage.setItem(`${BACKUP_STORAGE_KEY}_date`, new Date().toISOString());
  } catch (error) {
    console.error('Error backing up menu data:', error);
    throw error;
  }
};

// Restore menu from backup
export const restoreFromBackup = async (): Promise<MenuItem[]> => {
  try {
    const backupMenu = await storage.getItem(BACKUP_STORAGE_KEY);
    if (backupMenu) {
      const menuData = JSON.parse(backupMenu);
      await saveMenuData(menuData);
      return menuData;
    }
    throw new Error('No backup found');
  } catch (error) {
    console.error('Error restoring from backup:', error);
    throw error;
  }
};

// Reset to default menu
export const resetToDefaultMenu = async (): Promise<MenuItem[]> => {
  try {
    await saveMenuData(defaultMenuItems);
    return defaultMenuItems;
  } catch (error) {
    console.error('Error resetting to default menu:', error);
    throw error;
  }
};

// Get menu version info
export const getMenuVersionInfo = async (): Promise<{
  currentVersion: string | null;
  backupVersion: string | null;
}> => {
  try {
    const currentVersion = await storage.getItem(MENU_VERSION_KEY);
    const backupVersion = await storage.getItem(`${BACKUP_STORAGE_KEY}_date`);
    return { currentVersion, backupVersion };
  } catch (error) {
    console.error('Error getting menu version info:', error);
    return { currentVersion: null, backupVersion: null };
  }
};

// Clear all menu data
export const clearAllMenuData = async (): Promise<void> => {
  try {
    await storage.multiRemove([
      MENU_STORAGE_KEY,
      BACKUP_STORAGE_KEY,
      MENU_VERSION_KEY,
      `${BACKUP_STORAGE_KEY}_date`
    ]);
  } catch (error) {
    console.error('Error clearing menu data:', error);
    throw error;
  }
};