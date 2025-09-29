export interface CustomizationOption {
  id: string;
  name: string;
  price?: number;
  category: string;
  levels?: string[];
}

export const customizationOptions: { [key: string]: CustomizationOption[] } = {
  // Burger customizations
  pattyOptions: [
    { id: 'single', name: 'Single Patty', category: 'patty' },
    { id: 'double', name: 'Double Patty', price: 4.00, category: 'patty' },
    { id: 'triple', name: 'Triple Patty', price: 8.00, category: 'patty' }
  ],
  cheeseOptions: [
    { id: 'no-cheese', name: 'No Cheese', category: 'cheese' },
    { id: 'american', name: 'American Cheese', category: 'cheese' },
    { id: 'cheddar', name: 'Cheddar Cheese', category: 'cheese' },
    { id: 'swiss', name: 'Swiss Cheese', category: 'cheese' },
    { id: 'pepper-jack', name: 'Pepper Jack', price: 1.00, category: 'cheese' },
    { id: 'mozzarella', name: 'Mozzarella', category: 'cheese' }
  ],
  toppings: [
    { id: 'lettuce', name: 'Lettuce', category: 'topping' },
    { id: 'tomato', name: 'Tomato', category: 'topping' },
    { id: 'onion', name: 'Onion', category: 'topping' },
    { id: 'pickles', name: 'Pickles', category: 'topping' },
    { id: 'bacon', name: 'Bacon', price: 2.50, category: 'topping' },
    { id: 'avocado', name: 'Avocado', price: 2.00, category: 'topping' },
    { id: 'mushrooms', name: 'Grilled Mushrooms', price: 1.50, category: 'topping' },
    { id: 'pineapple', name: 'Grilled Pineapple', price: 1.00, category: 'topping' }
  ],
  sauces: [
    { id: 'ketchup', name: 'Ketchup', category: 'sauce', levels: ['Light', 'Normal', 'Extra'] },
    { id: 'mustard', name: 'Mustard', category: 'sauce', levels: ['Light', 'Normal', 'Extra'] },
    { id: 'mayo', name: 'Mayo', category: 'sauce', levels: ['Light', 'Normal', 'Extra'] },
    { id: 'bbq', name: 'BBQ Sauce', category: 'sauce', levels: ['Light', 'Normal', 'Extra'] },
    { id: 'ranch', name: 'Ranch', category: 'sauce', levels: ['Light', 'Normal', 'Extra'] },
    { id: 'garlic-aioli', name: 'Garlic Aioli', category: 'sauce', levels: ['Light', 'Normal', 'Extra'] },
    { id: 'cilantro-lime', name: 'Cilantro-Lime Aioli', category: 'sauce', levels: ['Light', 'Normal', 'Extra'] },
    { id: 'hawaiian', name: 'Hawaiian Sauce', category: 'sauce', levels: ['Light', 'Normal', 'Extra'] },
    { id: 'marinara', name: 'Marinara Sauce', category: 'sauce', levels: ['Light', 'Normal', 'Extra'] }
  ],
  // Salad customizations
  proteins: [
    { id: 'no-protein', name: 'No Protein', category: 'protein' },
    { id: 'grilled-chicken', name: 'Grilled Chicken', price: 5.00, category: 'protein' },
    { id: 'wagyu-beef', name: 'Wagyu Beef', price: 8.00, category: 'protein' },
    { id: 'salmon', name: 'Grilled Salmon', price: 7.00, category: 'protein' }
  ],
  dressings: [
    { id: 'caesar', name: 'Caesar Dressing', category: 'dressing' },
    { id: 'ranch', name: 'Ranch Dressing', category: 'dressing' },
    { id: 'greek', name: 'Greek Vinaigrette', category: 'dressing' },
    { id: 'balsamic', name: 'Balsamic Vinaigrette', category: 'dressing' }
  ],
  // Sandwich customizations
  breadOptions: [
    { id: 'white', name: 'White Bread', category: 'bread' },
    { id: 'wheat', name: 'Wheat Bread', category: 'bread' },
    { id: 'sourdough', name: 'Sourdough', category: 'bread' },
    { id: 'brioche', name: 'Brioche Bun', price: 1.00, category: 'bread' }
  ],
  sides: [
    { id: 'fries', name: 'Sea Salt Fries', category: 'side' },
    { id: 'sweet-fries', name: 'Sweet Potato Fries', price: 2.00, category: 'side' },
    { id: 'onion-rings', name: 'Onion Rings', price: 2.50, category: 'side' },
    { id: 'salad', name: 'Side Salad', price: 3.00, category: 'side' }
  ]
};