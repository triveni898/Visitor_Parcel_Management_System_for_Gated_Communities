# Notification System Setup

## How Notifications Work

The notification system uses a **polling mechanism** that checks for new visitors and parcels every 10 seconds when a Resident user is logged in.

## How to Test Notifications

### Step 1: Login as a Resident
1. Open the application
2. Login with a Resident account
3. Check browser console - you should see: "Starting notification polling for Resident"

### Step 2: Create a Test Visitor (as Security Guard)
1. Login with a Security Guard account
2. Go to "Log Visitor" page
3. Log a new visitor for the Resident
4. The visitor status should be "Waiting for Approval"

### Step 3: Check Notifications (as Resident)
1. Switch back to Resident account (or use another browser/incognito)
2. The Resident should receive a notification within 10 seconds
3. Check browser console for polling messages

## Troubleshooting

### Notifications not appearing?

1. **Check Browser Console:**
   - Open Developer Tools (F12)
   - Look for console messages:
     - "Starting notification polling for Resident" - confirms polling started
     - "Polling for new visitors and parcels..." - confirms active polling
     - "New notification added: ..." - confirms notification was created

2. **Verify User Role:**
   - Notifications only work for users with role "Resident"
   - Check if logged in user has correct role

3. **Check Polling Interval:**
   - Notifications check every 10 seconds
   - Wait at least 10 seconds after creating a visitor/parcel

4. **Verify Backend is Running:**
   - Make sure backend server is running on port 3000
   - Check Network tab for API calls every 10 seconds

5. **Check API Responses:**
   - Open Network tab in Developer Tools
   - Look for GET requests to `/api/visitors` and `/api/parcels`
   - Verify they return success: true with data

## Expected Behavior

- ✅ Polling starts automatically when Resident logs in
- ✅ Polling stops when Resident logs out
- ✅ New visitors trigger notifications within 10 seconds
- ✅ New parcels trigger notifications within 10 seconds
- ✅ Notifications appear as blue snackbar messages
- ✅ Multiple notifications don't duplicate

## Console Logs to Look For

```
Starting notification polling for Resident
Polling for new visitors and parcels...
New notification added: New visitor "John Doe" is waiting for approval
```

If you don't see these logs, the notification system may not be running properly.

