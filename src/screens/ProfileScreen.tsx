import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useFocusEffect} from '@react-navigation/native';
import {StorageService} from '../services/storage';
import {AuthService} from '../services/auth';
import {Theme} from '../constants/theme';
import {useSidebar} from '../contexts/SidebarContext';

export const ProfileScreen: React.FC<{navigation: any}> = ({navigation}) => {
  const {openSidebar} = useSidebar();
  const [guard, setGuard] = useState<any>(null);
  const [shiftLogs, setShiftLogs] = useState<any[]>([]);

  const loadProfile = async () => {
    try {
      const currentGuard = await StorageService.getGuard();
      setGuard(currentGuard);

      // Mock shift logs - in production, fetch from database
      const logs = [
        {
          date: 'Oct 23, 2023',
          time: '08:00 AM - 08:00 PM',
          duration: '12h',
        },
        {
          date: 'Oct 22, 2023',
          time: '08:00 AM - 08:00 PM',
          duration: '12h',
        },
      ];
      setShiftLogs(logs);
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [])
  );

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await AuthService.logout();
          navigation.reset({
            index: 0,
            routes: [{name: 'Login'}],
          });
        },
      },
    ]);
  };

  if (!guard) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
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

      {/* Profile Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={40} color="#1a73e8" />
        </View>
        <Text style={styles.name}>{guard.name}</Text>
        <Text style={styles.role}>{guard.role || 'Security Guard'}</Text>
        <View style={styles.badges}>
          <View style={styles.activeBadge}>
            <Ionicons name="checkmark-circle" size={16} color="#34a853" style={styles.activeIcon} />
            <Text style={styles.activeText}>Active</Text>
          </View>
          <View style={styles.idBadge}>
            <Text style={styles.idText}>ID: {guard.id}</Text>
          </View>
        </View>
      </View>

      {/* Shift Info */}
      <View style={styles.infoRow}>
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>Current Shift</Text>
          <Ionicons name="time-outline" size={20} color="#666" style={styles.infoIcon} />
          <Text style={styles.infoValue}>08:00 - 20:00</Text>
          <Text style={styles.infoStatus}>On Time</Text>
        </View>
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>Gate Location</Text>
          <Ionicons name="location-outline" size={20} color="#666" style={styles.infoIcon} />
          <Text style={styles.infoValue}>{guard.gateLocation || 'Main Entrance'}</Text>
          <Text style={styles.infoSubtext}>North Wing</Text>
        </View>
      </View>

      {/* Shift Logs */}
      <View style={styles.shiftLogsCard}>
        <View style={styles.shiftLogsHeader}>
          <Ionicons name="shield-checkmark" size={20} color="#333" style={styles.shiftLogsIcon} />
          <Text style={styles.shiftLogsTitle}>Shift Logs</Text>
        </View>
        {shiftLogs.map((log, index) => (
          <View key={index} style={styles.shiftLogItem}>
            <View style={styles.shiftLogInfo}>
              <Text style={styles.shiftLogDate}>{log.date}</Text>
              <Text style={styles.shiftLogTime}>{log.time}</Text>
            </View>
            <View style={styles.shiftLogBadge}>
              <Text style={styles.shiftLogDuration}>{log.duration}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color="#ea4335" style={styles.logoutIcon} />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      {/* Version Info */}
      <Text style={styles.version}>v1.2.0 • GateKeeper AI</Text>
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
  profileCard: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius['2xl'],
    padding: Theme.spacing.xl,
    alignItems: 'center',
    marginHorizontal: Theme.spacing.lg,
    marginTop: Theme.spacing.lg,
    marginBottom: Theme.spacing.lg,
    ...Theme.shadows.lg,
    borderWidth: 1,
    borderColor: Theme.colors.borderLight,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: Theme.borderRadius.full,
    backgroundColor: Theme.colors.infoLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Theme.spacing.lg,
    ...Theme.shadows.md,
  },
  name: {
    fontSize: Theme.typography.fontSize['3xl'],
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.textPrimary,
    marginBottom: Theme.spacing.xs,
    letterSpacing: -0.5,
  },
  role: {
    fontSize: Theme.typography.fontSize.md,
    fontWeight: Theme.typography.fontWeight.regular,
    color: Theme.colors.textSecondary,
    marginBottom: Theme.spacing.lg,
    letterSpacing: 0.2,
  },
  badges: {
    flexDirection: 'row',
    gap: Theme.spacing.sm,
  },
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Theme.colors.successLight,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
    borderRadius: Theme.borderRadius.full,
  },
  activeIcon: {
    marginRight: Theme.spacing.xs,
  },
  activeText: {
    color: Theme.colors.success,
    fontSize: Theme.typography.fontSize.xs,
    fontWeight: Theme.typography.fontWeight.semibold,
    letterSpacing: 0.3,
  },
  idBadge: {
    backgroundColor: Theme.colors.surface,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
    borderRadius: Theme.borderRadius.full,
    borderWidth: 1.5,
    borderColor: Theme.colors.border,
  },
  idText: {
    color: Theme.colors.textSecondary,
    fontSize: Theme.typography.fontSize.xs,
    fontWeight: Theme.typography.fontWeight.semibold,
    letterSpacing: 0.3,
  },
  infoRow: {
    flexDirection: 'row',
    paddingHorizontal: Theme.spacing.lg,
    marginBottom: Theme.spacing.lg,
    gap: Theme.spacing.md,
  },
  infoCard: {
    flex: 1,
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.lg,
    ...Theme.shadows.md,
    borderWidth: 1,
    borderColor: Theme.colors.borderLight,
  },
  infoLabel: {
    fontSize: Theme.typography.fontSize.xs,
    fontWeight: Theme.typography.fontWeight.semibold,
    color: Theme.colors.textSecondary,
    marginBottom: Theme.spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoIcon: {
    marginBottom: Theme.spacing.sm,
  },
  infoValue: {
    fontSize: Theme.typography.fontSize.xl,
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.textPrimary,
    marginBottom: Theme.spacing.xs,
    letterSpacing: -0.3,
  },
  infoStatus: {
    fontSize: Theme.typography.fontSize.xs,
    fontWeight: Theme.typography.fontWeight.semibold,
    color: Theme.colors.success,
    letterSpacing: 0.3,
  },
  infoSubtext: {
    fontSize: Theme.typography.fontSize.xs,
    fontWeight: Theme.typography.fontWeight.regular,
    color: Theme.colors.textTertiary,
    letterSpacing: 0.2,
  },
  shiftLogsCard: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.lg,
    marginHorizontal: Theme.spacing.lg,
    marginBottom: Theme.spacing.lg,
    ...Theme.shadows.md,
    borderWidth: 1,
    borderColor: Theme.colors.borderLight,
  },
  shiftLogsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Theme.spacing.lg,
  },
  shiftLogsIcon: {
    marginRight: Theme.spacing.sm,
  },
  shiftLogsTitle: {
    fontSize: Theme.typography.fontSize.xl,
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.textPrimary,
    letterSpacing: -0.3,
  },
  shiftLogItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.borderLight,
  },
  shiftLogInfo: {
    flex: 1,
  },
  shiftLogDate: {
    fontSize: Theme.typography.fontSize.base,
    fontWeight: Theme.typography.fontWeight.semibold,
    color: Theme.colors.textPrimary,
    marginBottom: Theme.spacing.xs,
    letterSpacing: 0.2,
  },
  shiftLogTime: {
    fontSize: Theme.typography.fontSize.sm,
    fontWeight: Theme.typography.fontWeight.regular,
    color: Theme.colors.textSecondary,
    letterSpacing: 0.2,
  },
  shiftLogBadge: {
    backgroundColor: Theme.colors.borderLight,
    paddingHorizontal: Theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: Theme.borderRadius.sm,
  },
  shiftLogDuration: {
    fontSize: Theme.typography.fontSize.xs,
    fontWeight: Theme.typography.fontWeight.semibold,
    color: Theme.colors.textSecondary,
    letterSpacing: 0.3,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Theme.colors.surface,
    marginHorizontal: Theme.spacing.lg,
    marginBottom: Theme.spacing.lg,
    padding: Theme.spacing.lg,
    borderRadius: Theme.borderRadius.lg,
    borderWidth: 1.5,
    borderColor: Theme.colors.error,
    ...Theme.shadows.sm,
  },
  logoutIcon: {
    marginRight: Theme.spacing.sm,
  },
  logoutText: {
    fontSize: Theme.typography.fontSize.md,
    fontWeight: Theme.typography.fontWeight.semibold,
    color: Theme.colors.error,
    letterSpacing: 0.3,
  },
  version: {
    textAlign: 'center',
    color: Theme.colors.textTertiary,
    fontSize: Theme.typography.fontSize.xs,
    fontWeight: Theme.typography.fontWeight.regular,
    marginBottom: Theme.spacing.xl,
    letterSpacing: 0.3,
  },
});
