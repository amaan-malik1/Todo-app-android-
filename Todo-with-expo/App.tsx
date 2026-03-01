/**
 * App.tsx — Root Component
 * ------------------------
 * Wraps the entire app with:
 *  1. Redux Provider (so all screens can access the store)
 *  2. SafeAreaProvider (handles notch/status bar insets)
 *  3. AppNavigator (handles auth vs main screen switching)
 */

import React from 'react';
import {StatusBar} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {Provider} from 'react-redux';
import store from './src/store';
import AppNavigator from './src/navigation/AppNavigator';
import {COLORS} from './src/constants/theme';

function App() {
  return (
    // Redux Provider — makes the store available to all child components
    <Provider store={store}>
      {/* SafeAreaProvider — handles safe areas for notch devices */}
      <SafeAreaProvider>
        {/* Global status bar style */}
        <StatusBar
          barStyle="light-content"
          backgroundColor={COLORS.background}
        />
        {/* AppNavigator decides: show Auth screens or Main screens */}
        <AppNavigator />
      </SafeAreaProvider>
    </Provider>
  );
}

export default App;
