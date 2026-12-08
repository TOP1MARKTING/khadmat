/** Cloud client config — no Firebase SDK imports (safe for public bundles). */
export const firebaseConfig = {
  apiKey:
    import.meta.env.VITE_FIREBASE_API_KEY ||
    'AIzaSyBd2ShshTStDV73zRg1ou88-cJEg9mWy-A',
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ||
    'khadmat-5c5be.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'khadmat-5c5be',
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ||
    'khadmat-5c5be.firebasestorage.app',
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '550294781884',
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID ||
    '1:550294781884:web:24661e6d9d5fb57c66f5b9',
  measurementId:
    import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-QGJ8E14T81',
}

export function isFirebaseConfigured() {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.projectId &&
      firebaseConfig.appId &&
      firebaseConfig.authDomain,
  )
}

/** Admin CMS routes that may load the Firebase SDK. */
export function isAdminPath(pathname = typeof window !== 'undefined' ? window.location.pathname : '') {
  return pathname === '/admin' || pathname.startsWith('/admin/')
}
