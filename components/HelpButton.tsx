import React, { useState, useEffect } from 'react';
import { TouchableOpacity, Text, StyleSheet, Alert } from 'react-native';
import ZoomOverlay from './ZoomOverlay';
import { loadHumanSettings } from '../utils/settingsStorage';

interface HelpButtonProps {
  onZoomToggle?: (isVisible: boolean) => void;
  refreshTrigger?: number; // Add trigger to force refresh
}

export default function HelpButton({ onZoomToggle, refreshTrigger }: HelpButtonProps) {
  const [showZoom, setShowZoom] = useState(false);
  const [meetingUrl, setMeetingUrl] = useState('');
  const [isEnabled, setIsEnabled] = useState(false);
  
  useEffect(() => {
    loadSettings();
  }, [refreshTrigger]); // Reload when trigger changes

  const loadSettings = async () => {
    try {
      const settings = await loadHumanSettings();
      setMeetingUrl(settings.meetingUrl);
      setIsEnabled(settings.isEnabled);
      console.log('HelpButton loaded settings:', settings);
    } catch (error) {
      console.error('Failed to load settings in HelpButton:', error);
      setIsEnabled(false);
    }
  };

  const handlePress = () => {
    if (!meetingUrl) {
      Alert.alert('Error', 'No meeting URL configured');
      return;
    }
    
    const newShowZoom = !showZoom;
    setShowZoom(newShowZoom);
    onZoomToggle?.(newShowZoom);
  };

  const handleCloseZoom = () => {
    setShowZoom(false);
    onZoomToggle?.(false);
  };

  // Don't render the button if the feature is disabled
  if (!isEnabled) {
    return null;
  }

  return (
    <>
      <TouchableOpacity style={styles.button} onPress={handlePress}>
        <Text style={styles.text}>Talk to{"\n"}Human</Text>
      </TouchableOpacity>
      
      <ZoomOverlay
        visible={showZoom}
        meetingUrl={meetingUrl}
        onClose={handleCloseZoom}
      />
    </>
  );
}
const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    top: 50,
    left: 16,
    backgroundColor: '#e74c3c',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 1000,
  },
  text: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 10,
    textAlign: 'center',
    lineHeight: 12,
  },
});