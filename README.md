# Restaurant Ordering App with Square Payment Integration

This React Native app built with Expo integrates with Square's payment system for processing orders.

## Square Integration Setup

### 1. Square Developer Account
1. Create a Square Developer account at https://developer.squareup.com/
2. Create a new application in your Square dashboard
3. Get your Application ID and Access Token

### 2. Environment Variables
Add these environment variables to your Supabase Edge Function:

```
SQUARE_APPLICATION_ID=your_square_application_id
SQUARE_ACCESS_TOKEN=your_square_access_token
SQUARE_ENVIRONMENT=sandbox  # or 'production' for live payments
```

### 3. Square Web SDK (Production)
For production use, implement Square's Web SDK to securely tokenize credit cards:

1. Install Square Web SDK in your React Native app
2. Replace the mock card tokenization in the payment flow
3. Use the generated card nonce instead of raw card data

### 4. Payment Flow
1. Customer enters card details and table number
2. App sends payment request to Square via Supabase Edge Function
3. Square processes payment and returns transaction ID
4. Order is sent to kitchen printer
5. Customer sees confirmation with countdown timer

### 5. Testing
- Use Square's sandbox environment for testing
- Test card numbers available in Square documentation
- Verify webhook integration for payment status updates

### 6. Production Considerations
- Enable PCI compliance features
- Implement proper error handling
- Set up webhook endpoints for payment notifications
- Configure printer integration for kitchen orders
- Add receipt generation and email functionality

## Features
- Menu browsing with customization options
- Shopping cart management
- Square payment processing
- Order confirmation with timer
- Kitchen printer integration
- Table number tracking

## Security Notes
- Never store raw credit card data
- Use Square's tokenization for card security
- Implement proper authentication for admin functions
- Secure all API endpoints with proper validation