// AnimatedBackground.tsx - Full Screen Version
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Image, Dimensions, useColorScheme } from 'react-native';
import { Colors } from '@/constants/Colors';

// Import your background spritesheets
const SunnyBackground = require('@/images/Spritesheets/backgrounds/SunnyDay.png');
const GrayBackground = require('@/images/Spritesheets/backgrounds/GreyDay.png');
const RainyBackground = require('@/images/Spritesheets/backgrounds/RainyDay.png');
const SnowyBackground = require('@/images/Spritesheets/backgrounds/SnowyDay.png');

// Define the props interface
export interface AnimatedBackgroundProps {
    weatherType?: 'sunny' | 'rainy' | 'cloudy' | 'snowy';
    // Add position adjustment props to make it configurable
    verticalOffset?: number;
    horizontalOffset?: number;
}

const AnimatedBackground: React.FC<AnimatedBackgroundProps> = ({
    weatherType
}) => {
    const [frame, setFrame] = useState(0);
    const [currentWeather, setCurrentWeather] = useState<'sunny' | 'rainy' | 'cloudy' | 'snowy'>(
        weatherType || 'sunny'
    );
    const [dimensions, setDimensions] = useState({
        width: Dimensions.get('window').width,
        height: Dimensions.get('window').height,
    });

    // Get color scheme
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];

    // Update dimensions when window size changes
    useEffect(() => {
        const subscription = Dimensions.addEventListener('change', ({ window }) => {
            setDimensions({ width: window.width, height: window.height });
        });
        return () => subscription.remove();
    }, []);

    // Weather rotation effect (only if no weatherType prop)
    useEffect(() => {
        if (weatherType) {
            setCurrentWeather(weatherType);
            return;
        }

        // Initial weather update
        updateWeather();

        // Update weather periodically
        const weatherInterval = setInterval(() => {
            updateWeather();
        }, 60000); // Every minute

        return () => clearInterval(weatherInterval);
    }, [weatherType]);

    // Update weather
    const updateWeather = () => {
        // Rotate through weather types
        setCurrentWeather(prevWeather => {
            switch (prevWeather) {
                case 'sunny': return 'cloudy';
                case 'cloudy': return 'rainy';
                case 'rainy': return 'snowy';
                case 'snowy': return 'sunny';
                default: return 'sunny';
            }
        });
    };

    // Animation loop for background
    useEffect(() => {
        const interval = setInterval(() => {
            setFrame((prevFrame) => (prevFrame + 1) % 4); // 4 frames per animation
        }, 800); // Update every 800ms

        return () => clearInterval(interval);
    }, []);

    // Get the correct background based on weather
    const getBackgroundImage = () => {
        switch (currentWeather) {
            case 'sunny': return SunnyBackground;
            case 'cloudy': return GrayBackground;
            case 'rainy': return RainyBackground;
            case 'snowy': return SnowyBackground;
            default: return SunnyBackground;
        }
    };

    // Calculate frame position (2x2 spritesheet)
    const getFramePosition = () => {
        const positions = [
            { x: 0, y: 0 }, // Top left
            { x: 1, y: 0 }, // Top right
            { x: 0, y: 1 }, // Bottom left
            { x: 1, y: 1 }, // Bottom right
        ];

        return positions[frame];
    };

    const position = getFramePosition();

    // SOLUTION: Instead of using a fixed-size background with absolute positioning,
    // we'll make the background cover the whole screen area by calculating proper scales

    // Get the larger dimension to ensure full coverage
    const coverSize = Math.max(dimensions.width, dimensions.height * 0.8);

    // Calculate the scale needed to fill the screen while preserving aspect ratio
    const scale = coverSize / 256; // 256 is the original frame size

    // Calculate scaled dimensions
    const scaledFrameWidth = 256 * scale;
    const scaledFrameHeight = 256 * scale;
    const scaledTotalWidth = 512 * scale;
    const scaledTotalHeight = 512 * scale;

    return (
        <View style={[
            styles.fullScreenContainer,
            { backgroundColor: colors.background }
        ]}>
            <View style={styles.backgroundContainer}>
                <View style={[
                    styles.spriteContainer,
                    {
                        width: scaledFrameWidth,
                        height: scaledFrameHeight,
                    }
                ]}>
                    <Image
                        source={getBackgroundImage()}
                        style={[
                            styles.backgroundImage,
                            {
                                width: scaledTotalWidth,
                                height: scaledTotalHeight,
                                left: -position.x * scaledFrameWidth,
                                top: -position.y * scaledFrameHeight,
                            }
                        ]}
                    />
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    fullScreenContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 0,
    },
    backgroundContainer: {
        position: 'absolute',
        borderRadius: 10,
        overflow: 'hidden',
        // The left: 50% and translateX: -50% technique is the most reliable
        // way to center an element horizontally in React Native
    },
    spriteContainer: {
        overflow: 'hidden',
    },
    backgroundImage: {
        position: 'absolute',
    },
});

export default AnimatedBackground;