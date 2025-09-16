import React, { useState, useEffect } from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import { IconSymbol } from './ui/IconSymbol';

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);
  
  // Initialize theme based on user preference
  useEffect(() => {
    // Check if we're in the browser
    if (typeof document !== 'undefined') {
      // Check if dark mode is already enabled
      const isDarkEnabled = document.body.classList.contains('dark-theme');
      setIsDark(isDarkEnabled);
      
      // Apply theme based on saved preference
      const savedTheme = localStorage.getItem('theme');
      if (savedTheme) {
        setIsDark(savedTheme === 'dark');
        applyTheme(savedTheme === 'dark');
      }
    }
  }, []);
  
  // Apply theme to document body
  const applyTheme = (dark: boolean) => {
    if (typeof document !== 'undefined') {
      if (dark) {
        document.body.classList.add('dark-theme');
        document.body.style.backgroundColor = '#1A1A1A';
        document.body.style.color = '#FFFFFF';
      } else {
        document.body.classList.remove('dark-theme');
        document.body.style.backgroundColor = '#E8E8E8';
        document.body.style.color = '#333333';
      }
      
      // Save preference to localStorage
      localStorage.setItem('theme', dark ? 'dark' : 'light');
    }
  };
  
  const toggleTheme = () => {
    const newTheme = !isDark;
    setIsDark(newTheme);
    applyTheme(newTheme);
  };

  return (
    <TouchableOpacity 
      style={styles.toggleButton} 
      onPress={toggleTheme}
      activeOpacity={0.7}
    >
      <View style={[styles.toggleContainer, isDark ? styles.darkContainer : styles.lightContainer]}>
        {isDark ? (
          <IconSymbol name="moon.fill" size={24} color="#FFFFFF" />
        ) : (
          <IconSymbol name="sun.max.fill" size={24} color="#FFB800" />
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  toggleButton: {
    position: 'absolute',
    top: 20,
    right: 20,
    zIndex: 999,
  },
  toggleContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  lightContainer: {
    backgroundColor: '#FFFFFF',
  },
  darkContainer: {
    backgroundColor: '#333333',
  }
}); 