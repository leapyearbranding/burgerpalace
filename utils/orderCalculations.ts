import { customizationOptions } from '../data/customizationData';

export const calculateOrderItemPrice = (orderItem: any) => {
  const { item, quantity, customizations } = orderItem;
  
  // Get base price based on selected size or default price
  let basePrice = item.price;
  if (item.sizes && customizations?.size) {
    const selectedSize = item.sizes.find((s: any) => s.name === customizations.size);
    basePrice = selectedSize ? selectedSize.price : item.sizes[0].price;
  } else if (item.sizes) {
    basePrice = item.sizes[0].price;
  }
  
  // Calculate additional costs from customizations
  let additionalCost = 0;
  if (customizations?.options) {
    Object.entries(customizations.options).forEach(([category, optionIds]: [string, any]) => {
      if (Array.isArray(optionIds)) {
        optionIds.forEach(optionId => {
          const allOptions = Object.values(customizationOptions).flat();
          const option = allOptions.find(opt => opt.id === optionId);
          if (option?.price) {
            additionalCost += option.price;
          }
        });
      }
    });
  }
  
  return (basePrice + additionalCost) * quantity;
};

export const calculateOrderTotal = (orderItems: any[]) => {
  return orderItems.reduce((sum, orderItem) => {
    return sum + calculateOrderItemPrice(orderItem);
  }, 0);
};