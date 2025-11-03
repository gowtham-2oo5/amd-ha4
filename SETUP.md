# Task Management App Setup

## Firebase Configuration

1. Create a Firebase project at https://console.firebase.google.com
2. Enable Firestore Database
3. Enable Authentication (Email/Password)
4. Copy your Firebase config and fill in the `.env` file:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key_here
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
```

## Firestore Security Rules

Deploy the security rules from `firestore.rules` to your Firebase project:

```bash
firebase deploy --only firestore:rules
```

## Installation

```bash
npm install
```

## Features Implemented

- ✅ Task CRUD operations with Firestore
- ✅ Security rules (creators: full access, assignees: status updates only)
- ✅ Offline mode with queued writes
- ✅ Conflict resolution on sync
- ✅ Real-time updates
- ✅ Task status management (pending, in-progress, completed)
- ✅ Task assignment functionality

## Usage

1. Tasks are created with 'pending' status
2. Creators can perform all operations (create, read, update, delete)
3. Assignees can only read tasks and update status
4. Offline writes are queued and synced when connection is restored
5. Real-time updates reflect changes across all connected clients

## Security Rules Summary

- Creators have full access to their tasks
- Assignees can read assigned tasks and update status only
- All operations require authentication
- Status updates are restricted to valid values