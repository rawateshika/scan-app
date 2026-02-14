import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TextInput,
  Image,
} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useFocusEffect} from '@react-navigation/native';
import {EntryService} from '../services/entryService';
import {StorageService} from '../services/storage';
import {VehicleEntry} from '../types';
import {Theme} from '../constants/theme';
import {useSidebar} from '../contexts/SidebarContext';

interface DashboardScreenProps {
  navigation: any;
  onScanPress: () => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  navigation,
  onScanPress,
}) => {
  const {openSidebar} = useSidebar();
  const [stats, setStats] = useState({
    totalEntries: 0,
    guests: 0,
    residents: 0,
    deliveries: 0,
    other: 0,
  });
  const [recentEntries, setRecentEntries] = useState<VehicleEntry[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const loadData = async () => {
    try {
      const guard = await StorageService.getGuard();
      const dailyStats = await EntryService.getDailyStats(guard?.id);
      setStats(dailyStats);

      // Get recent entries for today
      const allEntries = await StorageService.getEntries();
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayEntries = allEntries
        .filter((e) => new Date(e.timestamp) >= today)
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 5);
      setRecentEntries(todayEntries);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      loadData();
      return;
    }
    const results = await EntryService.searchEntries(searchQuery);
    setRecentEntries(results.slice(0, 5));
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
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

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={[styles.statCard, styles.statCardPrimary]}>
          <Text style={[styles.statValue, styles.statValuePrimary]}>{stats.totalEntries}</Text>
          <Text style={[styles.statLabel, styles.statLabelPrimary]}>Total Entries</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.guests}</Text>
          <Text style={styles.statLabel}>Guests</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.residents}</Text>
          <Text style={styles.statLabel}>Residents</Text>
        </View>
      </View>

      {/* Action Buttons */}
      <TouchableOpacity style={styles.scanButton} onPress={onScanPress}>
        <Ionicons name="camera" size={28} color="#fff" style={styles.scanButtonIcon} />
        <Text style={styles.scanButtonText}>Scan Vehicle Plate</Text>
      </TouchableOpacity>

      <View style={styles.orContainer}>
        <Text style={styles.orText}>OR</Text>
      </View>

      <TouchableOpacity
        style={styles.manualButton}
        onPress={() => navigation.navigate('ManualEntry')}>
        <Ionicons name="create-outline" size={22} color="#333" style={styles.manualButtonIcon} />
        <Text style={styles.manualButtonText}>Enter Manually</Text>
      </TouchableOpacity>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#999" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search vehicle number..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={handleSearch}
        />
      </View>

      {/* Recent Entries */}
      <View style={styles.recentSection}>
        <View style={styles.recentHeader}>
          <Text style={styles.recentTitle}>Recent Entries</Text>
          <TouchableOpacity onPress={() => navigation.navigate('History')}>
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>

        {recentEntries.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="time-outline" size={48} color="#999" style={styles.emptyIcon} />
            <Text style={styles.emptyText}>No vehicles entered yet today</Text>
          </View>
        ) : (
          <View style={styles.entriesList}>
            {recentEntries.map((entry) => (
              <View key={entry.id} style={styles.entryItem}>
                {entry.imageUri && (
                  <Image source={{uri: entry.imageUri}} style={styles.entryImage} />
                )}
                <View style={styles.entryInfo}>
                  <Text style={styles.entryPlate}>{entry.licensePlate}</Text>
                  <View style={styles.entryBadge}>
                    <Text style={styles.entryBadgeText}>{entry.vehicleType}</Text>
                  </View>
                </View>
                <Text style={styles.entryTime}>
                  {new Date(entry.timestamp).toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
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
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: Theme.spacing.lg,
    gap: Theme.spacing.md,
    marginTop: Theme.spacing.lg,
    marginBottom: Theme.spacing.lg,
  },
  statCard: {
    flex: 1,
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.lg,
    alignItems: 'center',
    ...Theme.shadows.md,
    borderWidth: 1,
    borderColor: Theme.colors.borderLight,
  },
  statCardPrimary: {
    backgroundColor: Theme.colors.primary,
    borderColor: Theme.colors.primaryDark,
  },
  statValue: {
    fontSize: Theme.typography.fontSize['3xl'],
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.textPrimary,
    marginBottom: Theme.spacing.xs,
    letterSpacing: -0.5,
  },
  statValuePrimary: {
    color: '#fff',
  },
  statLabel: {
    fontSize: Theme.typography.fontSize.sm,
    fontWeight: Theme.typography.fontWeight.medium,
    color: Theme.colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statLabelPrimary: {
    color: 'rgba(255, 255, 255, 0.9)',
  },
  scanButton: {
    backgroundColor: Theme.colors.primary,
    borderRadius: Theme.borderRadius.xl,
    paddingVertical: Theme.spacing.lg,
    paddingHorizontal: Theme.spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: Theme.spacing.lg,
    marginBottom: Theme.spacing.md,
    ...Theme.shadows.lg,
  },
  scanButtonIcon: {
    marginRight: Theme.spacing.md,
  },
  scanButtonText: {
    color: '#fff',
    fontSize: Theme.typography.fontSize.lg,
    fontWeight: Theme.typography.fontWeight.semibold,
    letterSpacing: 0.3,
  },
  orContainer: {
    alignItems: 'center',
    marginVertical: Theme.spacing.md,
  },
  orText: {
    color: Theme.colors.textTertiary,
    fontSize: Theme.typography.fontSize.sm,
    fontWeight: Theme.typography.fontWeight.medium,
    letterSpacing: 1,
  },
  manualButton: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.xl,
    paddingVertical: Theme.spacing.md,
    paddingHorizontal: Theme.spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: Theme.spacing.lg,
    marginBottom: Theme.spacing.lg,
    borderWidth: 1.5,
    borderColor: Theme.colors.border,
    ...Theme.shadows.sm,
  },
  manualButtonIcon: {
    marginRight: Theme.spacing.sm,
  },
  manualButtonText: {
    color: Theme.colors.textPrimary,
    fontSize: Theme.typography.fontSize.md,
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
  recentSection: {
    paddingHorizontal: Theme.spacing.lg,
    marginBottom: Theme.spacing.xl,
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Theme.spacing.md,
  },
  recentTitle: {
    fontSize: Theme.typography.fontSize.xl,
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.textPrimary,
    letterSpacing: -0.3,
  },
  viewAllText: {
    color: Theme.colors.primary,
    fontSize: Theme.typography.fontSize.base,
    fontWeight: Theme.typography.fontWeight.semibold,
    letterSpacing: 0.2,
  },
  emptyState: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing['3xl'],
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Theme.colors.borderLight,
    borderStyle: 'dashed',
    ...Theme.shadows.sm,
  },
  emptyIcon: {
    marginBottom: Theme.spacing.md,
    opacity: 0.4,
  },
  emptyText: {
    color: Theme.colors.textSecondary,
    fontSize: Theme.typography.fontSize.base,
    fontWeight: Theme.typography.fontWeight.regular,
    letterSpacing: 0.2,
  },
  entriesList: {
    gap: Theme.spacing.md,
  },
  entryItem: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    ...Theme.shadows.md,
    borderWidth: 1,
    borderColor: Theme.colors.borderLight,
  },
  entryImage: {
    width: 56,
    height: 56,
    borderRadius: Theme.borderRadius.md,
    marginRight: Theme.spacing.md,
  },
  entryInfo: {
    flex: 1,
  },
  entryPlate: {
    fontSize: Theme.typography.fontSize.md,
    fontWeight: Theme.typography.fontWeight.semibold,
    color: Theme.colors.textPrimary,
    marginBottom: Theme.spacing.xs,
    letterSpacing: 0.3,
  },
  entryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Theme.colors.successLight,
    paddingHorizontal: Theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: Theme.borderRadius.sm,
  },
  entryBadgeText: {
    fontSize: Theme.typography.fontSize.xs,
    color: Theme.colors.success,
    fontWeight: Theme.typography.fontWeight.semibold,
    letterSpacing: 0.3,
  },
  entryTime: {
    fontSize: Theme.typography.fontSize.sm,
    color: Theme.colors.textTertiary,
    fontWeight: Theme.typography.fontWeight.regular,
  },
});
