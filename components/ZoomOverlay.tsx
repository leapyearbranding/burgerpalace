import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Linking } from 'react-native';

interface ZoomOverlayProps {
  visible: boolean;
  meetingUrl: string;
  onClose: () => void;
}

export default function ZoomOverlay({ visible, meetingUrl, onClose }: ZoomOverlayProps) {
  if (!visible) return null;

  const handleJoinMeeting = () => {
    Linking.openURL(meetingUrl);
  };

  return (
    <View style={styles.overlay}>
      <View style={styles.header}>
        <Text style={styles.title}>Live Support</Text>
        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.content}>
        <Text style={styles.message}>Ready to connect with support</Text>
        <TouchableOpacity onPress={handleJoinMeeting} style={styles.joinBtn}>
          <Text style={styles.joinText}>Join Meeting</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '33%',
    backgroundColor: 'white',
    zIndex: 1000,
    borderBottomWidth: 2,
    borderBottomColor: '#ddd',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  closeBtn: {
    padding: 8,
    backgroundColor: '#e74c3c',
    borderRadius: 4,
  },
  closeText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  message: {
    fontSize: 18,
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  joinBtn: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
  },
  joinText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});