# Square Payment Integration Setup Guide

## Environment Variables Required

You need to set these environment variables in your Supabase project:

### 1. SQUARE_APPLICATION_ID
- Get from Square Developer Dashboard
- Go to: https://developer.squareup.com/apps
- Select your app → Credentials
- Copy "Application ID"

### 2. SQUARE_ACCESS_TOKEN
- **Sandbox Token**: For testing (starts with EAAAl...)
- **Production Token**: For live payments (starts with EAAAl...)
- Found in same Credentials section

### 3. SQUARE_ENVIRONMENT
- Set to "sandbox" for testing
- Set to "production" for live payments

## How to Set Environment Variables in Supabase:

1. Go to your Supabase project dashboard
2. Navigate to Settings → Edge Functions
3. Add these environment variables:
   ```
   SQUARE_APPLICATION_ID=your_app_id_here
   SQUARE_ACCESS_TOKEN=your_access_token_here
   SQUARE_ENVIRONMENT=sandbox
   ```

## Square Terminal Integration

To connect to Square terminals, you need to:

### Option 1: Terminal API (Recommended)
1. Enable Terminal API in Square Dashboard
2. Get your Terminal API credentials
3. Update the edge function to use Terminal API instead of Payments API
4. Configure your terminals in Square Dashboard

### Option 2: In-Person Payments API
1. Use Square's In-Person Payments API
2. Requires additional setup for device pairing
3. More complex but supports all Square hardware

## Current Function Location

The Square payment processing is handled in the Supabase edge function:
- Function Name: `process-square-payment`
- Endpoint: `https://kxfvmleuqeoxnymnlrna.supabase.co/functions/v1/a87ad7b1-8eb5-42cc-8925-bd42faba6133`

## Next Steps

1. Set up your Square Developer account
2. Create an application in Square Dashboard
3. Get your credentials (App ID and Access Token)
4. Add environment variables to Supabase
5. Test with sandbox environment first
6. Switch to production when ready

## Terminal-Specific Configuration

For Square terminals, you'll need to modify the edge function to use the Terminal API endpoint instead of the standard Payments API. This requires:

1. Terminal device registration
2. Location ID from Square
3. Different API endpoints for terminal transactions

Would you like me to update the function to support Square terminals specifically?