//index.tsx
import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Animated,
    Image,
    useColorScheme,
    Button,
    AppState,
    AppStateStatus
} from 'react-native';
import { router } from 'expo-router';
import { IconSymbol } from '@/components/ui/IconSymbol';

// Import colors only once
import { Colors } from '../constants/Colors';
import AnimatedBackground from '@/components/Backgrounds/AnimatedBackground';
import StatusSystem from '@/components/StatusSystem/StatusSystem';
import FoxPet from "@/components/PixelPet/FoxPet";
import { addCoins, getCoinBalance, getPetData, updatePetStats, getPetUpgrades } from '@/firebase/dbService';
import { auth } from '@/firebase/firebaseConfig';
import {
    calculateFeedingBonus,
    calculateHappinessBonus,
    calculateEnergyBonus,
    calculateCoinBonus,
    shouldGetPremiumTreatBonus,
    validateStats
} from '@/utils/upgradeEffects';


const LogoImage = require('@/images/PixelPet.png');

const EggSpritesheet = require('@/images/Spritesheets/egg.png');
const BabySpritesheet = require('@/images/Spritesheets/Fox_baby_gul.png');
const ChildSpritesheet = require('@/images/Spritesheets/Fox_Child.png');
const TeenSpritesheet = require('@/images/Spritesheets/Fox_Teenager.png');
const AdultSpritesheet = require('@/images/Spritesheets/Fox_Adult.png');

// Define types for pet state
export interface PetState {
    hunger: number;
    happiness: number;
    energy: number;
    stage: 'egg' | 'baby' | 'child' | 'teenager' | 'adult';
    age: number; //Track age in days/hours/minutes
    lastFed: number;
    lastPetted: number;
    isSleeping: boolean;
    currentAnimation: 'idle' | 'eating' | 'happy' | 'sleeping';
    isActivated: boolean;
    // Cooldown states
    feedCooldown: number;
    petCooldown: number;
    sleepCooldown: number;
    lastWakeTime: number; // For tracking when the pet last woke up
    lastActiveTime: number;
}

// Define styles first to fix TypeScript error
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff9ed', // Set your background color directly here
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 20,
    },
    headerContainer: {
        alignItems: 'center',
        marginTop: 10, // Reduced from 20 to save space
    },
    logo: {
        width: 150, // Reduced from 120 to save space
        height: 150, // Reduced from 120 to save space

        marginTop: 25,
        marginBottom: 5, // Reduced from 10 to save space
    },
    header: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#333',
    },
    subheader: {
        fontSize: 18,
        color: '#333',
        marginTop: 10,
        marginBottom: 5,
        fontWeight: '500',
        textAlign: 'center',
    },
    petContainer: {
        flex: 2,
        justifyContent: 'flex-end', // Changed to position at bottom
        alignItems: 'center',
        width: '80%',
        marginBottom: 15, // Add margin at bottom
    },
    petDisplay: {
        alignItems: 'center',
    },
    spriteContainer: {
        width: 128,
        height: 128,
        overflow: 'hidden',
        borderRadius: 10,
        backgroundColor: 'transparent', // Transparent background
    },
    spritesheet: {
        position: 'absolute',
        width: 256,
        height: 256,
        resizeMode: 'cover',
    },
    stageInfo: {
        alignItems: 'center',
        marginTop: 5,
        marginBottom: 10,
    },
    stageText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    ageText: {
        fontSize: 14,
        color: '#666',
        marginTop: 5,
    },
    petPlaceholder: {
        width: 160,
        height: 160,
        backgroundColor: '#FF9ED8',
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        width: '100%',
        marginBottom: 20,
    },
    button: {
        backgroundColor: '#f2c14e',
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 25,
        elevation: 3,
    },
    buttonText: {
        color: '#3d2b1f',
        fontSize: 16,
        fontWeight: 'bold',
    },
    topRightContainer: {
        position: 'absolute',
        top: 20,
        right: 20,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        zIndex: 999,
    },
    topLeftContainer: {
        position: 'absolute',
        top: 20,
        left: 20,
        zIndex: 999,
    },
    settingsButton: {
        backgroundColor: '#f5f5f5',
        padding: 8,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    currencyDisplay: {
        backgroundColor: '#FFD700',
        paddingVertical: 8,
        paddingHorizontal: 15,
        borderRadius: 20,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    currencyText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    shopButton: {
        backgroundColor: '#f5f5f5',
        padding: 8,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    loginPromptContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    loginPromptText: {
        fontSize: 18,
        textAlign: 'center',
        marginBottom: 20,
        color: '#333',
    },
    loginButton: {
        backgroundColor: '#FFB6C1',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 25,
    },
    loginButtonText: {
        color: '#333',
        fontSize: 16,
        fontWeight: 'bold',
    },
    loadingText: {
        fontSize: 18,
        color: '#333',
    },
    activationContainer: {
        padding: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: 20,
    },
    activationText: {
        fontSize: 18,
        textAlign: 'center',
        marginBottom: 15,
        color: '#333',
        fontWeight: '500',
    },
    activationButton: {
        backgroundColor: '#f2c14e',
        paddingVertical: 15,
        paddingHorizontal: 30,
        borderRadius: 25,
        elevation: 3,
    },
    activationButtonText: {
        color: '#3d2b1f',
        fontSize: 18,
        fontWeight: 'bold',
    },
});

// Toast message component types
type ToastType = 'success' | 'error' | 'info';
type ToastProps = {
    message: string;
    type?: ToastType;
    onHide: () => void;
};

// Toast message component for React Native - improved version
const Toast = ({ message, type = 'success', onHide }: ToastProps) => {
    // Force hide after exactly 3 seconds
    useEffect(() => {
        const timer = setTimeout(() => {
            onHide();
        }, 3000);
        return () => clearTimeout(timer);
    }, []);

    // Define colors based on type
    const backgroundColor = type === 'success' ? '#4CAF50' : type === 'error' ? '#F44336' : '#FFB6C1';

    return (
        <View style={{
            position: 'absolute',
            bottom: 50,
            alignSelf: 'center',
            backgroundColor: backgroundColor,
            borderRadius: 8,
            padding: 12,
            maxWidth: '90%',
            elevation: 4,
            zIndex: 9999,
        }}>
            <Text style={{ color: 'white', fontWeight: 'bold', marginBottom: 8 }}>{message}</Text>

            <View style={{ alignItems: 'center' }}>
                <TouchableOpacity
                    style={{
                        backgroundColor: 'rgba(255,255,255,0.3)',
                        paddingVertical: 4,
                        paddingHorizontal: 12,
                        borderRadius: 4,
                        marginTop: 4,
                    }}
                    onPress={onHide}
                >
                    <Text style={{ color: 'white', fontWeight: '500' }}>Dismiss</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

// Main App component - ONLY ONE DEFINITION
export default function App() {
    // User state
    const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    // Pet state
    const [petState, setPetState] = useState<PetState>({
        hunger: 100,
        happiness: 100,
        energy: 100,
        stage: 'egg',
        age: 0,
        lastFed: Date.now(),
        lastPetted: Date.now(),
        isSleeping: false,
        currentAnimation: 'idle',
        isActivated: false,
        // Initialize cooldowns
        feedCooldown: 0,
        petCooldown: 0,
        sleepCooldown: 0,
        lastWakeTime: Date.now(),
        lastActiveTime: Date.now()
    });

    // Add currency state
    const [currency, setCurrency] = useState<number>(0);

    // Get color scheme
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];

    // Animation refs
    const bounceAnim = useRef(new Animated.Value(0)).current;

    // Current frame for animation
    const [currentFrame, setCurrentFrame] = useState<number>(0);

    // Update toast state type
    type ToastState = {
        id: number;
        visible: boolean;
        message: string;
        type: ToastType;
        timer?: ReturnType<typeof setTimeout>;
        forceResetTimer?: ReturnType<typeof setTimeout>;
    };

    const [toast, setToast] = useState<ToastState>({
        id: 0,
        visible: false,
        message: '',
        type: 'success',
    });

    // Clear any toast timers when component unmounts
    useEffect(() => {
        return () => {
            if (toast.timer) {
                clearTimeout(toast.timer);
            }
            if (toast.forceResetTimer) {
                clearTimeout(toast.forceResetTimer);
            }
        };
    }, [toast.timer, toast.forceResetTimer]);

    // Add last active timestamp
    const [lastActiveTime, setLastActiveTime] = useState<number>(Date.now());
    const appState = useRef(AppState.currentState);

    // Handle app state changes
    useEffect(() => {
        const subscription = AppState.addEventListener('change', handleAppStateChange);

        return () => {
            subscription.remove();
        };
    }, []);

    // Handle app state changes
    const handleAppStateChange = async (nextAppState: AppStateStatus) => {
        const now = Date.now();

        if (appState.current === 'active' && nextAppState.match(/inactive|background/)) {
            // App is going to background
            console.log('App going to background');
            setLastActiveTime(now);
            
            // Save current state to Firebase
            if (isLoggedIn) {
                await updatePetStats({
                    ...petState,
                    lastActiveTime: now
                });
            }
        } 
        else if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
            // App is coming to foreground
            console.log('App coming to foreground');
            
            if (isLoggedIn) {
                // Calculate time passed in background
                const timePassed = (now - lastActiveTime) / 1000; // in seconds
                const hoursInBackground = timePassed / 3600;
                
                // Update pet state based on background time
                setPetState(prev => {
                    // Calculate status reductions based on time in background
                    const hungerDecayRate = prev.isSleeping ? 0.5 : 1;
                    const happinessDecayRate = prev.isSleeping ? 0.25 : 0.5;
                    const energyChange = prev.isSleeping ? 10 : -0.5; // Increased energy gain

                    // Calculate new values
                    const newHunger = Math.max(0, prev.hunger - (hoursInBackground * hungerDecayRate));
                    const newHappiness = Math.max(0, prev.happiness - (hoursInBackground * happinessDecayRate));
                    const newEnergy = Math.min(100, Math.max(0, prev.energy + (hoursInBackground * energyChange)));

                    // Wake up if energy is full or 30 minutes have passed
                    const shouldWakeUp = prev.isSleeping && (newEnergy >= 100 || (now - prev.lastWakeTime) / (1000 * 60) >= 30);

                    // Show status update message
                    const message = `While you were away (${Math.round(hoursInBackground * 10) / 10} hours):\n` +
                        `Hunger: ${Math.round(prev.hunger)} → ${Math.round(newHunger)}\n` +
                        `Happiness: ${Math.round(prev.happiness)} → ${Math.round(newHappiness)}\n` +
                        `Energy: ${Math.round(prev.energy)} → ${Math.round(newEnergy)}`;
                    
                    showToast(message, 'info');

                    if (shouldWakeUp) {
                        if (newEnergy >= 100) {
                            showToast('Your pet is fully rested and woke up!', 'info');
                        } else {
                            showToast('Your pet woke up after a good rest!', 'info');
                        }
                    }

                    return {
                        ...prev,
                        hunger: newHunger,
                        happiness: newHappiness,
                        energy: newEnergy,
                        isSleeping: shouldWakeUp ? false : prev.isSleeping,
                        currentAnimation: shouldWakeUp ? 'idle' : prev.currentAnimation,
                        // Reset cooldowns
                        feedCooldown: 0,
                        petCooldown: 0,
                        sleepCooldown: 0
                    };
                });

                // Update Firebase with new state
                await loadPetData();
            }
        }

        appState.current = nextAppState;
    };

    // Check authentication status and load user data
    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged(async (user) => {
            if (user) {
                setIsLoggedIn(true);
                await loadPetData();
            } else {
                setIsLoggedIn(false);
                // Redirect to login if not logged in
                router.replace('/login');
            }
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, []);

    // Load pet data from Firebase
    const loadPetData = async () => {
        try {
            const petData = await getPetData();
            if (petData) {
                // Convert Firebase timestamp to numbers
                const lastInteraction = petData.lastInteraction ? petData.lastInteraction.toMillis() : Date.now();
                const lastActive = petData.lastActiveTime || Date.now();

                setPetState({
                    hunger: petData.hunger || 100,
                    happiness: petData.happiness || 100,
                    energy: petData.energy || 100,
                    stage: petData.stage || 'egg',
                    age: petData.age || 0,
                    lastFed: petData.lastFed || lastInteraction,
                    lastPetted: petData.lastPetted || lastInteraction,
                    isSleeping: petData.isSleeping || false,
                    currentAnimation: 'idle',
                    isActivated: petData.isActivated || false,
                    feedCooldown: 0,
                    petCooldown: 0,
                    sleepCooldown: 0,
                    lastWakeTime: petData.lastWakeTime || Date.now(),
                    lastActiveTime: lastActive
                });

                setLastActiveTime(lastActive);
                console.log("Loaded pet data from Firebase:", petData);
            }
        } catch (error) {
            console.error("Error loading pet data:", error);
            showToast("Failed to load pet data. Please try again.", 'error');
        }
    };

    // Save pet state to Firebase whenever it changes
    useEffect(() => {
        // Skip saving on initial load
        if (isLoading) return;

        const savePetState = async () => {
            if (!isLoggedIn) return;

            try {
                await updatePetStats({
                    hunger: petState.hunger,
                    happiness: petState.happiness,
                    energy: petState.energy,
                    stage: petState.stage,
                    age: petState.age,
                    lastFed: petState.lastFed,
                    lastPetted: petState.lastPetted,
                    isSleeping: petState.isSleeping,
                    isActivated: petState.isActivated,
                    feedCooldown: petState.feedCooldown,
                    petCooldown: petState.petCooldown,
                    sleepCooldown: petState.sleepCooldown,
                    lastWakeTime: petState.lastWakeTime,
                    lastActiveTime: petState.lastActiveTime
                });
                console.log("Saved pet state to Firebase");
            } catch (error) {
                console.error("Error saving pet state:", error);
            }
        };

        savePetState();
    }, [petState, isLoggedIn, isLoading]);

    // Update pet state periodically
    useEffect(() => {
        if (!isLoggedIn || !petState.isActivated) return;

        const updatePetState = async () => {
            const now = Date.now();
            const upgrades = await getPetUpgrades();
            
            setPetState(prevState => {
                // Calculate time differences
                const hoursSinceLastFed = (now - prevState.lastFed) / (1000 * 60 * 60);
                const minutesSinceLastPetted = (now - prevState.lastPetted) / (1000 * 60);
                
                // Calculate decay rates with upgrade effects
                const hungerDecayRate = prevState.isSleeping ? 0.5 : 1;
                const happinessDecayRate = prevState.isSleeping ? 0.25 : 0.5;
                const energyChange = prevState.isSleeping ? 
                    calculateEnergyBonus(upgrades, 5) : // Luxury Bed bonus
                    -1;

                // Calculate new values with validation
                const newHunger = validateStats(prevState.hunger - (hoursSinceLastFed * hungerDecayRate));
                const newHappiness = validateStats(prevState.happiness - (minutesSinceLastPetted * happinessDecayRate / 10));
                const newEnergy = validateStats(prevState.energy + energyChange);

                // Automatically wake up if energy reaches 100%, regardless of cooldown
                const shouldWakeUp = prevState.isSleeping && newEnergy >= 100;
                if (shouldWakeUp) {
                    showToast("Your pet is fully rested and woke up!", 'info');
                }

                return {
                    ...prevState,
                    hunger: newHunger,
                    happiness: newHappiness,
                    energy: newEnergy,
                    isSleeping: shouldWakeUp ? false : prevState.isSleeping,
                    currentAnimation: shouldWakeUp ? 'idle' : prevState.currentAnimation,
                    // Keep cooldown timer but don't let it prevent auto-wake at 100% energy
                    feedCooldown: Math.max(0, prevState.feedCooldown - 10),
                    petCooldown: Math.max(0, prevState.petCooldown - 10),
                    sleepCooldown: shouldWakeUp ? 0 : Math.max(0, prevState.sleepCooldown - 10),
                    lastWakeTime: shouldWakeUp ? now : prevState.lastWakeTime // Update lastWakeTime when auto-waking
                };
            });
        };

        const interval = setInterval(updatePetState, 10000); // Update every 10 seconds
        return () => clearInterval(interval);
    }, [isLoggedIn, petState.isActivated]);

    // Fetch currency on component mount and refresh periodically
    useEffect(() => {
        if (!isLoggedIn) return;

        const fetchCurrency = async () => {
            try {
                const coins = await getCoinBalance();
                setCurrency(coins);
            } catch (error) {
                console.error('Error fetching currency balance:', error);
            }
        };

        // Initial fetch
        fetchCurrency();

        // Refresh currency every 2 seconds
        const currencyInterval = setInterval(fetchCurrency, 2000);

        return () => clearInterval(currencyInterval);
    }, [isLoggedIn]);

    // Implement coin earning system with upgrade effects
    useEffect(() => {
        if (!isLoggedIn || !petState.isActivated) return;

        const earnCoins = async () => {
            try {
                // Only earn coins if pet is not sleeping and has good stats
                if (!petState.isSleeping && petState.hunger > 30 && petState.happiness > 30) {
                    const upgrades = await getPetUpgrades();
                    const baseCoins = 1;
                    const bonusCoins = calculateCoinBonus(upgrades, baseCoins);
                    
                    const result = await addCoins(bonusCoins);
                    if (result.success && result.newBalance !== undefined) {
                        setCurrency(result.newBalance);
                        showToast(`Earned ${bonusCoins} coins! Total: ${Math.floor(result.newBalance)}`);
                    } else if (result.error) {
                        console.error('Failed to add coins:', result.error);
                    }
                }
            } catch (error) {
                console.error('Error in coin earning system:', error);
            }
        };

        const coinInterval = setInterval(earnCoins, 30000); // Every 30 seconds
        return () => clearInterval(coinInterval);
    }, [petState.isSleeping, petState.hunger, petState.happiness, isLoggedIn, petState.isActivated]);

    // Handle animations
    useEffect(() => {
        // Change animation frames periodically
        const frameInterval = setInterval(() => {
            setCurrentFrame((prevFrame) => (prevFrame + 1) % 3);
        }, 500);

        return () => clearInterval(frameInterval);
    }, []);

    // Growth logic implementation
    useEffect(() => {
        // Only run growth timer if pet is activated and user is logged in
        if (!petState.isActivated || !isLoggedIn) return;

        // Growth timer - runs every 3 minutes (180000 ms)
        const growthInterval = setInterval(() => {
            setPetState(prevState => {
                // Increase age by 0.1 units every 3 minutes
                const newAge = prevState.age + 0.1;

                // Determine stage based on age
                let newStage = prevState.stage;

                // Growth thresholds (adjusted to be more engaging)
                // Egg -> Baby: 0.5 units (about 15 minutes)
                // Baby -> Child: 10 units (about 5 hours)
                // Child -> Teen: 20 units (about 10 hours)
                // Teen -> Adult: 35 units (about 17.5 hours)
                // Total time: ~33 hours (about 1.4 days)
                if (newAge >= 0.5 && prevState.stage === 'egg') {
                    newStage = 'baby';
                } else if (newAge >= 10 && prevState.stage === 'baby') {
                    newStage = 'child';
                } else if (newAge >= 20 && prevState.stage === 'child') {
                    newStage = 'teenager';
                } else if (newAge >= 35 && prevState.stage === 'teenager') {
                    newStage = 'adult';
                }

                return {
                    ...prevState,
                    age: newAge,
                    stage: newStage
                };
            });
        }, 180000);

        return () => clearInterval(growthInterval);
    }, [petState.isActivated, isLoggedIn]);

    // Notification for stage changes
    useEffect(() => {
        // Skip initial render notification
        if (petState.age === 0) return;

        // Show notification on stage changes
        if (petState.stage === 'baby') {
            showToast("🎉 Your egg has hatched into an adorable baby fox! 🦊", 'success');
        } else if (petState.stage === 'child') {
            showToast("🎊 Congratulations! Your baby fox has grown into a child! 🦊", 'success');
        } else if (petState.stage === 'teenager') {
            showToast("🌟 Amazing! Your fox is now a teenager! 🦊", 'success');
        } else if (petState.stage === 'adult') {
            showToast("🏆 Wonderful! Your fox is now a majestic adult! 🦊", 'success');
        }
    }, [petState.stage]);

    // Helper function to get the current sprite based on stage
    const getCurrentSprite = () => {
        switch (petState.stage) {
            case 'egg':
                return EggSpritesheet;
            case 'baby':
                return BabySpritesheet;
            case 'child':
                return ChildSpritesheet;
            case 'teenager':
                return TeenSpritesheet;
            case 'adult':
                return AdultSpritesheet;
            default:
                return EggSpritesheet;
        }
    };

    // Helper function to get the sprite position based on frame
    const getSpritePosition = () => {
        // For a simple 2x2 spritesheet
        const positions = [
            { x: 0, y: 0 },     // Frame 0: Top left
            { x: 1, y: 0 },     // Frame 1: Top right
            { x: 0, y: 1 },     // Frame 2: Bottom left
        ];

        return positions[currentFrame];
    };

    // Show toast message with auto-dismiss
    const showToast = (message: string, type: ToastType = 'success') => {
        // First clear any existing toast and timer
        if (toast.timer) {
            clearTimeout(toast.timer);
        }
        if (toast.forceResetTimer) {
            clearTimeout(toast.forceResetTimer);
        }

        // Force reset any stuck toasts after 5 seconds
        const forceResetTimer = setTimeout(() => {
            setToast(prev => {
                if (prev.visible && prev.message === message) {
                    console.log("Force resetting stuck toast");
                    return {
                        ...prev,
                        visible: false,
                        timer: undefined,
                        forceResetTimer: undefined
                    };
                }
                return prev;
            });
        }, 5000);

        // Create new toast with new ID to force re-render
        const newId = Date.now();

        // Set new toast with auto-dismiss timer
        const timer = setTimeout(() => {
            hideToast();
        }, 3500);

        setToast({
            id: newId,
            visible: true,
            message,
            type,
            timer,
            forceResetTimer
        });
    };

    // Helper function to hide toast message
    const hideToast = () => {
        if (toast.timer) {
            clearTimeout(toast.timer);
        }
        if (toast.forceResetTimer) {
            clearTimeout(toast.forceResetTimer);
        }

        setToast(prev => ({
            ...prev,
            visible: false,
            timer: undefined,
            forceResetTimer: undefined
        }));
    };

    // Pet activation function
    const activatePet = async () => {
        try {
            // Update local state
            setPetState(prev => ({
                ...prev,
                isActivated: true
            }));

            // Save to Firebase
            await updatePetStats({
                hunger: petState.hunger,
                happiness: petState.happiness,
                energy: petState.energy,
                stage: petState.stage,
                age: petState.age,
                lastFed: petState.lastFed,
                lastPetted: petState.lastPetted,
                isSleeping: petState.isSleeping,
                isActivated: true,
                feedCooldown: petState.feedCooldown,
                petCooldown: petState.petCooldown,
                sleepCooldown: petState.sleepCooldown,
                lastWakeTime: petState.lastWakeTime,
                lastActiveTime: petState.lastActiveTime
            });

            showToast("Your pet has been activated! Take good care of it! 🥚", 'success');
        } catch (error) {
            console.error("Error activating pet:", error);
            showToast("Failed to activate pet. Please try again.", 'error');
        }
    };

    // Pet interaction handlers with upgrade effects
    const handleFeed = async () => {
        if (petState.feedCooldown > 0) {
            return;
        }

        try {
            const upgrades = await getPetUpgrades();
            const baseAmount = 20;
            const bonusAmount = calculateFeedingBonus(upgrades, baseAmount);
            
            setPetState(prev => ({
                ...prev,
                hunger: validateStats(prev.hunger + bonusAmount),
                lastFed: Date.now(),
                currentAnimation: 'eating',
                feedCooldown: 2 // 2 second cooldown
            }));

            setTimeout(() => {
                setPetState(prev => ({
                    ...prev,
                    currentAnimation: 'idle'
                }));
            }, 3000);

            // Add coins for feeding pet with possible premium treat bonus
            if (petState.hunger < 80) {
                const baseCoins = 5;
                const bonusCoins = shouldGetPremiumTreatBonus(upgrades) ? baseCoins * 2 : baseCoins;
                
                const result = await addCoins(bonusCoins);
                if (result.success && result.newBalance !== undefined) {
                    setCurrency(result.newBalance);
                    const message = shouldGetPremiumTreatBonus(upgrades) 
                        ? `Premium treat bonus! Earned ${bonusCoins} coins! Total: ${Math.floor(result.newBalance)}`
                        : `Earned ${bonusCoins} coins for feeding your pet! Total: ${Math.floor(result.newBalance)}`;
                    showToast(message);
                } else if (result.error) {
                    showToast(`Error earning coins: ${result.error}`, 'error');
                }
            }
        } catch (error) {
            console.error("Error in handleFeed:", error);
            showToast('Error feeding pet', 'error');
        }
    };

    const handlePet = async () => {
        if (petState.petCooldown > 0) {
            return;
        }

        try {
            const upgrades = await getPetUpgrades();
            const baseAmount = 15;
            const bonusAmount = calculateHappinessBonus(upgrades, baseAmount);

            setPetState(prev => ({
                ...prev,
                happiness: validateStats(prev.happiness + bonusAmount),
                lastPetted: Date.now(),
                currentAnimation: 'happy',
                petCooldown: 2 // 2 second cooldown
            }));

            setTimeout(() => {
                setPetState(prev => ({
                    ...prev,
                    currentAnimation: 'idle'
                }));
            }, 3000);

            if (petState.happiness < 85) {
                const result = await addCoins(3);
                if (result.success && result.newBalance !== undefined) {
                    setCurrency(result.newBalance);
                    showToast(`Earned 3 coins for petting your fox! Total: ${Math.floor(result.newBalance)}`);
                } else if (result.error) {
                    showToast(`Error earning coins: ${result.error}`, 'error');
                }
            }
        } catch (error) {
            console.error("Error in handlePet:", error);
            showToast('Error petting pet', 'error');
        }
    };

    const handleSleep = async () => {
        const now = Date.now();
        
        // Don't allow putting pet to sleep if energy > 80%
        if (!petState.isSleeping && petState.energy > 80) {
            showToast("Your pet is not tired right now", 'info');
            return;
        }
        
        // Check minimum sleep time only when manually waking
        if (petState.isSleeping) {
            const minutesSlept = (now - petState.lastWakeTime) / (1000 * 60);
            if (minutesSlept < 0.5 && petState.energy < 100) {
                showToast("Your pet needs a little bit of sleep!", 'info');
                return;
            }
        }
        
        // Only check cooldown if not auto-waking at 100% energy
        if (petState.sleepCooldown > 0 && (!petState.isSleeping || petState.energy < 100)) {
            showToast("Your pet needs to rest before changing sleep state", 'info');
            return;
        }

        try {
            const wasSleeping = petState.isSleeping;
            const upgrades = await getPetUpgrades();

            setPetState(prev => ({
                ...prev,
                isSleeping: !prev.isSleeping,
                currentAnimation: prev.isSleeping ? 'idle' : 'sleeping',
                sleepCooldown: 300,
                lastWakeTime: !prev.isSleeping ? now : prev.lastWakeTime
            }));

            if (wasSleeping) {
                const minutesSlept = (now - petState.lastWakeTime) / (1000 * 60);
                if (minutesSlept >= 0.5 && petState.energy > 90) {
                    const baseCoins = 10;
                    const bonusCoins = calculateCoinBonus(upgrades, baseCoins);
                    
                    const result = await addCoins(bonusCoins);
                    if (result.success && result.newBalance !== undefined) {
                        setCurrency(result.newBalance);
                        showToast(`Your well-rested pet earned you ${bonusCoins} coins! Total: ${Math.floor(result.newBalance)}`);
                    } else if (result.error) {
                        showToast(`Error earning coins: ${result.error}`, 'error');
                    }
                }
            }
        } catch (error) {
            console.error("Error in handleSleep:", error);
            showToast('Error changing sleep state', 'error');
        }
    };

    // Main app UI - existing code
    return (
        <View style={styles.container}>
            {/* Show login prompt if not logged in */}
            {!isLoggedIn ? (
                <View style={styles.loginPromptContainer}>
                    <Image
                        source={LogoImage}
                        style={styles.logo}
                        resizeMode="contain"
                    />
                    <Text style={styles.loginPromptText}>
                        Please log in to take care of your pet
                    </Text>
                    <TouchableOpacity
                        style={styles.loginButton}
                        onPress={() => router.replace('/login')}
                    >
                        <Text style={styles.loginButtonText}>Go to Login</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <>
                    {/* Render toast message if visible with a key to force re-render */}
                    {toast.visible && (
                        <Toast
                            key={`toast-${toast.id}`}
                            message={toast.message}
                            type={toast.type}
                            onHide={hideToast}
                        />
                    )}

                    {/* Settings button in top left */}
                    <View style={styles.topLeftContainer}>
                        <TouchableOpacity 
                            style={styles.settingsButton}
                            onPress={() => router.push('/profile')}
                        >
                            <IconSymbol name="settings" size={24} color="#333" />
                        </TouchableOpacity>
                    </View>

                    {/* Currency and Shop in top right */}
                    <View style={styles.topRightContainer}>
                        <TouchableOpacity style={styles.currencyDisplay}>
                            <Text style={styles.currencyText}>{Math.floor(currency)} 🪙</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                            style={styles.shopButton}
                            onPress={() => router.push('/shop')}
                        >
                            <IconSymbol name="coin" size={24} color="#333" />
                        </TouchableOpacity>
                    </View>

                    <AnimatedBackground weatherType="sunny" />

                    <View style={styles.headerContainer}>
                        <Image
                            source={LogoImage}
                            style={styles.logo}
                            resizeMode="contain"
                        />
                        <Text style={styles.subheader}>Take care of your virtual pet!</Text>

                        <View style={styles.stageInfo}>
                            <Text style={styles.stageText}>
                                {petState.stage === 'egg' ? 'Egg Stage' :
                                    petState.stage === 'baby' ? 'Baby Fox' :
                                        petState.stage === 'child' ? 'Child Fox' :
                                            petState.stage === 'teenager' ? 'Teen Fox' : 'Adult Fox'}
                            </Text>
                            <Text style={styles.ageText}>Age: {Math.floor(petState.age * 10) / 10}</Text>
                        </View>
                    </View>

                    <View style={styles.petContainer}>
                        <View style={styles.petDisplay}>
                            <FoxPet
                                stage={petState.stage}
                                animation={petState.currentAnimation}
                                frame={currentFrame}
                                size={160}
                                verticalOffset={0}
                                eggHorizontalOffset={0}
                                eggVerticalOffset={60}
                                babyHorizontalOffset={0}
                                babyVerticalOffset={50}
                                childHorizontalOffset={0}
                                childVerticalOffset={65}
                                teenagerHorizontalOffset={0}
                                teenagerVerticalOffset={50}
                                adultHorizontalOffset={0}
                                adultVerticalOffset={53}
                            />
                        </View>
                    </View>

                    {/* Pet activation button - show only if pet is not activated */}
                    {!petState.isActivated && (
                        <View style={styles.activationContainer}>
                            <Text style={styles.activationText}>
                                Your pet egg is dormant. Tap the button below to start your journey!
                            </Text>
                            <TouchableOpacity
                                style={styles.activationButton}
                                onPress={activatePet}
                            >
                                <Text style={styles.activationButtonText}>Start Your Pet Journey</Text>
                            </TouchableOpacity>
                        </View>
                    )}

                    {/* Basic status display - only show if pet is activated */}
                    {petState.isActivated && (
                        <StatusSystem
                            hunger={petState.hunger}
                            happiness={petState.happiness}
                            energy={petState.energy}
                        />
                    )}

                    {/* Basic controls, only show if pet is activated */}
                    {petState.isActivated && (
                        <View style={styles.buttonContainer}>
                            <TouchableOpacity style={styles.button} onPress={handleFeed}>
                                <Text style={styles.buttonText}>Feed</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.button} onPress={handlePet}>
                                <Text style={styles.buttonText}>Pet</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.button} onPress={handleSleep}>
                                <Text style={styles.buttonText}>
                                    {petState.isSleeping ? 'Wake Up' : 'Sleep'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </>
            )}
        </View>
    );
}