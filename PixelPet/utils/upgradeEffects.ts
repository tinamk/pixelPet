import { Upgrades } from '@/firebase/dbService';

// Validation functions
export const validateStats = (value: number): number => {
    if (isNaN(value)) return 0;
    return Math.min(100, Math.max(0, value));
};

// Upgrade effect calculations
export const calculateFeedingBonus = (upgrades: Upgrades | null, baseAmount: number): number => {
    try {
        if (!upgrades) return baseAmount;
        const extraFoodBonus = upgrades.extraFood ? 1.3 : 1;
        const premiumTreatsBonus = upgrades.premiumTreats ? 1.2 : 1;
        return baseAmount * extraFoodBonus * premiumTreatsBonus;
    } catch (error) {
        console.error('Error calculating feeding bonus:', error);
        return baseAmount;
    }
};

export const calculateHappinessBonus = (upgrades: Upgrades | null, baseAmount: number): number => {
    try {
        if (!upgrades) return baseAmount;
        const betterToysBonus = upgrades.betterToys ? 1.25 : 1;
        return baseAmount * betterToysBonus;
    } catch (error) {
        console.error('Error calculating happiness bonus:', error);
        return baseAmount;
    }
};

export const calculateEnergyBonus = (upgrades: Upgrades | null, baseAmount: number): number => {
    try {
        if (!upgrades) return baseAmount;
        const luxuryBedBonus = upgrades.luxuryBed ? 1.25 : 1;
        return baseAmount * luxuryBedBonus;
    } catch (error) {
        console.error('Error calculating energy bonus:', error);
        return baseAmount;
    }
};

export const calculateCoinBonus = (upgrades: Upgrades | null, baseAmount: number): number => {
    try {
        if (!upgrades) return baseAmount;
        const goldenCollarBonus = upgrades.goldenCollar ? 1.25 : 1;
        return baseAmount * goldenCollarBonus;
    } catch (error) {
        console.error('Error calculating coin bonus:', error);
        return baseAmount;
    }
};

export const shouldGetPremiumTreatBonus = (upgrades: Upgrades | null): boolean => {
    try {
        if (!upgrades) return false;
        return upgrades.premiumTreats && Math.random() < 0.2; // 20% chance
    } catch (error) {
        console.error('Error checking premium treat bonus:', error);
        return false;
    }
}; 