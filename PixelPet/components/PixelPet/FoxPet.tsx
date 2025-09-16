// FoxPet.tsx - Restructured Version
import React from 'react';
import { View, StyleSheet, Image } from 'react-native';

// Import your pet spritesheets
const EggSpritesheet = require('@/images/Spritesheets/egg.png');
const BabySpritesheet = require('@/images/Spritesheets/Fox_baby_gul.png');
const ChildSpritesheet = require('@/images/Spritesheets/Fox_Child.png');
const TeenSpritesheet = require('@/images/Spritesheets/Fox_Teenager.png');
const AdultSpritesheet = require('@/images/Spritesheets/Fox_Adult.png');

interface FoxPetProps {
    stage: 'egg' | 'baby' | 'child' | 'teenager' | 'adult';
    animation: 'idle' | 'eating' | 'happy' | 'sleeping';
    frame: number;
    // Global position adjustment props
    horizontalOffset?: number;
    verticalOffset?: number;
    // Stage-specific position adjustment props
    eggHorizontalOffset?: number;
    eggVerticalOffset?: number;
    babyHorizontalOffset?: number;
    babyVerticalOffset?: number;
    childHorizontalOffset?: number;
    childVerticalOffset?: number;
    teenagerHorizontalOffset?: number;
    teenagerVerticalOffset?: number;
    adultHorizontalOffset?: number;
    adultVerticalOffset?: number;
    // Add size adjustment prop
    size?: number;
}

const FoxPet: React.FC<FoxPetProps> = ({
                                           stage = 'egg',
                                           animation = 'idle',
                                           frame = 0,
                                           horizontalOffset = 0,
                                           verticalOffset = 0,
                                           eggHorizontalOffset = 0,
                                           eggVerticalOffset = 0,
                                           babyHorizontalOffset = 0,
                                           babyVerticalOffset = 0,
                                           childHorizontalOffset = 0,
                                           childVerticalOffset = 0,
                                           teenagerHorizontalOffset = 0,
                                           teenagerVerticalOffset = 0,
                                           adultHorizontalOffset = 0,
                                           adultVerticalOffset = 0,
                                           size = 160 // Default size
                                       }) => {
    // Standard frame dimensions for all stages
    const frameWidth = 128;
    const frameHeight = 128;
    const totalWidth = 256;
    const totalHeight = 256;

    // Animation positions for each stage and animation
    const animationFrames = {
        egg: {
            idle: [
                { x: 0, y: 0 }, // Egg not moving
                { x: 1, y: 1 }, // Egg wiggle slightly
                { x: 0, y: 1 },

            ],
            eating: [{ x: 0, y: 0 }],
            happy: [{ x: 0, y: 0 }],
            sleeping: [{ x: 0, y: 0 }],
        },
        baby: {
            idle: [
                { x: 0, y: 0 },
                { x: 1, y: 0 },
                { x: 0, y: 1 },
            ],
            eating: [
                { x: 0, y: 0 },
                { x: 1, y: 1 },
            ],
            happy: [
                { x: 0, y: 0 },
                { x: 1, y: 0 },
                { x: 0, y: 1 },
            ],
            sleeping: [
                { x: 1, y: 1 },
                { x: 1, y: 1 },
            ],
        },
        child: {
            idle: [
                { x: 0, y: 0 },
                { x: 1, y: 0 },
                { x: 0, y: 1 },
                { x: 1, y: 1 },
            ],
            eating: [
                { x: 0, y: 1 },
                { x: 1, y: 1 },
            ],
            happy: [
                { x: 0, y: 0 },
                { x: 1, y: 0 },
                { x: 0, y: 1 },
            ],
            sleeping: [
                { x: 1, y: 1 },
                { x: 1, y: 1 },
            ],
        },
        teenager: {
            idle: [
                { x: 0, y: 0 },
                { x: 1, y: 0 },
                { x: 0, y: 1 },
                { x: 1, y: 1 },
            ],
            eating: [
                { x: 0, y: 1 },
                { x: 1, y: 1 },
            ],
            happy: [
                { x: 0, y: 0 },
                { x: 1, y: 0 },
                { x: 0, y: 1 },
            ],
            sleeping: [
                { x: 1, y: 1 },
                { x: 1, y: 1 },
            ],
        },
        adult: {
            idle: [
                { x: 0, y: 1 },
                { x: 0, y: 0 },
                { x: 1, y: 1 },

            ],
            eating: [
                { x: 0, y: 0 },
                { x: 0, y: 1 },
                { x: 1, y: 0 },
            ],
            happy: [
                { x: 0, y: 0 },
                { x: 1, y: 0 },
                { x: 0, y: 1 },
            ],
            sleeping: [
                { x: 1, y: 1 },
                { x: 1, y: 1 },
            ],
        }
    };

    // Get the right spritesheet based on stage
    const getSpritesheet = () => {
        switch (stage) {
            case 'egg': return EggSpritesheet;
            case 'baby': return BabySpritesheet;
            case 'child': return ChildSpritesheet;
            case 'teenager': return TeenSpritesheet;
            case 'adult': return AdultSpritesheet;
            default: return EggSpritesheet;
        }
    };

    // Get current frame position from the animation frames map
    const getFramePosition = () => {
        const frameArray = animationFrames[stage][animation];
        const frameIndex = frame % frameArray.length;
        return frameArray[frameIndex];
    };

    // Get current position
    const position = getFramePosition();

    // Calculate stage-specific offsets based on current stage
    let stageHorizontalOffset = 0;
    let stageVerticalOffset = 0;

    switch (stage) {
        case 'egg':
            stageHorizontalOffset = eggHorizontalOffset;
            stageVerticalOffset = eggVerticalOffset;
            break;
        case 'baby':
            stageHorizontalOffset = babyHorizontalOffset;
            stageVerticalOffset = babyVerticalOffset;
            break;
        case 'child':
            stageHorizontalOffset = childHorizontalOffset;
            stageVerticalOffset = childVerticalOffset;
            break;
        case 'teenager':
            stageHorizontalOffset = teenagerHorizontalOffset;
            stageVerticalOffset = teenagerVerticalOffset;
            break;
        case 'adult':
            stageHorizontalOffset = adultHorizontalOffset;
            stageVerticalOffset = adultVerticalOffset;
            break;
    }

    // Combine global and stage-specific offsets
    const totalHorizontalOffset = horizontalOffset + stageHorizontalOffset;
    const totalVerticalOffset = verticalOffset + stageVerticalOffset;

    return (
        <View style={[styles.container, { width: size, height: size }]}>
            <View style={[
                styles.frameWindow,
                {
                    width: frameWidth,
                    height: frameHeight,
                    position: 'absolute',
                    left: '50%',
                    top: '50%',
                    marginLeft: -frameWidth / 2 + totalHorizontalOffset,
                    marginTop: -frameHeight / 2 + totalVerticalOffset,
                }
            ]}>
                <Image
                    source={getSpritesheet()}
                    style={[
                        styles.spritesheet,
                        {
                            width: totalWidth,
                            height: totalHeight,
                            left: -position.x * frameWidth,
                            top: -position.y * frameHeight,
                        }
                    ]}
                    resizeMode="cover"
                />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: 'transparent', // Changed to transparent
        borderRadius: 20,
        position: 'relative',

    },
    frameWindow: {
        overflow: 'hidden',
    },
    spritesheet: {
        position: 'absolute',
    },
});

export default FoxPet;