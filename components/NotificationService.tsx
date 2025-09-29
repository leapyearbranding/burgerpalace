import { supabase } from '../app/lib/supabase';
import { calculateOrderItemPrice, calculateOrderTotal } from '../utils/orderCalculations';

export const sendOrderNotifications = async (orderItems: any[], customerInfo: any, adminSettings: any) => {
  try {
    // Calculate order details with proper pricing
    const itemsWithPricing = orderItems.map(item => ({
      ...item,
      totalPrice: calculateOrderItemPrice(item)
    }));
    
    const totalAmount = calculateOrderTotal(orderItems);
    
    const orderData = {
      customerInfo,
      items: itemsWithPricing,
      totalAmount,
      timestamp: new Date().toISOString()
    };

    // Call the notification edge function
    const { data, error } = await supabase.functions.invoke('send-order-notifications', {
      body: {
        orderData,
        textRecipients: adminSettings?.textRecipients || []
      }
    });

    if (error) {
      console.error('Notification error:', error);
      throw error;
    }

    return { success: true, data };
  } catch (error) {
    console.error('Failed to send notifications:', error);
    return { success: false, error };
  }
};