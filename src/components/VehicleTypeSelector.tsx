import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {VehicleType} from '../types';
import {Theme} from '../constants/theme';

interface VehicleTypeSelectorProps {
  selectedType: VehicleType;
  onSelect: (type: VehicleType) => void;
}

const VEHICLE_TYPES: {type: VehicleType; label: string; iconName: keyof typeof Ionicons.glyphMap}[] = [
  {type: 'Resident', label: 'Resident', iconName: 'person'},
  {type: 'Guest', label: 'Guest', iconName: 'car'},
  {type: 'Delivery', label: 'Delivery', iconName: 'cube'},
  {type: 'Taxi/Cab', label: 'Taxi/Cab', iconName: 'car-sport'},
  {type: 'Staff/Maid', label: 'Staff/Maid', iconName: 'time'},
  {type: 'Other', label: 'Other', iconName: 'car-outline'},
];

export const VehicleTypeSelector: React.FC<VehicleTypeSelectorProps> = ({
  selectedType,
  onSelect,
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Vehicle Type</Text>
      <View style={styles.grid}>
        {VEHICLE_TYPES.map((item) => (
          <TouchableOpacity
            key={item.type}
            style={[
              styles.button,
              selectedType === item.type && styles.buttonSelected,
            ]}
            onPress={() => onSelect(item.type)}>
            <Ionicons
              name={item.iconName}
              size={24}
              color={selectedType === item.type ? '#1a73e8' : '#666'}
              style={styles.icon}
            />
            <Text
              style={[
                styles.buttonText,
                selectedType === item.type && styles.buttonTextSelected,
              ]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: Theme.spacing.lg,
  },
  label: {
    fontSize: Theme.typography.fontSize.md,
    fontWeight: Theme.typography.fontWeight.semibold,
    color: Theme.colors.textPrimary,
    marginBottom: Theme.spacing.md,
    letterSpacing: 0.2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Theme.spacing.sm,
  },
  button: {
    flex: 1,
    minWidth: '30%',
    backgroundColor: Theme.colors.background,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Theme.colors.border,
    ...Theme.shadows.sm,
  },
  buttonSelected: {
    backgroundColor: Theme.colors.infoLight,
    borderColor: Theme.colors.primary,
    ...Theme.shadows.md,
  },
  icon: {
    marginBottom: Theme.spacing.xs,
  },
  buttonText: {
    fontSize: Theme.typography.fontSize.xs,
    fontWeight: Theme.typography.fontWeight.semibold,
    color: Theme.colors.textSecondary,
    letterSpacing: 0.3,
  },
  buttonTextSelected: {
    color: Theme.colors.primary,
    fontWeight: Theme.typography.fontWeight.bold,
  },
});
