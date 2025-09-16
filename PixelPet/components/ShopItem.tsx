import { StyleSheet, Pressable, View, Text } from 'react-native';
import { IconSymbol } from './ui/IconSymbol';

export type ShopItemData = {
  name: string;
  description: string;
  price: number;
  owned: boolean;
};

type ShopItemProps = ShopItemData & {
  onPress: () => void;
  disabled?: boolean;
};

export function ShopItem({ name, description, price, owned, onPress, disabled = false }: ShopItemProps) {
  return (
    <Pressable 
      onPress={onPress} 
      disabled={disabled || owned}
      style={({ pressed }) => [
        styles.pressable,
        pressed && styles.pressed,
        (disabled || owned) && styles.disabled
      ]}
    >
      <View style={styles.container}>
        <View style={styles.iconContainer}>
          <IconSymbol name="star.fill" size={24} color="#FFD700" />
        </View>
        <View style={styles.contentContainer}>
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.description}>{description}</Text>
          <View style={styles.priceContainer}>
            <Text style={styles.price}>{price} 🪙</Text>
            {owned && <Text style={styles.owned}>Owned</Text>}
            {!owned && disabled && <Text style={styles.insufficient}>Insufficient coins</Text>}
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    marginVertical: 8,
    marginHorizontal: 16,
  },
  pressed: {
    opacity: 0.7,
  },
  disabled: {
    opacity: 0.5,
  },
  container: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  contentContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#333',
  },
  description: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 8,
    color: '#333',
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  price: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  owned: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '500',
  },
  insufficient: {
    fontSize: 14,
    color: '#F44336',
    fontWeight: '500',
  },
}); 