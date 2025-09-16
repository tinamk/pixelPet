import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
  Modal,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import {
  updateUserEmail,
  updateUserPassword,
  updateUserProfile,
  deleteUserAccount,
  logoutUser,
  verifyCurrentPassword
} from '../firebase/authService';
import { auth } from '../firebase/firebaseConfig';
import { router } from 'expo-router';
import { User } from 'firebase/auth';
import { IconSymbol } from '@/components/ui/IconSymbol';

export default function Profile() {
  const [user, setUser] = useState<User | null>(null);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [showDeletePassword, setShowDeletePassword] = useState(false);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        setDisplayName(currentUser.displayName || '');
        setEmail(currentUser.email || '');
      }
    });

    return () => unsubscribe();
  }, []);

  if (!user) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Not Logged In</Text>
        <Text style={styles.subheader}>Please log in to view your profile</Text>
        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push('/login')}
        >
          <Text style={styles.buttonText}>Go to Login</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleUpdateProfile = async () => {
    try {
      setLoading(true);
      setErrorMessage('');

      if (displayName !== user.displayName) {
        await updateUserProfile(displayName);
      }

      Alert.alert('Success', 'Profile updated successfully');
    } catch (error: any) {
      setErrorMessage(`Error updating profile: ${error?.message || 'Unknown error occurred'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateEmail = async () => {
    try {
      if (email === user.email) return;

      setLoading(true);
      setErrorMessage('');

      await updateUserEmail(email);
      Alert.alert('Success', 'Email updated successfully. Please verify your new email.');
    } catch (error: any) {
      setErrorMessage(`Error updating email: ${error?.message || 'Unknown error occurred'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async () => {
    try {
      setErrorMessage('');

      // Validate inputs
      if (!currentPassword || !newPassword || !confirmPassword) {
        setErrorMessage('Please fill in all password fields');
        return;
      }

      if (newPassword.length < 6) {
        setErrorMessage('New password must be at least 6 characters long');
        return;
      }

      if (newPassword !== confirmPassword) {
        setErrorMessage('New passwords do not match');
        return;
      }

      setLoading(true);

      // Verify current password first
      const isCurrentPasswordValid = await verifyCurrentPassword(currentPassword);
      if (!isCurrentPasswordValid) {
        setErrorMessage('Current password is incorrect');
        setLoading(false);
        return;
      }

      // Update password
      await updateUserPassword(newPassword);

      // Clear password fields
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');

      Alert.alert('Success', 'Password updated successfully');
    } catch (error: any) {
      setErrorMessage(`Error updating password: ${error?.message || 'Unknown error occurred'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
      router.replace('/login');
    } catch (error: any) {
      setErrorMessage(`Error logging out: ${error?.message || 'Unknown error occurred'}`);
    }
  };

  const confirmDeleteAccount = () => {
    setShowDeleteDialog(true);
  };

  const handleDeleteAccount = async () => {
    if (!deletePassword) {
      setErrorMessage('Password is required to delete account');
      return;
    }

    try {
      setLoading(true);
      const isPasswordValid = await verifyCurrentPassword(deletePassword);
      if (!isPasswordValid) {
        setErrorMessage('Incorrect password');
        setLoading(false);
        return;
      }
      await deleteUserAccount();
      router.replace('/login');
    } catch (error: any) {
      setErrorMessage(`Error deleting account: ${error?.message || 'Unknown error occurred'}`);
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{flex: 1}}
    >
      <ScrollView style={styles.scrollView}>
        <View style={styles.container}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            accessibilityLabel="Go back"
          >
            <IconSymbol name="chevron.left" size={24} color="#333" />
          </TouchableOpacity>

          <Text style={styles.title}>Profile Settings</Text>

          {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Profile Information</Text>

            <View style={styles.currentDisplayName}>
              <Text style={styles.currentDisplayNameLabel}>Current Display Name:</Text>
              <Text style={styles.currentDisplayNameText}>{user.displayName || 'No display name set'}</Text>
            </View>

            <Text style={styles.label}>Change Display Name</Text>
            <TextInput
              style={styles.input}
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="Display Name"
              textContentType="name"
              autoComplete="name"
            />

            <TouchableOpacity
              style={styles.button}
              onPress={handleUpdateProfile}
              disabled={loading || !displayName}
            >
              <Text style={styles.buttonText}>Update Profile</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Email Address</Text>

            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="Email"
              keyboardType="email-address"
              autoCapitalize="none"
              textContentType="emailAddress"
              autoComplete="email"
            />

            <TouchableOpacity
              style={styles.button}
              onPress={handleUpdateEmail}
              disabled={loading || !email || email === user.email}
            >
              <Text style={styles.buttonText}>Update Email</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Change Password</Text>

            <Text style={styles.label}>Current Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                value={currentPassword}
                onChangeText={setCurrentPassword}
                placeholder="Current Password"
                secureTextEntry={!showCurrentPassword}
                autoCapitalize="none"
                textContentType="password"
                autoComplete="password"
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowCurrentPassword(!showCurrentPassword)}
                accessibilityLabel={showCurrentPassword ? "Hide current password" : "Show current password"}
              >
                <IconSymbol
                  name={showCurrentPassword ? "eye.slash" : "eye"}
                  size={24}
                  color="#666"
                />
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>New Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="New Password"
                secureTextEntry={!showNewPassword}
                autoCapitalize="none"
                textContentType="newPassword"
                autoComplete="password-new"
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowNewPassword(!showNewPassword)}
                accessibilityLabel={showNewPassword ? "Hide new password" : "Show new password"}
              >
                <IconSymbol
                  name={showNewPassword ? "eye.slash" : "eye"}
                  size={24}
                  color="#666"
                />
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Confirm New Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Confirm New Password"
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
                textContentType="newPassword"
                autoComplete="password-new"
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                accessibilityLabel={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
              >
                <IconSymbol
                  name={showConfirmPassword ? "eye.slash" : "eye"}
                  size={24}
                  color="#666"
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.button}
              onPress={handleUpdatePassword}
              disabled={loading || !currentPassword || !newPassword || !confirmPassword}
            >
              <Text style={styles.buttonText}>Change Password</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Account</Text>

            <TouchableOpacity
              style={styles.logoutButton}
              onPress={handleLogout}
            >
              <Text style={styles.buttonText}>Logout</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.dangerZone}>
            <Text style={styles.dangerTitle}>Danger Zone</Text>

            <TouchableOpacity
              style={styles.deleteButton}
              onPress={confirmDeleteAccount}
              disabled={loading}
            >
              <Text style={styles.deleteButtonText}>Delete Account</Text>
            </TouchableOpacity>
          </View>

          {/* Delete Account Dialog */}
          {showDeleteDialog && (
            <Modal
              transparent={true}
              visible={showDeleteDialog}
              onRequestClose={() => setShowDeleteDialog(false)}
            >
              <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                  <Text style={styles.modalTitle}>Delete Account</Text>
                  <Text style={styles.modalText}>
                    Please enter your password to confirm account deletion. This action cannot be undone and all your PixelPet data will be lost.
                  </Text>

                  <View style={styles.passwordContainer}>
                    <TextInput
                      style={styles.passwordInput}
                      value={deletePassword}
                      onChangeText={setDeletePassword}
                      placeholder="Enter your password"
                      secureTextEntry={!showDeletePassword}
                      autoCapitalize="none"
                      textContentType="password"
                      autoComplete="password"
                    />
                    <TouchableOpacity
                      style={styles.eyeButton}
                      onPress={() => setShowDeletePassword(!showDeletePassword)}
                      accessibilityLabel={showDeletePassword ? "Hide delete confirmation password" : "Show delete confirmation password"}
                    >
                      <IconSymbol
                        name={showDeletePassword ? "eye.slash" : "eye"}
                        size={24}
                        color="#666"
                      />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.modalButtons}>
                    <TouchableOpacity
                      style={[styles.modalButton, styles.cancelButton]}
                      onPress={() => {
                        setShowDeleteDialog(false);
                        setDeletePassword('');
                        setErrorMessage('');
                      }}
                    >
                      <Text style={styles.cancelButtonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.modalButton, styles.deleteButton]}
                      onPress={handleDeleteAccount}
                      disabled={loading}
                    >
                      <Text style={styles.deleteButtonText}>
                        {loading ? 'Deleting...' : 'Delete Account'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </Modal>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    marginTop: 40, // Added space for back button
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  label: {
    fontSize: 16,
    marginBottom: 5,
    color: '#666',
    fontWeight: '500',
  },
  input: {
    backgroundColor: '#f5f5f5',
    borderRadius: 5,
    padding: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#ddd',
    height: 50,
  },
  button: {
    backgroundColor: '#FFB6C1',
    padding: 15,
    borderRadius: 25,
    alignItems: 'center',
  },
  buttonText: {
    color: 'black',
    fontWeight: 'bold',
    fontSize: 16,
  },
  logoutButton: {
    backgroundColor: '#4A90E2',
    padding: 15,
    borderRadius: 25,
    alignItems: 'center',
  },
  dangerZone: {
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 59, 48, 0.3)',
  },
  dangerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#FF3B30',
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
    padding: 15,
    borderRadius: 25,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  errorText: {
    color: 'red',
    marginBottom: 15,
    textAlign: 'center',
  },
  subheader: {
    fontSize: 18,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 5,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#ddd',
    height: 50,
  },
  passwordInput: {
    flex: 1,
    height: 50,
    paddingHorizontal: 15,
  },
  eyeButton: {
    paddingHorizontal: 10,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButton: {
    position: 'absolute',
    top: 20,
    left: 20,
    backgroundColor: '#f0f0f0',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#FF3B30',
  },
  modalText: {
    fontSize: 16,
    marginBottom: 20,
    color: '#333',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 20,
  },
  modalButton: {
    padding: 10,
    borderRadius: 5,
    minWidth: 100,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#E8E8E8',
  },
  cancelButtonText: {
    color: '#333',
    fontWeight: 'bold',
  },
  currentDisplayName: {
    backgroundColor: '#f0f0f0',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  currentDisplayNameLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  currentDisplayNameText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
});