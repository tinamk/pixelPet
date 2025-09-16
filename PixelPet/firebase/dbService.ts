import { db, auth } from './firebaseConfig';
import {
  doc, setDoc, getDoc, updateDoc,
  collection, addDoc, serverTimestamp,
  DocumentReference, DocumentData, Timestamp
} from 'firebase/firestore';

// Define interfaces for our data structures
interface PetData {
  name: string;
  hunger: number;
  happiness: number;
  energy: number;
  stage: 'egg' | 'baby' | 'child' | 'teenager' | 'adult';
  age: number;
  lastFed: number;
  lastPetted: number;
  isSleeping: boolean;
  lastInteraction: Timestamp | null;
  upgrades: Upgrades;
  lastActiveTime: number;
  lastWakeTime: number;
  [key: string]: any; // Allow for additional fields
}

interface CurrencyData {
  coins: number;
}

interface UserData {
  displayName: string;
  email: string;
  createdAt: Timestamp | null;
}

interface PetUpdates {
  hunger?: number;
  happiness?: number;
  energy?: number;
  name?: string;
  [key: string]: any; // Allow for additional updates
}

// Interface for upgrades
export interface Upgrades {
  extraFood: boolean;
  betterToys: boolean;
  luxuryBed: boolean;
  premiumTreats: boolean;
  goldenCollar: boolean;
}

// Get current user ID
const getCurrentUserId = (): string | null => {
  const user = auth.currentUser;
  return user ? user.uid : null;
};

// Create a new user in the database
export const createUser = async (displayName: string, email: string): Promise<string | null> => {
  const userId = getCurrentUserId();
  if (!userId) return null;

  try {
    // Create user profile
    await setDoc(doc(db, 'users', userId), {
      displayName,
      email,
      createdAt: serverTimestamp()
    } as UserData);

    // Initialize pet with default values
    await setDoc(doc(db, 'users', userId, 'pet', 'primary'), {
      name: 'PixelPet',
      hunger: 100,
      happiness: 100,
      energy: 100,
      lastInteraction: serverTimestamp(),
      upgrades: {
        extraFood: false,
        betterToys: false,
        luxuryBed: false,
        premiumTreats: false,
        goldenCollar: false
      }
    } as PetData);

    // Initialize currency
    await setDoc(doc(db, 'users', userId, 'currency', 'balance'), {
      coins: 1000 // Start with 1000 coins for better testing
    } as CurrencyData);
    
    // Initialize owned items
    await setDoc(doc(db, 'users', userId, 'shop', 'inventory'), {
      ownedItems: []
    });

    return userId;
  } catch (error) {
    console.error('Error creating user:', error);
    return null;
  }
};

// Get pet data
export const getPetData = async (): Promise<PetData | null> => {
  const userId = getCurrentUserId();
  if (!userId) return null;

  try {
    const petDoc = await getDoc(doc(db, 'users', userId, 'pet', 'primary'));
    if (petDoc.exists()) {
      return petDoc.data() as PetData;
    }
    return null;
  } catch (error) {
    console.error('Error getting pet data:', error);
    return null;
  }
};

// Update pet stats with improved error handling and validation
export const updatePetStats = async (updates: PetUpdates): Promise<{ success: boolean; error?: string }> => {
  const userId = getCurrentUserId();
  if (!userId) return { success: false, error: 'User not authenticated' };

  try {
    const petRef = doc(db, 'users', userId, 'pet', 'primary');
    
    // Validate numeric updates
    const validatedUpdates = { ...updates };
    if ('hunger' in updates) validatedUpdates.hunger = Math.min(100, Math.max(0, updates.hunger));
    if ('happiness' in updates) validatedUpdates.happiness = Math.min(100, Math.max(0, updates.happiness));
    if ('energy' in updates) validatedUpdates.energy = Math.min(100, Math.max(0, updates.energy));

    const updatesWithTimestamp = {
      ...validatedUpdates,
      lastInteraction: serverTimestamp()
    };

    await updateDoc(petRef, updatesWithTimestamp);
    return { success: true };
  } catch (error) {
    console.error('Error updating pet stats:', error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

// Feed pet
export const feedPet = async (): Promise<boolean> => {
  try {
    const petData = await getPetData();
    if (!petData) return false;

    const newHunger = Math.min(100, petData.hunger + 10);
    return updatePetStats({ hunger: newHunger });
  } catch (error) {
    console.error('Error feeding pet:', error);
    return false;
  }
};

// Pet the pet (increase happiness)
export const petPet = async (): Promise<boolean> => {
  try {
    const petData = await getPetData();
    if (!petData) return false;

    const newHappiness = Math.min(100, petData.happiness + 10);
    return updatePetStats({ happiness: newHappiness });
  } catch (error) {
    console.error('Error petting pet:', error);
    return false;
  }
};

// Put pet to sleep (increase energy)
export const sleepPet = async (): Promise<boolean> => {
  try {
    const petData = await getPetData();
    if (!petData) return false;

    const newEnergy = Math.min(100, petData.energy + 20);
    return updatePetStats({ energy: newEnergy });
  } catch (error) {
    console.error('Error putting pet to sleep:', error);
    return false;
  }
};

// Get user's coin balance
export const getCoinBalance = async (): Promise<number> => {
  const userId = getCurrentUserId();
  if (!userId) return 0;

  try {
    const currencyDoc = await getDoc(doc(db, 'users', userId, 'currency', 'balance'));
    if (currencyDoc.exists()) {
      // Ensure we return an integer value
      return Math.floor(currencyDoc.data().coins || 0);
    }
    return 0;
  } catch (error) {
    console.error('Error getting coin balance:', error);
    return 0;
  }
};

// Update user's coin balance
export const updateCoinBalance = async (newBalance: number): Promise<boolean> => {
  const userId = getCurrentUserId();
  if (!userId) return false;

  try {
    const currencyRef = doc(db, 'users', userId, 'currency', 'balance');
    await updateDoc(currencyRef, { coins: newBalance });
    return true;
  } catch (error) {
    console.error('Error updating coin balance:', error);
    return false;
  }
};

// Add coins with improved error handling and validation
export const addCoins = async (amount: number): Promise<{ success: boolean; error?: string; newBalance?: number }> => {
  const userId = getCurrentUserId();
  if (!userId) return { success: false, error: 'User not authenticated' };
  
  try {
    // Validate amount
    if (amount < 0) return { success: false, error: 'Invalid coin amount' };
    const coinsToAdd = Math.floor(amount);
    
    // Get current balance
    const currentBalance = await getCoinBalance();
    if (currentBalance === null) return { success: false, error: 'Failed to get current balance' };
    
    const newBalance = Math.floor(currentBalance + coinsToAdd);
    
    // Update the balance in the database
    const currencyRef = doc(db, 'users', userId, 'currency', 'balance');
    await updateDoc(currencyRef, { coins: newBalance });
    
    // Log the transaction
    await addDoc(collection(db, 'users', userId, 'transactions'), {
      type: 'earnings',
      amount: coinsToAdd,
      newBalance: newBalance,
      timestamp: serverTimestamp()
    });
    
    console.log(`Added ${coinsToAdd} coins. New balance: ${newBalance}`);
    return { success: true, newBalance };
  } catch (error) {
    console.error('Error adding coins:', error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

// Get user's owned items
export const getOwnedItems = async (): Promise<string[]> => {
  const userId = getCurrentUserId();
  if (!userId) return [];

  try {
    const inventoryDoc = await getDoc(doc(db, 'users', userId, 'shop', 'inventory'));
    if (inventoryDoc.exists()) {
      return inventoryDoc.data().ownedItems || [];
    }
    return [];
  } catch (error) {
    console.error('Error getting owned items:', error);
    return [];
  }
};

// Add item to user's inventory
export const addItemToInventory = async (itemName: string): Promise<boolean> => {
  const userId = getCurrentUserId();
  if (!userId) return false;

  try {
    // Check if user already owns this item
    const ownedItems = await getOwnedItems();
    if (ownedItems.includes(itemName)) {
      return true; // Already owned
    }

    // Add item to inventory
    const inventoryRef = doc(db, 'users', userId, 'shop', 'inventory');
    await updateDoc(inventoryRef, {
      ownedItems: [...ownedItems, itemName]
    });
    
    return true;
  } catch (error) {
    console.error('Error adding item to inventory:', error);
    return false;
  }
};

// Purchase item
export const purchaseItem = async (itemName: string, price: number): Promise<{success: boolean, message?: string, newBalance?: number}> => {
  const userId = getCurrentUserId();
  if (!userId) return { success: false, message: 'Not logged in' };

  try {
    // Check if user already owns the item
    const ownedItems = await getOwnedItems();
    if (ownedItems.includes(itemName)) {
      return { success: false, message: 'You already own this item' };
    }

    // Check if user has enough coins
    const currentBalance = await getCoinBalance();
    if (currentBalance < price) {
      return { success: false, message: 'Insufficient coins' };
    }

    // Process transaction
    const newBalance = currentBalance - price;
    await updateCoinBalance(newBalance);
    await addItemToInventory(itemName);

    // Log transaction
    await addDoc(collection(db, 'users', userId, 'transactions'), {
      type: 'purchase',
      item: itemName,
      price: price,
      timestamp: serverTimestamp()
    });

    return { 
      success: true, 
      message: 'Purchase successful',
      newBalance
    };
  } catch (error) {
    console.error('Error purchasing item:', error);
    return { success: false, message: 'Error during purchase' };
  }
};

// Get pet upgrades
export const getPetUpgrades = async (): Promise<Upgrades | null> => {
  const userId = getCurrentUserId();
  if (!userId) return null;

  try {
    const petDoc = await getDoc(doc(db, 'users', userId, 'pet', 'primary'));
    if (petDoc.exists()) {
      const petData = petDoc.data() as PetData;
      return petData.upgrades || {
        extraFood: false,
        betterToys: false,
        luxuryBed: false,
        premiumTreats: false,
        goldenCollar: false
      };
    }
    return null;
  } catch (error) {
    console.error('Error getting pet upgrades:', error);
    return null;
  }
};

// Update pet upgrades with improved error handling
export const updatePetUpgrades = async (upgrades: Partial<Upgrades>): Promise<{ success: boolean; error?: string }> => {
  const userId = getCurrentUserId();
  if (!userId) return { success: false, error: 'User not authenticated' };

  try {
    const petRef = doc(db, 'users', userId, 'pet', 'primary');
    const petDoc = await getDoc(petRef);
    
    if (!petDoc.exists()) {
      return { success: false, error: 'Pet document not found' };
    }

    const currentUpgrades = (petDoc.data() as PetData).upgrades || {
      extraFood: false,
      betterToys: false,
      luxuryBed: false,
      premiumTreats: false,
      goldenCollar: false
    };
    
    // Validate upgrade values
    const validatedUpgrades = Object.entries(upgrades).reduce((acc, [key, value]) => {
      if (typeof value === 'boolean') {
        acc[key as keyof Upgrades] = value;
      }
      return acc;
    }, {} as Partial<Upgrades>);
    
    await updateDoc(petRef, {
      upgrades: { ...currentUpgrades, ...validatedUpgrades }
    });
    
    return { success: true };
  } catch (error) {
    console.error('Error updating pet upgrades:', error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

// Update owned items
export const updateOwnedItems = async (items: string[]): Promise<boolean> => {
  const userId = getCurrentUserId();
  if (!userId) return false;

  try {
    const inventoryRef = doc(db, 'users', userId, 'shop', 'inventory');
    await updateDoc(inventoryRef, { ownedItems: items });
    return true;
  } catch (error) {
    console.error('Error updating owned items:', error);
    return false;
  }
};