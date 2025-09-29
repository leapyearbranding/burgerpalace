// Enhanced storage for React Native with better error handling
class StorageManager {
  async getItem(key: string): Promise<string | null> {
    try {
      // For web platform
      if (typeof window !== 'undefined' && window.localStorage) {
        const value = localStorage.getItem(key);
        console.log(`Storage GET ${key}:`, value);
        return value;
      }
      
      // For React Native - would use AsyncStorage
      console.warn('Storage not available - using memory fallback');
      return this.memoryStorage[key] || null;
    } catch (error) {
      console.error('Error getting item from storage:', error);
      return null;
    }
  }

  private memoryStorage: { [key: string]: string } = {};

  async setItem(key: string, value: string): Promise<void> {
    try {
      // For web platform
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(key, value);
        console.log(`Storage SET ${key}:`, value);
        return;
      }
      
      // For React Native - would use AsyncStorage
      console.warn('Storage not available - using memory fallback');
      this.memoryStorage[key] = value;
    } catch (error) {
      console.error('Error setting item in storage:', error);
      throw error;
    }
  }

  async removeItem(key: string): Promise<void> {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.removeItem(key);
        return;
      }
      delete this.memoryStorage[key];
    } catch (error) {
      console.error('Error removing item from storage:', error);
      throw error;
    }
  }
}

export const storage = new StorageManager();

// Enhanced human settings with validation
export const saveHumanSettings = async (settings: { meetingUrl: string; isEnabled: boolean }) => {
  try {
    console.log('Saving human settings:', settings);
    
    // Validate settings
    if (settings.isEnabled && !settings.meetingUrl.trim()) {
      throw new Error('Meeting URL is required when enabled');
    }
    
    const settingsToSave = {
      meetingUrl: settings.meetingUrl.trim(),
      isEnabled: Boolean(settings.isEnabled),
      lastUpdated: new Date().toISOString()
    };
    
    await storage.setItem('humanSettings', JSON.stringify(settingsToSave));
    
    // Verify save
    const verification = await storage.getItem('humanSettings');
    if (!verification) {
      throw new Error('Settings save verification failed');
    }
    
    console.log('Human settings saved and verified:', settingsToSave);
    return settingsToSave;
  } catch (error) {
    console.error('Failed to save human settings:', error);
    throw error;
  }
};

export const loadHumanSettings = async () => {
  try {
    const data = await storage.getItem('humanSettings');
    console.log('Raw settings data from storage:', data);
    
    if (!data) {
      console.log('No settings found, returning defaults');
      return { meetingUrl: '', isEnabled: false };
    }
    
    const settings = JSON.parse(data);
    console.log('Parsed human settings:', settings);
    
    // Ensure proper structure
    return {
      meetingUrl: settings.meetingUrl || '',
      isEnabled: Boolean(settings.isEnabled),
      lastUpdated: settings.lastUpdated
    };
  } catch (error) {
    console.error('Failed to load human settings:', error);
    return { meetingUrl: '', isEnabled: false };
  }
};