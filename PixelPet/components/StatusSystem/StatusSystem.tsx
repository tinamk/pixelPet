// components/StatusSystem.tsx
import React from 'react';
import { View, Text, StyleSheet, useColorScheme } from 'react-native';
import { Colors } from '../../constants/Colors';

interface StatusSystemProps {
    hunger: number;
    happiness: number;
    energy: number;
}

export const renderStatusBar = (value: number, label: string, color: string) => {
    return (
        <View style={styles.statusBarContainer}>
            <Text style={styles.statusLabel} numberOfLines={1} ellipsizeMode="tail">
                {label}
            </Text>
            <View style={styles.statusBarBackground}>
                <View
                    style={[
                        styles.statusBarFill,
                        { width: `${value}%`, backgroundColor: color }
                    ]}
                />
            </View>
            <Text style={styles.statusValue}>{Math.round(value)}%</Text>
        </View>
    );
};

const StatusSystem: React.FC<StatusSystemProps> = ({ hunger, happiness, energy }) => {
    const backgroundColor = '#5cadad';
    return (
        <View style={[styles.statusContainer, { backgroundColor }]}>
            {renderStatusBar(hunger, "Hunger", "#4CAF50")}
            {renderStatusBar(happiness, "Happiness", "#2196F3")}
            {renderStatusBar(energy, "Energy", "#FFC107")}
        </View>
    );
};

const styles = StyleSheet.create({
    statusContainer: {
        width: '100%',
        marginVertical: 20,
        padding: 10,
        borderRadius: 10,
        alignItems: 'center',
    },
    statusBarContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 5,
        width: '100%',
    },
    statusLabel: {
        width: 90, // Increased from 80 to 90 to accommodate "Happiness"
        fontSize: 15, // Slightly reduced from 16 to 15
        color: '#333',
        paddingRight: 5, // Add padding to create space between text and bar
    },
    statusBarBackground: {
        flex: 1,
        height: 15,
        backgroundColor: '#cccccc', // Semi-transparent light gray
        borderRadius: 10,
        overflow: 'hidden',
    },
    statusBarFill: {
        height: '100%',
        borderRadius: 10,
    },
    statusValue: {
        width: 40,
        fontSize: 14,
        textAlign: 'right',
        marginLeft: 5,
        color: '#333',
    }
});

// Adding utility functions for status management
export const calculateHungerDecay = (lastFed: number): number => {
    const now = Date.now();
    const hoursPassed = (now - lastFed) / (1000 * 60 * 60);
    return hoursPassed * 10; // 10% per hour
};

export const calculateHappinessDecay = (lastPetted: number): number => {
    const now = Date.now();
    const minutesPassed = (now - lastPetted) / (1000 * 60);
    return minutesPassed * 0.5; // 0.5% per minute
};

export default StatusSystem;