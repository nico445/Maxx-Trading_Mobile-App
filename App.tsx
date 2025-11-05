/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { useTranslation } from 'react-i18next';
import './src/languages/i18n';
import AppNavigator from './src/navigation/';
import AppContext from './src/context/AppContext';
import StorageManager from './src/storage';
import { Provider } from 'mobx-react';
import { stores } from './src/stores';
import PushNotification from './src/services/PushNotification';
import messaging from '@react-native-firebase/messaging';
import { ENVIRONMENT, MOCKED_SESSION } from '@env';
import { ApiService } from './src/services/api_service';

function App(): React.JSX.Element {
  const [isSessionActive, setIsSessionActive] = useState<boolean | undefined>(undefined);

  // Handler global de sesión revocada (401/403) -> logout + navegar a UnLoggedStack
  useEffect(() => {
    ApiService.setOnSessionRevoked(async () => {
      try {
        await stores.userStore.logout();
      } finally {
        setIsSessionActive(false);
      }
    });
  }, []);

  // Verificación inicial de sesión (solo decide Logged/UnLogged)
  useEffect(() => {
    if (ENVIRONMENT === 'DEV' && (MOCKED_SESSION === 'true' || MOCKED_SESSION === 'false')) {
      setIsSessionActive(MOCKED_SESSION === 'true');
    } else {
      StorageManager.getUserSession()
        .then(({ sessionActive }) => setIsSessionActive(!!sessionActive))
        .catch(() => setIsSessionActive(false));
    }
  }, []);

  // i18n
  const { t, i18n } = useTranslation();
  const changeLanguage = (lng: string) => i18n.changeLanguage(lng);

  // Push listener (foreground)
  useEffect(() => {
    PushNotification.requestUserPermission();
    const unsubscribe = messaging().onMessage(PushNotification.onDisplayNotification);
    return unsubscribe;
  }, []);

  // --- función común de ping protegida por auth ---
  // --- función común de ping protegida por auth (sin depender de id) ---
const pingToken = async () => {
  try {
    const { sessionData } = await StorageManager.getUserSession();
    const token = sessionData?.access_token;
    if (token) {
      // Llama a un endpoint PROTEGIDO que requiera Authorization
      await ApiService.getAllChannels(token);
      // Si el token fue revocado, ApiService.request() recibirá 401/403
      // y disparará el handler (logout + UnLoggedStack).
    }
  } catch {
    // Silenciar: el handler ya maneja 401/403 y hace logout
  }
};


  // Heartbeat + ping inmediato cuando hay sesión activa
  useEffect(() => {
    if (!isSessionActive) return;

    // ping inmediato al activar la sesión (no hay que esperar interacción)
    pingToken();

    // heartbeat periódico
    const interval = setInterval(pingToken, 15000); // 15s (puedes subir a 30s)
    return () => clearInterval(interval);
  }, [isSessionActive]);

  // Ping al volver a primer plano (detección rápida)
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active' && isSessionActive) {
        pingToken();
      }
    });
    return () => sub.remove();
  }, [isSessionActive]);

  return (
    <AppContext.Provider
      value={{
        isSessionActive,
        setIsSessionActive,
        t,
        changeLanguage,
      }}
    >
      <Provider {...stores}>
        {isSessionActive != undefined && (
          <AppNavigator hasSession={!!isSessionActive} />
        )}
      </Provider>
    </AppContext.Provider>
  );
}

export default App;
