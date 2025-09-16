import React from 'react';
import { StyleSheet, Alert, ActivityIndicator, TouchableOpacity, View, Text, Modal, ScrollView } from 'react-native';
import { useState, useEffect } from 'react';
import { getCoinBalance, getOwnedItems, purchaseItem, updateCoinBalance, updateOwnedItems, updatePetUpgrades } from '@/firebase/dbService';
import { auth } from '@/firebase/firebaseConfig';
import { router } from 'expo-router';
import { IconSymbol } from '@/components/ui/IconSymbol';

// Toast message component types
type ToastType = 'success' | 'error' | 'info';
type ToastProps = {
  message: string;
  type: ToastType;
  onClose: () => void;
};

// Toast message component for React Native
const Toast = ({ message, type, onClose }: ToastProps) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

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
      maxWidth: '80%',
      elevation: 3,
      zIndex: 9999,
    }}>
      <Text style={{ color: 'white', fontWeight: 'bold' }}>{message}</Text>
    </View>
  );
};

// Confirm dialog component types
type ConfirmDialogProps = {
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
};

// Confirm dialog component for React Native
const ConfirmDialog = ({ title, message, onConfirm, onCancel }: ConfirmDialogProps) => {
  return (
    <Modal
      transparent={true}
      animationType="fade"
      visible={true}
      onRequestClose={onCancel}
    >
      <View style={{
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
      }}>
        <View style={{
          backgroundColor: 'white',
          padding: 20,
          borderRadius: 10,
          width: '80%',
          maxWidth: 350,
        }}>
          <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 10 }}>{title}</Text>
          <Text style={{ marginBottom: 20 }}>{message}</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 10 }}>
            <TouchableOpacity
              style={{
                padding: 8,
                paddingHorizontal: 16,
                backgroundColor: '#E8E8E8',
                borderRadius: 5,
                marginRight: 10,
              }}
              onPress={onCancel}
            >
              <Text>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                padding: 8,
                paddingHorizontal: 16,
                backgroundColor: '#FFB6C1',
                borderRadius: 5,
              }}
              onPress={onConfirm}
            >
              <Text style={{ fontWeight: 'bold' }}>Buy</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

// Define type for shop items
interface ShopItem {
  name: string;
  description: string;
  price: number;
  owned: boolean;
}

// Shop items database - simulating a collection of items in the shop
const SHOP_ITEMS: ShopItem[] = [
  {
    name: 'Extra Food',
    description: 'Your pet gets more food per feeding',
    price: 1000,
    owned: false,
  },
  {
    name: 'Better Toys',
    description: 'More entertaining toys for your pet',
    price: 2000,
    owned: false,
  },
  {
    name: 'Luxury Bed',
    description: 'A comfy bed for better rest',
    price: 3000,
    owned: false,
  },
  {
    name: 'Premium Treats',
    description: 'Special treats for your pet that boost happiness',
    price: 1500,
    owned: false,
  },
  {
    name: 'Golden Collar',
    description: 'A stylish accessory for your pet',
    price: 5000,
    owned: false,
  },
];

export default function Shop() {
  const [items, setItems] = useState<ShopItem[]>(SHOP_ITEMS);
  const [currency, setCurrency] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [user, setUser] = useState<any>(auth.currentUser);
  const [toast, setToast] = useState<{ visible: boolean; message: string; type: 'success' | 'error' | 'info' }>({
    visible: false,
    message: '',
    type: 'info',
  });
  const [confirmDialog, setConfirmDialog] = useState<{
    visible: boolean;
    item: ShopItem | null;
  }>({
    visible: false,
    item: null,
  });
  
  // Check if user is logged in
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((currentUser: any) => {
      setUser(currentUser);
      if (!currentUser) {
        setLoading(false);
        // Redirect to login if not logged in
        router.replace('/login');
      } else {
        // Load user data if logged in
        fetchUserData();
      }
    });
    
    return () => unsubscribe();
  }, []);

  // Fetch user data when logged in
  const fetchUserData = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      
      // Get coin balance
      const balance = await getCoinBalance();
      setCurrency(balance);
      
      // Get owned items
      const ownedItems = await getOwnedItems();
      
      // Update items state with owned status
      setItems(prevItems => 
        prevItems.map(item => ({
          ...item,
          owned: ownedItems.includes(item.name)
        }))
      );
    } catch (error) {
      console.error('Error fetching shop data:', error);
      showToast('Failed to load shop data', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Show toast message
  const showToast = (message: string, type: ToastType = 'info') => {
    setToast({
      visible: true,
      message,
      type,
    });
  };

  // Hide toast message
  const hideToast = () => {
    setToast(prev => ({ ...prev, visible: false }));
  };

  const handleBuyItem = (item: ShopItem) => {
    if (!user) {
      showToast('Please log in to make purchases.', 'info');
      setTimeout(() => {
        router.push('/login');
      }, 2000);
      return;
    }
    
    if (item.owned) {
      showToast('You already own this item.', 'info');
      return;
    }

    // Sikre at currency er et tall for sammenligningen
    const currentCurrency = typeof currency === 'string' ? parseInt(currency as string, 10) : Math.floor(currency);
    
    if (isNaN(currentCurrency) || currentCurrency < item.price) {
      showToast('Insufficient coins for this purchase.', 'error');
      return;
    }

    // Show confirmation dialog
    setConfirmDialog({
      visible: true,
      item,
    });
  };
  
  // Process the purchase after confirmation
  const processPurchase = async (item: ShopItem) => {
    try {
      const result = await purchaseItem(item.name, item.price);
      
      if (result.success && result.newBalance !== undefined) {
        // Update local state
        setItems(prevItems =>
          prevItems.map(prevItem =>
            prevItem.name === item.name
              ? { ...prevItem, owned: true }
              : prevItem
          )
        );
        setCurrency(result.newBalance);
        showToast(`Successfully purchased ${item.name}!`, 'success');
      } else {
        showToast(result.message || 'Failed to process purchase', 'error');
      }
    } catch (error) {
      console.error('Error processing purchase:', error);
      showToast('Error processing purchase', 'error');
    } finally {
      setConfirmDialog({ visible: false, item: null });
    }
  };

  // Load initial data with error handling
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        // Get current balance
        const coins = await getCoinBalance();
        if (coins !== null) {
          setCurrency(coins);
        } else {
          showToast('Failed to load currency balance', 'error');
        }

        // Get owned items
        const ownedItems = await getOwnedItems();
        
        // Update items with ownership status
        setItems(prevItems =>
          prevItems.map(item => ({
            ...item,
            owned: ownedItems.includes(item.name)
          }))
        );
      } catch (error) {
        console.error('Error loading initial data:', error);
        showToast('Error loading shop data', 'error');
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, []);

  // Render an individual shop item
  const renderShopItem = (item: ShopItem, index: number) => {
    // Sikre at currency er et tall for sammenligningen
    const currentCurrency = typeof currency === 'string' ? parseInt(currency as string, 10) : Math.floor(currency);
    const isDisabled = isNaN(currentCurrency) || currentCurrency < item.price || item.owned;
    
    return (
      <View 
        key={index}
        style={{
          backgroundColor: '#FFF',
          borderRadius: 10,
          padding: 16,
          marginBottom: 16,
          opacity: isDisabled ? 0.7 : 1,
        }}
      >
        <TouchableOpacity 
          style={{width: '100%'}} 
          onPress={() => !isDisabled && handleBuyItem(item)}
          disabled={isDisabled}
        >
          <View style={styles.shopItemContent}>
            <Text style={styles.shopItemName}>{item.name}</Text>
            <Text style={styles.shopItemDescription}>{item.description}</Text>
            <View style={styles.shopItemFooter}>
              <Text style={styles.shopItemPrice}>{item.price} 🪙</Text>
              {item.owned && <Text style={styles.shopItemOwned}>Owned</Text>}
              {!item.owned && isDisabled && currentCurrency < item.price && (
                <Text style={styles.shopItemInsufficient}>Insufficient coins</Text>
              )}
              {!isDisabled && (
                <TouchableOpacity 
                  style={{
                    backgroundColor: '#FFB6C1',
                    padding: 8,
                    paddingHorizontal: 12,
                    borderRadius: 20,
                  }}
                  onPress={(e) => {
                    // This stops the parent's onPress from firing
                    e.stopPropagation();
                    handleBuyItem(item);
                  }}
                  disabled={isDisabled}
                >
                  <Text style={{fontWeight: 'bold', color: '#333'}}>Buy Now</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  // If not logged in
  if (!user) {
    return (
      <View style={styles.container}>
        <TouchableOpacity
          style={{
            position: 'absolute',
            top: 20,
            left: 20,
            backgroundColor: '#0a7ea4',
            width: 44,
            height: 44,
            borderRadius: 22,
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 999,
          }}
          onPress={() => router.push('/')}
        >
          <IconSymbol name="house.fill" size={22} color="#FFFFFF" />
        </TouchableOpacity>
        
        <View style={styles.headerContainer}>
          <Text style={styles.header}>Shop</Text>
          <Text style={styles.subheader}>Buy items for your pet</Text>
        </View>
        
        <View style={styles.notLoggedInContainer}>
          <Text style={styles.statusText}>
            Please log in to access the shop.
          </Text>
          <TouchableOpacity
            style={{
              backgroundColor: '#FFB6C1',
              padding: 12,
              paddingHorizontal: 20,
              borderRadius: 25,
              justifyContent: 'center',
              alignItems: 'center'
            }}
            onPress={() => router.push('/login')}
          >
            <Text style={styles.buttonText}>Go to Login</Text>
          </TouchableOpacity>
        </View>

        {toast.visible && (
          <Toast 
            message={toast.message} 
            type={toast.type} 
            onClose={hideToast} 
          />
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
        <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
        >
            <IconSymbol name="chevron.left.forwardslash.chevron.right" size={24} color="#333" />
        </TouchableOpacity>
      
        <View style={styles.headerContainer}>
            <Text style={styles.header}>Shop</Text>
            <Text style={styles.subheader}>Buy items for your pet</Text>
        </View>
      
        <View style={styles.currencyContainer}>
            <Text style={styles.currencyText}>{Math.floor(currency)} 🪙</Text>
        </View>
        
        {loading ? (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#FFB6C1" />
                <Text style={styles.statusText}>Loading shop data...</Text>
            </View>
        ) : (
            <ScrollView 
                style={{ width: '100%' }}
                contentContainerStyle={{ paddingBottom: 20 }}
                showsVerticalScrollIndicator={true}
            >
                <View style={{ 
                    width: '100%', 
                    marginTop: 20
                }}>
                    {items.map(renderShopItem)}
                </View>
            </ScrollView>
        )}

        {toast.visible && (
            <Toast 
                message={toast.message} 
                type={toast.type} 
                onClose={hideToast} 
            />
        )}

        {confirmDialog.visible && confirmDialog.item && (
            <ConfirmDialog
                title="Confirm Purchase"
                message={`Are you sure you want to buy ${confirmDialog.item.name} for ${confirmDialog.item.price} coins?`}
                onConfirm={() => {
                    if (confirmDialog.item) {
                        processPurchase(confirmDialog.item);
                    }
                    setConfirmDialog({ visible: false, item: null });
                }}
                onCancel={() => setConfirmDialog({ visible: false, item: null })}
            />
        )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E8E8E8',
    alignItems: 'center',
    justifyContent: 'flex-start',
    padding: 20,
  },
  headerContainer: {
    alignItems: 'center',
    marginTop: 40,
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  subheader: {
    fontSize: 16,
    color: '#666',
    marginTop: 5,
  },
  currencyContainer: {
    marginTop: 20,
    backgroundColor: '#FFD700',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  currencyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  shopItemsContainer: {
    width: '100%',
    marginTop: 20,
    flex: 1,
  },
  shopItem: {
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
  },
  shopItemDisabled: {
    opacity: 0.7,
  },
  shopItemContent: {
    width: '100%',
  },
  shopItemName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  shopItemDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  shopItemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  shopItemPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  shopItemOwned: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '500',
  },
  shopItemInsufficient: {
    fontSize: 14,
    color: '#F44336',
    fontWeight: '500',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  notLoggedInContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
  },
  buttonText: {
    color: 'black',
    fontSize: 16,
    fontWeight: 'bold',
  },
  backButton: {
    position: 'absolute',
    top: 20,
    left: 20,
    backgroundColor: '#f5f5f5',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
});