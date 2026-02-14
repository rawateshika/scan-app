import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  Alert,
  Linking,
} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useNavigation} from '@react-navigation/native';
import {Theme} from '../constants/theme';
import {AuthService} from '../services/auth';
import {StorageService} from '../services/storage';

interface SidebarProps {
  visible: boolean;
  onClose: () => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({visible, onClose, onLogout}) => {
  const navigation = useNavigation<any>();
  const [guard, setGuard] = React.useState<any>(null);

  React.useEffect(() => {
    if (visible) {
      loadGuardInfo();
    }
  }, [visible]);

  const loadGuardInfo = async () => {
    try {
      const currentGuard = await StorageService.getGuard();
      setGuard(currentGuard);
    } catch (error) {
      console.error('Error loading guard info:', error);
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await AuthService.logout();
          onClose();
          onLogout();
        },
      },
    ]);
  };

  const handleCustomerService = () => {
    Alert.alert(
      'Customer Service',
      'How would you like to contact us?',
      [
        {
          text: 'Call',
          onPress: () => {
            Linking.openURL('tel:+1234567890');
          },
        },
        {
          text: 'Email',
          onPress: () => {
            Linking.openURL('mailto:support@gatekeeper.ai');
          },
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ],
      {cancelable: true}
    );
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}>
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />
        <View style={styles.sidebar}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerContent}>
              <View style={styles.avatar}>
                <Ionicons name="person" size={32} color={Theme.colors.primary} />
              </View>
              <View style={styles.headerText}>
                <Text style={styles.guardName}>{guard?.name || 'Security Guard'}</Text>
                <Text style={styles.guardId}>ID: {guard?.id || 'N/A'}</Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={Theme.colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Navigation Items */}
            <View style={styles.section}>
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => {
                  onClose();
                  navigation.navigate('MainTabs', {screen: 'Entry'});
                }}>
                <Ionicons name="home-outline" size={22} color={Theme.colors.textPrimary} />
                <Text style={styles.menuItemText}>Dashboard</Text>
                <Ionicons name="chevron-forward" size={20} color={Theme.colors.textTertiary} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => {
                  onClose();
                  navigation.navigate('MainTabs', {screen: 'History'});
                }}>
                <Ionicons name="time-outline" size={22} color={Theme.colors.textPrimary} />
                <Text style={styles.menuItemText}>History</Text>
                <Ionicons name="chevron-forward" size={20} color={Theme.colors.textTertiary} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => {
                  onClose();
                  navigation.navigate('MainTabs', {screen: 'Profile'});
                }}>
                <Ionicons name="person-outline" size={22} color={Theme.colors.textPrimary} />
                <Text style={styles.menuItemText}>Profile</Text>
                <Ionicons name="chevron-forward" size={20} color={Theme.colors.textTertiary} />
              </TouchableOpacity>
            </View>

            {/* Support Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Support</Text>
              <TouchableOpacity style={styles.menuItem} onPress={handleCustomerService}>
                <Ionicons name="headset-outline" size={22} color={Theme.colors.primary} />
                <Text style={[styles.menuItemText, styles.customerServiceText]}>
                  Customer Service
                </Text>
                <Ionicons name="chevron-forward" size={20} color={Theme.colors.textTertiary} />
              </TouchableOpacity>

              <TouchableOpacity style={styles.menuItem} onPress={onClose}>
                <Ionicons name="help-circle-outline" size={22} color={Theme.colors.textPrimary} />
                <Text style={styles.menuItemText}>Help & FAQ</Text>
                <Ionicons name="chevron-forward" size={20} color={Theme.colors.textTertiary} />
              </TouchableOpacity>

              <TouchableOpacity style={styles.menuItem} onPress={onClose}>
                <Ionicons name="document-text-outline" size={22} color={Theme.colors.textPrimary} />
                <Text style={styles.menuItemText}>Terms & Privacy</Text>
                <Ionicons name="chevron-forward" size={20} color={Theme.colors.textTertiary} />
              </TouchableOpacity>
            </View>

            {/* Logout Section */}
            <View style={styles.section}>
              <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                <Ionicons name="log-out-outline" size={22} color={Theme.colors.error} />
                <Text style={styles.logoutText}>Logout</Text>
              </TouchableOpacity>
            </View>

            {/* Version Info */}
            <View style={styles.footer}>
              <Text style={styles.versionText}>v1.2.0</Text>
              <Text style={styles.footerText}>GateKeeper AI</Text>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: 'row',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  sidebar: {
    width: 320,
    backgroundColor: Theme.colors.surface,
    ...Theme.shadows.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Theme.spacing.lg,
    paddingTop: 60,
    paddingBottom: Theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.borderLight,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: Theme.borderRadius.full,
    backgroundColor: Theme.colors.infoLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Theme.spacing.md,
  },
  headerText: {
    flex: 1,
  },
  guardName: {
    fontSize: Theme.typography.fontSize.lg,
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.textPrimary,
    marginBottom: 4,
  },
  guardId: {
    fontSize: Theme.typography.fontSize.sm,
    fontWeight: Theme.typography.fontWeight.regular,
    color: Theme.colors.textSecondary,
  },
  closeButton: {
    padding: Theme.spacing.xs,
  },
  content: {
    flex: 1,
  },
  section: {
    paddingVertical: Theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.borderLight,
  },
  sectionTitle: {
    fontSize: Theme.typography.fontSize.xs,
    fontWeight: Theme.typography.fontWeight.semibold,
    color: Theme.colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingHorizontal: Theme.spacing.lg,
    marginBottom: Theme.spacing.sm,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Theme.spacing.lg,
    paddingVertical: Theme.spacing.md,
    backgroundColor: Theme.colors.surface,
  },
  menuItemText: {
    flex: 1,
    fontSize: Theme.typography.fontSize.md,
    fontWeight: Theme.typography.fontWeight.regular,
    color: Theme.colors.textPrimary,
    marginLeft: Theme.spacing.md,
  },
  customerServiceText: {
    color: Theme.colors.primary,
    fontWeight: Theme.typography.fontWeight.semibold,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Theme.spacing.lg,
    paddingVertical: Theme.spacing.md,
    marginHorizontal: Theme.spacing.lg,
    marginVertical: Theme.spacing.md,
    backgroundColor: Theme.colors.errorLight,
    borderRadius: Theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.error,
  },
  logoutText: {
    fontSize: Theme.typography.fontSize.md,
    fontWeight: Theme.typography.fontWeight.semibold,
    color: Theme.colors.error,
    marginLeft: Theme.spacing.md,
  },
  footer: {
    padding: Theme.spacing.lg,
    alignItems: 'center',
    marginTop: Theme.spacing.lg,
  },
  versionText: {
    fontSize: Theme.typography.fontSize.xs,
    fontWeight: Theme.typography.fontWeight.regular,
    color: Theme.colors.textTertiary,
    marginBottom: 4,
  },
  footerText: {
    fontSize: Theme.typography.fontSize.sm,
    fontWeight: Theme.typography.fontWeight.medium,
    color: Theme.colors.textSecondary,
  },
});
