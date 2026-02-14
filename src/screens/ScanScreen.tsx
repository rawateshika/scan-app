import React, {useState, useRef, useCallback} from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  Animated,
} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useFocusEffect} from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import {GeminiService} from '../services/gemini';
import {VehicleTypeSelector} from '../components/VehicleTypeSelector';
import {VehicleType} from '../types';

interface ScanScreenProps {
  navigation: any;
  onEntrySaved: () => void;
}

export const ScanScreen: React.FC<ScanScreenProps> = ({navigation, onEntrySaved}) => {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [licensePlate, setLicensePlate] = useState('');
  const [vehicleType, setVehicleType] = useState<VehicleType>('Resident');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [isOpeningCamera, setIsOpeningCamera] = useState(true);
  const [showNotification, setShowNotification] = useState(false);
  const cameraOpenedRef = useRef(false);
  const notificationOpacity = useRef(new Animated.Value(0)).current;

  const extractLicensePlate = async (uri: string) => {
    setExtracting(true);
    try {
      const plate = await GeminiService.extractLicensePlate(uri);
      console.log('Successfully extracted license plate:', plate);
      setLicensePlate(plate);
    } catch (error) {
      // Log the full error for debugging
      console.error('License plate extraction error:', error);
      
      // Check if it's a quota error
      const errorMessage = error instanceof Error ? error.message : String(error);
      const isQuotaError = 
        errorMessage.includes('quota') || 
        errorMessage.includes('429') ||
        errorMessage.includes('limit exceeded');
      
      if (isQuotaError) {
        // For quota errors, silently fail and let user enter manually
        // No alert needed - the input field is already visible
        console.warn('License plate extraction unavailable: API quota exceeded. Please enter manually.');
      } else {
        // For other errors, show a helpful message with more details
        const displayMessage = errorMessage.includes('not found') 
          ? 'Could not detect a license plate in the image. Please enter manually.'
          : `Could not extract license plate: ${errorMessage}. Please enter manually.`;
        
        Alert.alert(
          'Extraction Failed',
          displayMessage,
          [
            {
              text: 'OK',
              onPress: () => {
                // Allow manual entry
              },
            },
          ]
        );
      }
    } finally {
      setExtracting(false);
    }
  };

  const handleTakePhoto = useCallback(async () => {
    setIsOpeningCamera(true);
    try {
      // Request camera permissions
      const {status} = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Camera permission is required to scan license plates');
        navigation.goBack();
        return;
      }

      // Launch camera without cropping/editing
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: 'images',
        allowsEditing: false,
        quality: 0.8,
      });

      setIsOpeningCamera(false);
      
      if (!result.canceled && result.assets[0]) {
        const uri = result.assets[0].uri;
        setImageUri(uri);
        // Automatically start extracting license plate
        extractLicensePlate(uri);
      } else {
        // User canceled camera, navigate back
        navigation.goBack();
      }
    } catch (error) {
      setIsOpeningCamera(false);
      console.error('Camera error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to take photo';
      Alert.alert('Error', `Failed to take photo: ${errorMessage}`);
      navigation.goBack();
    }
  }, [navigation]);

  // Automatically open camera when screen is focused
  useFocusEffect(
    useCallback(() => {
      // Only open camera if no image has been captured yet and camera hasn't been opened
      if (!imageUri && !cameraOpenedRef.current) {
        cameraOpenedRef.current = true;
        handleTakePhoto();
      }
      
      // Reset camera opened flag when leaving the screen (only if no image was captured)
      return () => {
        if (!imageUri) {
          cameraOpenedRef.current = false;
        }
      };
    }, [imageUri, handleTakePhoto])
  );

  const showSuccessNotification = () => {
    setShowNotification(true);
    Animated.sequence([
      Animated.timing(notificationOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.delay(2000),
      Animated.timing(notificationOpacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setShowNotification(false);
      onEntrySaved();
      navigation.goBack();
    });
  };

  const handleConfirm = async () => {
    if (!licensePlate.trim()) {
      Alert.alert('Error', 'Please enter a license plate number');
      return;
    }

    setLoading(true);
    try {
      const guard = await (await import('../services/storage')).StorageService.getGuard();
      if (!guard) {
        Alert.alert('Error', 'Please login first');
        navigation.goBack();
        return;
      }

      await (await import('../services/entryService')).EntryService.saveEntry(
        licensePlate,
        vehicleType,
        notes,
        guard.id,
        imageUri || undefined
      );

      setLoading(false);
      showSuccessNotification();
    } catch (error) {
      setLoading(false);
      Alert.alert('Error', 'Failed to save entry');
    }
  };

  return (
    <View style={styles.container}>
      {showNotification && (
        <Animated.View
          style={[
            styles.notificationContainer,
            {
              opacity: notificationOpacity,
              transform: [
                {
                  translateY: notificationOpacity.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-100, 0],
                  }),
                },
              ],
            },
          ]}>
          <View style={styles.notificationContent}>
            <Ionicons name="checkmark-circle" size={24} color="#4caf50" />
            <Text style={styles.notificationText}>Entry saved successfully</Text>
          </View>
        </Animated.View>
      )}
      {!imageUri && !isOpeningCamera ? (
        <View style={styles.cameraPlaceholder}>
          <Ionicons name="camera-outline" size={64} color="#fff" style={styles.placeholderIcon} />
          <Text style={styles.placeholderText}>Ready to scan vehicle</Text>
          <TouchableOpacity style={styles.captureButton} onPress={handleTakePhoto}>
            <Ionicons name="camera" size={24} color="#fff" style={styles.captureButtonIcon} />
            <Text style={styles.captureButtonText}>Capture Vehicle</Text>
          </TouchableOpacity>
        </View>
      ) : imageUri ? (
        <View style={styles.formContainer}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => {
              navigation.goBack();
            }}>
            <Ionicons name="close" size={20} color="#fff" />
          </TouchableOpacity>

          {imageUri && (
            <Image source={{uri: imageUri}} style={styles.previewImage} resizeMode="cover" />
          )}

          <View style={styles.form}>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Vehicle License Number</Text>
              <TextInput
                style={styles.input}
                value={licensePlate}
                onChangeText={setLicensePlate}
                placeholder="Enter license plate"
                placeholderTextColor="#999"
                autoCapitalize="characters"
              />
              {extracting && (
                <View style={styles.extractingContainer}>
                  <ActivityIndicator size="small" color="#2196f3" />
                  <Text style={styles.extractingText}>Extracting plate number...</Text>
                </View>
              )}
            </View>

            <VehicleTypeSelector selectedType={vehicleType} onSelect={setVehicleType} />

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Additional Notes</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={notes}
                onChangeText={setNotes}
                placeholder="E.g., Flat 402, Drop off only..."
                placeholderTextColor="#999"
                multiline
                numberOfLines={3}
              />
            </View>

            <TouchableOpacity
              style={styles.retakeButton}
              onPress={() => {
                setImageUri(null);
                setLicensePlate('');
                setNotes('');
                cameraOpenedRef.current = false;
                setIsOpeningCamera(true);
                // Open camera again for retake
                handleTakePhoto();
              }}>
              <Ionicons name="camera-outline" size={20} color="#2196f3" style={styles.retakeButtonIcon} />
              <Text style={styles.retakeButtonText}>Retake Photo</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.confirmButton, loading && styles.buttonDisabled]}
              onPress={handleConfirm}
              disabled={loading}>
              <Text style={styles.confirmButtonText}>
                {loading ? 'Saving...' : 'Confirm Entry'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  cameraPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
  },
  placeholderIcon: {
    marginBottom: 16,
    opacity: 0.8,
  },
  placeholderText: {
    color: '#fff',
    fontSize: 18,
    marginBottom: 32,
  },
  captureButton: {
    backgroundColor: '#2196f3',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  captureButtonIcon: {
    marginRight: 8,
  },
  captureButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  formContainer: {
    flex: 1,
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: 'auto',
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewImage: {
    width: '100%',
    height: 200,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  form: {
    padding: 20,
  },
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: '#333',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  extractingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  extractingText: {
    marginLeft: 8,
    color: '#2196f3',
    fontSize: 14,
  },
  retakeButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#2196f3',
  },
  retakeButtonIcon: {
    marginRight: 8,
  },
  retakeButtonText: {
    color: '#2196f3',
    fontSize: 16,
    fontWeight: '600',
  },
  confirmButton: {
    backgroundColor: '#2196f3',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  notificationContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    paddingTop: 50,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  notificationContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    minWidth: 250,
  },
  notificationText: {
    marginLeft: 12,
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
});
