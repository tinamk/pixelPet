import React, { createContext, useContext, useState, useEffect } from 'react';
import { ColorSchemeName, useColorScheme as _useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

type ColorSchemeContextType = {
  colorScheme: ColorSchemeName;
  setColorScheme: (colorScheme: ColorSchemeName) => void;
};

const ColorSchemeContext = createContext<ColorSchemeContextType>({
  colorScheme: 'light',
  setColorScheme: () => {},
});

const THEME_PREFERENCE_KEY = 'themePreference';

export function ColorSchemeProvider({ children }: { children: React.ReactNode }) {
  const deviceColorScheme = _useColorScheme();
  const [colorScheme, setColorSchemeState] = useState<ColorSchemeName>(deviceColorScheme);

  // Load saved preference on mount
  useEffect(() => {
    async function loadSavedTheme() {
      try {
        const savedTheme = await AsyncStorage.getItem(THEME_PREFERENCE_KEY);
        if (savedTheme) {
          setColorSchemeState(savedTheme as ColorSchemeName);
        }
      } catch (error) {
        console.log('Failed to load theme preference', error);
      }
    }
    
    loadSavedTheme();
  }, []);

  const setColorScheme = async (newColorScheme: ColorSchemeName) => {
    try {
      await AsyncStorage.setItem(THEME_PREFERENCE_KEY, newColorScheme as string);
      setColorSchemeState(newColorScheme);
    } catch (error) {
      console.log('Failed to save theme preference', error);
    }
  };

  return (
    <ColorSchemeContext.Provider value={{ colorScheme, setColorScheme }}>
      {children}
    </ColorSchemeContext.Provider>
  );
}

export const useColorSchemeContext = () => useContext(ColorSchemeContext); 