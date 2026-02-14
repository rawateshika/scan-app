import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useFocusEffect} from '@react-navigation/native';
import {EntryService} from '../services/entryService';
import {VehicleEntry, VehicleType} from '../types';
import {Theme} from '../constants/theme';
import {useSidebar} from '../contexts/SidebarContext';

export const HistoryScreen: React.FC = () => {
  const {openSidebar} = useSidebar();
  const [entries, setEntries] = useState<VehicleEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<VehicleType | undefined>();
  const [refreshing, setRefreshing] = useState(false);

  const loadEntries = async () => {
    try {
      let results: VehicleEntry[];
      if (searchQuery.trim()) {
        results = await EntryService.searchEntries(searchQuery, selectedType);
      } else {
        const allEntries = await (await import('../services/storage')).StorageService.getEntries();
        results = selectedType
          ? allEntries.filter((e) => e.vehicleType === selectedType)
          : allEntries;
      }
      results.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      setEntries(results);
    } catch (error) {
      console.error('Error loading entries:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadEntries();
    }, [searchQuery, selectedType])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadEntries();
    setRefreshing(false);
  };

  const handleSearch = () => {
    loadEntries();
  };

  const handleExport = () => {
    alert('Export feature coming soon!');
  };

  const vehicleTypes: VehicleType[] = [
    'Resident',
    'Guest',
    'Delivery',
    'Taxi/Cab',
    'Staff/Maid',
    'Other',
  ];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>GateKeeper</Text>
          <Text style={styles.headerSubtitle}>Society Security</Text>
        </View>
        <TouchableOpacity onPress={openSidebar}>
          <Ionicons name="menu" size={28} color="#333" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>Entry History</Text>
          <TouchableOpacity style={styles.exportButton} onPress={handleExport}>
            <Ionicons name="download-outline" size={16} color="#1a73e8" style={styles.exportIcon} />
            <Text style={styles.exportText}>Export</Text>
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#999" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search plate or type..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
          />
          <TouchableOpacity>
            <Ionicons name="calendar-outline" size={20} color="#999" />
          </TouchableOpacity>
        </View>

        {/* Filter Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
          <TouchableOpacity
            style={[styles.filterChip, !selectedType && styles.filterChipActive]}
            onPress={() => setSelectedType(undefined)}>
            <Text style={[styles.filterText, !selectedType && styles.filterTextActive]}>All</Text>
          </TouchableOpacity>
          {vehicleTypes.map((type) => (
            <TouchableOpacity
              key={type}
              style={[styles.filterChip, selectedType === type && styles.filterChipActive]}
              onPress={() => setSelectedType(type)}>
              <Text style={[styles.filterText, selectedType === type && styles.filterTextActive]}>
                {type}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Entries List */}
        {entries.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="search-outline" size={64} color="#999" style={styles.emptyIcon} />
            <Text style={styles.emptyText}>No matching vehicles found.</Text>
          </View>
        ) : (
          <View style={styles.entriesList}>
            {entries.map((entry) => (
              <View key={entry.id} style={styles.entryCard}>
                <View style={styles.entryHeader}>
                  <Text style={styles.entryPlate}>{entry.licensePlate}</Text>
                  <View style={styles.entryBadges}>
                    <View
                      style={[
                        styles.badge,
                        entry.vehicleType === 'Resident' && styles.badgeResident,
                        entry.vehicleType === 'Guest' && styles.badgeGuest,
                        entry.vehicleType === 'Delivery' && styles.badgeDelivery,
                      ]}>
                      <Text style={styles.badgeText}>{entry.vehicleType}</Text>
                    </View>
                    {entry.isRegularVisitor && (
                      <View style={styles.badgeRegular}>
                        <Text style={styles.badgeTextRegular}>Regular</Text>
                      </View>
                    )}
                  </View>
                </View>
                {entry.notes && (
                  <Text style={styles.entryNotes}>{entry.notes}</Text>
                )}
                <Text style={styles.entryTime}>
                  {new Date(entry.timestamp).toLocaleString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Theme.spacing.lg,
    paddingTop: 60,
    paddingBottom: Theme.spacing.md,
    backgroundColor: Theme.colors.surface,
    ...Theme.shadows.sm,
  },
  headerTitle: {
    fontSize: Theme.typography.fontSize['3xl'],
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.textPrimary,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: Theme.typography.fontSize.base,
    fontWeight: Theme.typography.fontWeight.regular,
    color: Theme.colors.textSecondary,
    marginTop: 4,
    letterSpacing: 0.2,
  },
  content: {
    flex: 1,
  },
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Theme.spacing.lg,
    marginTop: Theme.spacing.lg,
    marginBottom: Theme.spacing.lg,
  },
  title: {
    fontSize: Theme.typography.fontSize['3xl'],
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.textPrimary,
    letterSpacing: -0.5,
  },
  exportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Theme.colors.infoLight,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
    borderRadius: Theme.borderRadius.md,
    ...Theme.shadows.sm,
  },
  exportIcon: {
    marginRight: Theme.spacing.xs,
  },
  exportText: {
    color: Theme.colors.primary,
    fontSize: Theme.typography.fontSize.base,
    fontWeight: Theme.typography.fontWeight.semibold,
    letterSpacing: 0.2,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.lg,
    paddingHorizontal: Theme.spacing.lg,
    marginHorizontal: Theme.spacing.lg,
    marginBottom: Theme.spacing.lg,
    borderWidth: 1.5,
    borderColor: Theme.colors.border,
    ...Theme.shadows.sm,
  },
  searchIcon: {
    marginRight: Theme.spacing.md,
  },
  searchInput: {
    flex: 1,
    fontSize: Theme.typography.fontSize.md,
    fontWeight: Theme.typography.fontWeight.regular,
    color: Theme.colors.textPrimary,
    paddingVertical: Theme.spacing.md,
    letterSpacing: 0.2,
  },
  filterContainer: {
    paddingHorizontal: Theme.spacing.lg,
    marginBottom: Theme.spacing.lg,
  },
  filterChip: {
    paddingHorizontal: Theme.spacing.lg,
    paddingVertical: Theme.spacing.sm,
    borderRadius: Theme.borderRadius.full,
    backgroundColor: Theme.colors.surface,
    marginRight: Theme.spacing.sm,
    borderWidth: 1.5,
    borderColor: Theme.colors.border,
    ...Theme.shadows.sm,
  },
  filterChipActive: {
    backgroundColor: Theme.colors.primary,
    borderColor: Theme.colors.primaryDark,
  },
  filterText: {
    color: Theme.colors.textSecondary,
    fontSize: Theme.typography.fontSize.base,
    fontWeight: Theme.typography.fontWeight.semibold,
    letterSpacing: 0.2,
  },
  filterTextActive: {
    color: '#fff',
  },
  emptyState: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing['3xl'],
    alignItems: 'center',
    marginHorizontal: Theme.spacing.lg,
    borderWidth: 2,
    borderColor: Theme.colors.borderLight,
    borderStyle: 'dashed',
    ...Theme.shadows.sm,
  },
  emptyIcon: {
    marginBottom: Theme.spacing.lg,
    opacity: 0.3,
  },
  emptyText: {
    color: Theme.colors.textSecondary,
    fontSize: Theme.typography.fontSize.md,
    fontWeight: Theme.typography.fontWeight.regular,
    letterSpacing: 0.2,
  },
  entriesList: {
    paddingHorizontal: Theme.spacing.lg,
    paddingBottom: Theme.spacing.xl,
  },
  entryCard: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.lg,
    marginBottom: Theme.spacing.md,
    ...Theme.shadows.md,
    borderWidth: 1,
    borderColor: Theme.colors.borderLight,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Theme.spacing.sm,
  },
  entryPlate: {
    fontSize: Theme.typography.fontSize.xl,
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.textPrimary,
    letterSpacing: 0.3,
  },
  entryBadges: {
    flexDirection: 'row',
    gap: Theme.spacing.sm,
  },
  badge: {
    paddingHorizontal: Theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: Theme.borderRadius.sm,
    backgroundColor: Theme.colors.borderLight,
  },
  badgeResident: {
    backgroundColor: Theme.colors.successLight,
  },
  badgeGuest: {
    backgroundColor: Theme.colors.infoLight,
  },
  badgeDelivery: {
    backgroundColor: Theme.colors.warningLight,
  },
  badgeRegular: {
    paddingHorizontal: Theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: Theme.borderRadius.sm,
    backgroundColor: '#f3e5f5',
  },
  badgeText: {
    fontSize: Theme.typography.fontSize.xs,
    fontWeight: Theme.typography.fontWeight.semibold,
    color: Theme.colors.textSecondary,
    letterSpacing: 0.3,
  },
  badgeTextRegular: {
    fontSize: Theme.typography.fontSize.xs,
    fontWeight: Theme.typography.fontWeight.semibold,
    color: '#9c27b0',
    letterSpacing: 0.3,
  },
  entryNotes: {
    fontSize: Theme.typography.fontSize.base,
    fontWeight: Theme.typography.fontWeight.regular,
    color: Theme.colors.textSecondary,
    marginBottom: Theme.spacing.sm,
    letterSpacing: 0.2,
  },
  entryTime: {
    fontSize: Theme.typography.fontSize.sm,
    fontWeight: Theme.typography.fontWeight.regular,
    color: Theme.colors.textTertiary,
    letterSpacing: 0.2,
  },
});
