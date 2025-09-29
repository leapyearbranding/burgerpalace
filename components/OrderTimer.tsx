import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface OrderTimerProps {
  isActive: boolean;
  onComplete?: () => void;
}

export default function OrderTimer({ isActive, onComplete }: OrderTimerProps) {
  const [timeLeft, setTimeLeft] = useState(14 * 60); // 14 minutes in seconds

  useEffect(() => {
    if (!isActive) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          onComplete?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isActive, onComplete]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  if (!isActive) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Order Ready In:</Text>
      <Text style={styles.timer}>
        {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#2ecc71',
    padding: 16,
    borderRadius: 12,
    margin: 16,
    alignItems: 'center',
  },
  label: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  timer: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: 4,
  },
});