import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, Animated, Easing, ActivityIndicator, Dimensions } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

export default function ForgotPasswordScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(1); // 1: Mobile, 2: OTP, 3: New Password, 4: Success
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendSeconds, setResendSeconds] = useState(30);

  const inputRefs = useRef([]);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (step === 2 && resendSeconds > 0) {
      const interval = setInterval(() => {
        setResendSeconds((s) => s - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [step, resendSeconds]);

  const animateToStep = (nextStep) => {
    setError('');
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 150,
      useNativeDriver: true,
    }).start(() => {
      setStep(nextStep);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    });
  };

  const shakeScreen = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: -6, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 6, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -6, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 6, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const handleSendOtp = () => {
    if (mobile.length !== 10) {
      setError('Please enter a valid 10-digit mobile number.');
      shakeScreen();
      return;
    }
    setLoading(true);
    setError('');
    setTimeout(() => {
      setLoading(false);
      setResendSeconds(30);
      animateToStep(2);
    }, 1000);
  };

  const handleOtpChange = (text, index) => {
    const cleanText = text.replace(/[^0-9]/g, '');
    const nextOtp = [...otp];
    nextOtp[index] = cleanText.slice(-1);
    setOtp(nextOtp);
    setError('');

    if (cleanText && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    if (nextOtp.every((digit) => digit !== '') && cleanText) {
      handleVerifyOtp(nextOtp.join(''));
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      const nextOtp = [...otp];
      nextOtp[index - 1] = '';
      setOtp(nextOtp);
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOtp = (code) => {
    setLoading(true);
    setError('');
    setTimeout(() => {
      setLoading(false);
      if (code === '123456') {
        animateToStep(3);
      } else {
        setError('Incorrect OTP. Try entering 123456 (Demo Code).');
        setOtp(['', '', '', '', '', '']);
        shakeScreen();
        inputRefs.current[0]?.focus();
      }
    }, 1000);
  };

  const handleResetPassword = () => {
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      shakeScreen();
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      shakeScreen();
      return;
    }
    setLoading(true);
    setError('');
    setTimeout(() => {
      setLoading(false);
      animateToStep(4);
    }, 1000);
  };

  const handleResendOtp = () => {
    setOtp(['', '', '', '', '', '']);
    setError('');
    setResendSeconds(30);
    inputRefs.current[0]?.focus();
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#2563EB', '#1D4ED8']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.header, { height: 120, paddingTop: insets.top, paddingBottom: 0, justifyContent: 'center' }]}
      >
        <View style={[styles.headerRow, { height: 120 - insets.top, alignItems: 'center' }]}>
          {step < 4 && (
            <TouchableOpacity
              onPress={() => step > 1 ? animateToStep(step - 1) : navigation.goBack()}
              style={styles.backButton}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={24} color="white" />
            </TouchableOpacity>
          )}
          <View style={step >= 4 ? { marginLeft: 0 } : null}>
            <Text style={styles.headerTitle}>Forgot Password</Text>
            <Text style={styles.headerSubtitle}>
              {step === 1 && 'Enter phone to receive code'}
              {step === 2 && 'Verify ownership'}
              {step === 3 && 'Create new password'}
              {step === 4 && 'Success'}
            </Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Animated.View style={[styles.card, { opacity: fadeAnim, transform: [{ translateX: shakeAnim }] }]}>
          {step === 1 && (
            <View>
              <Text style={styles.title}>Reset Your Password</Text>
              <Text style={styles.subtitle}>Enter your registered mobile number below. We will send you an OTP to verify your account.</Text>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Mobile Number</Text>
                <View style={styles.phoneInputRow}>
                  <View style={styles.countryCodeBox}>
                    <Text style={styles.countryCodeText}>🇮🇳 +91</Text>
                  </View>
                  <TextInput
                    style={styles.phoneInput}
                    placeholder="Enter 10-digit number"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="numeric"
                    maxLength={10}
                    value={mobile}
                    onChangeText={(t) => setMobile(t.replace(/[^0-9]/g, ''))}
                  />
                </View>
              </View>

              {error ? <Text style={styles.errorText}>⚠️ {error}</Text> : null}

              <TouchableOpacity
                style={[styles.primaryButton, mobile.length === 10 ? styles.buttonEnabled : styles.buttonDisabled]}
                disabled={mobile.length !== 10 || loading}
                onPress={handleSendOtp}
                activeOpacity={0.85}
              >
                {mobile.length === 10 && (
                  <LinearGradient
                    colors={['#2563EB', '#1D4ED8']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[StyleSheet.absoluteFillObject, { borderRadius: 20 }]}
                  />
                )}
                {loading ? <ActivityIndicator color="white" /> : <Text style={styles.buttonText}>Send OTP →</Text>}
              </TouchableOpacity>
            </View>
          )}

          {step === 2 && (
            <View>
              <Text style={styles.title}>Verify Your Number</Text>
              <Text style={styles.subtitle}>Enter the 6-digit verification code sent to <Text style={styles.highlightText}>+91 {mobile}</Text></Text>

              <View style={styles.otpInputRow}>
                {otp.map((digit, index) => (
                  <TextInput
                    key={index}
                    ref={(ref) => (inputRefs.current[index] = ref)}
                    style={[
                      styles.otpBox,
                      error ? styles.otpBoxError : null,
                      digit ? styles.otpBoxFilled : null,
                    ]}
                    keyboardType="numeric"
                    maxLength={1}
                    value={digit}
                    onChangeText={(text) => handleOtpChange(text, index)}
                    onKeyPress={(e) => handleKeyPress(e, index)}
                    selectTextOnFocus
                  />
                ))}
              </View>

              <Text style={styles.demoOtpHint}>Demo Code: <Text style={styles.demoOtpBold}>123456</Text></Text>

              {error ? <Text style={styles.errorText}>⚠️ {error}</Text> : null}

              <TouchableOpacity
                style={[styles.primaryButton, otp.every(d => d !== '') ? styles.buttonEnabled : styles.buttonDisabled]}
                disabled={otp.some(d => !d) || loading}
                onPress={() => handleVerifyOtp(otp.join(''))}
                activeOpacity={0.85}
              >
                {otp.every(d => d !== '') && (
                  <LinearGradient
                    colors={['#2563EB', '#1D4ED8']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[StyleSheet.absoluteFillObject, { borderRadius: 20 }]}
                  />
                )}
                {loading ? <ActivityIndicator color="white" /> : <Text style={styles.buttonText}>Verify OTP →</Text>}
              </TouchableOpacity>

              <View style={styles.resendRow}>
                <Text style={styles.resendInfo}>Didn't receive the code?</Text>
                {resendSeconds > 0 ? (
                  <Text style={styles.resendCountdown}>Resend in {resendSeconds}s</Text>
                ) : (
                  <TouchableOpacity onPress={handleResendOtp} activeOpacity={0.7}>
                    <Text style={styles.resendLink}>Resend OTP</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}

          {step === 3 && (
            <View>
              <Text style={styles.title}>Create New Password</Text>
              <Text style={styles.subtitle}>Choose a strong and secure password that you haven't used before.</Text>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>New Password</Text>
                <View style={styles.passwordInputRow}>
                  <TextInput
                    style={styles.passwordInput}
                    placeholder="Enter new password"
                    placeholderTextColor="#9CA3AF"
                    secureTextEntry={!showPassword}
                    value={newPassword}
                    onChangeText={setNewPassword}
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIconBox}>
                    <Text style={styles.eyeIconText}>{showPassword ? '👁️' : '🙈'}</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Confirm Password</Text>
                <View style={styles.passwordInputRow}>
                  <TextInput
                    style={styles.passwordInput}
                    placeholder="Confirm new password"
                    placeholderTextColor="#9CA3AF"
                    secureTextEntry={!showConfirmPassword}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                  />
                  <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)} style={styles.eyeIconBox}>
                    <Text style={styles.eyeIconText}>{showConfirmPassword ? '👁️' : '🙈'}</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {error ? <Text style={styles.errorText}>⚠️ {error}</Text> : null}

              <TouchableOpacity
                style={[styles.primaryButton, newPassword.length >= 6 && confirmPassword.length >= 6 ? styles.buttonEnabled : styles.buttonDisabled]}
                disabled={newPassword.length < 6 || confirmPassword.length < 6 || loading}
                onPress={handleResetPassword}
                activeOpacity={0.85}
              >
                {newPassword.length >= 6 && confirmPassword.length >= 6 && (
                  <LinearGradient
                    colors={['#2563EB', '#1D4ED8']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[StyleSheet.absoluteFillObject, { borderRadius: 20 }]}
                  />
                )}
                {loading ? <ActivityIndicator color="white" /> : <Text style={styles.buttonText}>Reset Password →</Text>}
              </TouchableOpacity>
            </View>
          )}

          {step === 4 && (
            <View style={styles.successContent}>
              <View style={styles.successCircle}>
                <LinearGradient
                  colors={['#22C55E', '#16A34A']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[StyleSheet.absoluteFillObject, { borderRadius: 40 }]}
                />
                <Text style={styles.successCheck}>✓</Text>
              </View>
              <Text style={styles.title}>Password Reset Successfully!</Text>
              <Text style={styles.subtitle}>Your account password has been updated. You can now log in securely using your new password.</Text>

              <TouchableOpacity
                style={[styles.primaryButton, styles.buttonEnabled]}
                onPress={() => navigation.navigate('Login')}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={['#2563EB', '#1D4ED8']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[StyleSheet.absoluteFillObject, { borderRadius: 20 }]}
                />
                <Text style={styles.buttonText}>Back to Login</Text>
              </TouchableOpacity>
            </View>
          )}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    paddingTop: 50,
    paddingBottom: 24,
    backgroundColor: '#2563EB',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    gap: 14,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backArrow: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: '800',
  },
  headerSubtitle: {
    color: 'rgba(219, 234, 254, 0.85)',
    fontSize: 12,
    marginTop: 2,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
    marginBottom: 24,
    textAlign: 'center',
  },
  highlightText: {
    color: '#2563EB',
    fontWeight: '700',
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 8,
  },
  phoneInputRow: {
    flexDirection: 'row',
    gap: 10,
  },
  countryCodeBox: {
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  countryCodeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
  },
  phoneInput: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    fontSize: 14,
    color: '#0F172A',
    fontWeight: '500',
  },
  passwordInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  passwordInput: {
    flex: 1,
    padding: 12,
    fontSize: 14,
    color: '#0F172A',
    fontWeight: '500',
  },
  eyeIconBox: {
    paddingHorizontal: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  eyeIconText: {
    fontSize: 16,
  },
  otpInputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 16,
  },
  otpBox: {
    width: 42,
    height: 50,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    backgroundColor: 'white',
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  otpBoxFilled: {
    borderColor: '#2563EB',
    backgroundColor: '#EFF6FF',
  },
  otpBoxError: {
    borderColor: '#EF4444',
  },
  demoOtpHint: {
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
    marginBottom: 20,
  },
  demoOtpBold: {
    fontWeight: '700',
    color: '#2563EB',
  },
  errorText: {
    color: '#DC2626',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 16,
  },
  primaryButton: {
    width: '100%',
    borderRadius: 20,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  buttonDisabled: {
    backgroundColor: '#E2E8F0',
  },
  buttonEnabled: {
    backgroundColor: '#2563EB',
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 4,
  },
  buttonText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '700',
  },
  resendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  resendInfo: {
    fontSize: 13,
    color: '#64748B',
  },
  resendCountdown: {
    fontSize: 13,
    color: '#0F172A',
    fontWeight: '700',
  },
  resendLink: {
    fontSize: 13,
    color: '#2563EB',
    fontWeight: '700',
  },
  successContent: {
    alignItems: 'center',
  },
  successCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#22C55E',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#22C55E',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 6,
  },
  successCheck: {
    color: 'white',
    fontSize: 40,
    fontWeight: '900',
  },
});
