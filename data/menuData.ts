export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image?: string;
  customizable?: boolean;
  ingredients?: string[];
  sizes?: { name: string; price: number }[];
}

import { sandwichesData } from './menuData2';
import { burgersData } from './menuData3';
import { moreItemsData } from './menuData4';

const baseMenuData: MenuItem[] = [
  // STARTERS / KIDS
  {
    id: '1',
    name: 'Thai Chicken Lettuce Wrap',
    description: 'A fresh and vibrant taste of Thailand - tender chicken meets crisp vegetables in a healthy, flavorful wrap that\'s both satisfying and light.',
    price: 13.75,
    category: 'Starters',
    customizable: true,
    ingredients: ['chicken', 'cilantro', 'cucumbers', 'pickled carrots', 'lettuce'],
    image: 'https://d64gsuwffb70l.cloudfront.net/685829a08a754eaa7507fd82_1758779833537_d97c3112.webp'
  },
  {
    id: '2',
    name: 'Wagyu Beef Lettuce Wrap',
    description: 'Premium Akaushi wagyu beef in savory Korean BBQ sauce - an indulgent twist on healthy eating that delivers restaurant-quality flavor.',
    price: 14.75,
    category: 'Starters',
    customizable: true,
    ingredients: ['wagyu beef', 'korean bbq sauce', 'cilantro', 'cucumbers', 'carrots', 'lettuce']
  },
  {
    id: '3',
    name: 'Fried Mushrooms',
    description: 'Golden, crispy perfection - hand-cut mushrooms in light tempura batter served with our signature house sauce for the ultimate comfort appetizer.',
    price: 10.95,
    category: 'Starters',
    ingredients: ['mushrooms', 'tempura batter', 'house sauce']
  },
  {
    id: '4',
    name: 'Chicken Strips with French Fries',
    description: 'Kid-approved classics done right - crispy, tender chicken strips paired with golden fries that adults love too.',
    price: 13.75,
    category: 'Kids',
    ingredients: ['chicken strips', 'french fries']
  },
  // SALADS
  {
    id: '5',
    name: 'Caesar Salad',
    description: 'The timeless classic elevated - crisp romaine hearts, aged parmesan, and house-made croutons with our signature Caesar dressing.',
    price: 9.95,
    category: 'Salads',
    sizes: [{ name: 'Small', price: 6.95 }, { name: 'Regular', price: 9.95 }],
    ingredients: ['romaine lettuce', 'parmesan cheese', 'croutons'],
    image: 'https://d64gsuwffb70l.cloudfront.net/685829a08a754eaa7507fd82_1758779839568_c6041454.webp'
  },
  {
    id: '6',
    name: 'Greek Salad',
    description: 'Mediterranean sunshine on a plate - fresh vegetables, creamy feta, and Kalamata olives tossed in authentic Greek vinaigrette.',
    price: 9.95,
    category: 'Salads',
    sizes: [{ name: 'Small', price: 6.95 }, { name: 'Regular', price: 9.95 }],
    ingredients: ['romaine lettuce', 'tomatoes', 'cucumbers', 'onions', 'olives', 'feta cheese', 'greek vinaigrette']
  },
  {
    id: '7',
    name: 'AAAA Salad',
    description: 'Four amazing ingredients in perfect harmony - peppery arugula, creamy avocado, crisp apple, and toasted almonds create a nutritious masterpiece.',
    price: 9.95,
    category: 'Salads',
    sizes: [{ name: 'Small', price: 6.95 }, { name: 'Regular', price: 9.95 }],
    ingredients: ['arugula', 'avocado', 'apple', 'toasted almonds', 'vinaigrette']
  }
];

export const menuData: MenuItem[] = [
  ...baseMenuData,
  ...sandwichesData,
  ...burgersData,
  ...moreItemsData
];