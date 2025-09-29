import React from 'react';
import { Alert } from 'react-native';

interface PaymentHandlerProps {
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  tableNumber: string;
  total: number;
  orderItems: any[];
  squareConfig: any;
  setIsProcessing: (processing: boolean) => void;
  setPaymentError: (error: string) => void;
  onPaymentComplete: (paymentData: any) => void;
  setCardNumber: (value: string) => void;
  setExpiryDate: (value: string) => void;
  setCvv: (value: string) => void;
  setTableNumber: (value: string) => void;
  setErrors: (errors: any) => void;
}

export const handlePaymentSubmit = async ({
  cardNumber,
  expiryDate,
  cvv,
  tableNumber,
  total,
  orderItems,
  squareConfig,
  setIsProcessing,
  setPaymentError,
  onPaymentComplete,
  setCardNumber,
  setExpiryDate,
  setCvv,
  setTableNumber,
  setErrors
}: PaymentHandlerProps) => {
  setIsProcessing(true);

  try {
    const paymentPayload = {
      cardNumber: cardNumber.replace(/\s/g, ''),
      expiryDate,
      cvv,
      tableNumber: parseInt(tableNumber),
      total,
      orderItems,
      squareConfig: {
        applicationId: squareConfig.applicationId,
        accessToken: squareConfig.accessToken,
        environment: squareConfig.environment,
        locationId: squareConfig.locationId,
        terminalMode: squareConfig.terminalMode
      }
    };

    const response = await fetch(
      'https://kxfvmleuqeoxnymnlrna.supabase.co/functions/v1/ed08b482-58dd-4517-aa38-323826ddea13',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(paymentPayload)
      }
    );

    const responseText = await response.text();
    let result;
    try {
      result = JSON.parse(responseText);
    } catch (parseError) {
      console.error('Failed to parse response:', responseText);
      setPaymentError('Invalid response from payment server. Please try again.');
      return;
    }

    if (!response.ok) {
      const errorMsg = result.error || `Server error (${response.status}): ${response.statusText}`;
      setPaymentError(errorMsg);
      return;
    }

    if (result.success) {
      const paymentData = {
        paymentId: result.paymentId,
        tableNumber: parseInt(tableNumber),
        total,
        timestamp: new Date().toISOString(),
        terminalUsed: squareConfig.terminalMode
      };

      onPaymentComplete(paymentData);
      setCardNumber('');
      setExpiryDate('');
      setCvv('');
      setTableNumber('');
      setErrors({});
      setPaymentError('');
      
      const successMessage = squareConfig.terminalMode 
        ? 'Payment processed via Square Terminal!' 
        : 'Payment processed successfully!';
      Alert.alert('Success', successMessage);
    } else {
      setPaymentError(result.error || 'Payment was declined. Please check your card details and try again.');
    }
  } catch (error) {
    console.error('Payment error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Network error occurred';
    setPaymentError(`Connection failed: ${errorMessage}. Please check your internet connection and try again.`);
  } finally {
    setIsProcessing(false);
  }
};