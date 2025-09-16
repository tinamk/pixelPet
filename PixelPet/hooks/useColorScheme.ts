import { useState, useEffect } from 'react';
import { ColorSchemeName } from 'react-native';

const THEME_PREFERENCE_KEY = 'themePreference';

// Global state for theme
let globalTheme: ColorSchemeName = 'light';
let globalSetThemeCallbacks: ((theme: ColorSchemeName) => void)[] = [];

// Function to notify all subscribers about theme change
const notifyThemeChange = (newTheme: ColorSchemeName) => {
  globalTheme = newTheme;
  globalSetThemeCallbacks.forEach(callback => callback(newTheme));
  
  // Apply theme to document element for CSS-based theming
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', newTheme || 'light');
    
    // Store in localStorage for persistence
    try {
      localStorage.setItem(THEME_PREFERENCE_KEY, newTheme || 'light');
    } catch (e) {
      console.error('Failed to save theme to localStorage', e);
    }
  }
};

// Add CSS to handle the themes
if (typeof document !== 'undefined') {
  // Create a style element if it doesn't exist
  let styleElement = document.getElementById('theme-colors');
  if (!styleElement) {
    styleElement = document.createElement('style');
    styleElement.id = 'theme-colors';
    document.head.appendChild(styleElement);
  }
  
  // Define CSS for light and dark themes
  styleElement.textContent = `
    :root[data-theme='light'] {
      --background-color: #E8E8E8;
      --text-color: #333;
      --card-background: #FFFFFF; 
    }
    
    :root[data-theme='dark'] {
      --background-color: #1A1A1A;
      --text-color: #FFFFFF;
      --card-background: #2A2A2A;
    }
    
    body {
      background-color: var(--background-color);
      color: var(--text-color);
    }
  `;
  
  // Load theme from localStorage
  const savedTheme = localStorage.getItem(THEME_PREFERENCE_KEY);
  if (savedTheme) {
    notifyThemeChange(savedTheme as ColorSchemeName);
  } else {
    // Use system preference if available
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    notifyThemeChange(prefersDark ? 'dark' : 'light');
  }
}

// Hook for theme
export function useColorScheme() {
  const [colorScheme, setColorScheme] = useState<ColorSchemeName>(globalTheme);
  
  // Register this component for theme updates
  useEffect(() => {
    const setThemeCallback = (newTheme: ColorSchemeName) => {
      setColorScheme(newTheme);
    };
    
    globalSetThemeCallbacks.push(setThemeCallback);
    
    // Initial theme setting
    setColorScheme(globalTheme);
    
    // Cleanup
    return () => {
      globalSetThemeCallbacks = globalSetThemeCallbacks.filter(
        callback => callback !== setThemeCallback
      );
    };
  }, []);
  
  // Public function to change theme
  const setColorSchemeWrapper = (newTheme: ColorSchemeName) => {
    notifyThemeChange(newTheme);
  };
  
  // Attach setter to the hook result
  const result = () => colorScheme;
  (result as any).setColorScheme = setColorSchemeWrapper;
  
  return result as any;
}
