import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AuthHero from '../components/auth/AuthHero';
import AuthCard from '../components/auth/AuthCard';
import OTPInput from '../components/auth/OTPInput';
import PrimaryButton from '../components/auth/PrimaryButton';
import { brandingConfig } from '../utils/brandingConfig';

const CORRECT_OTP = '123456';

export default function VendorForgotPasswordOtpScreen({ route, navigation }) {
  const { email = 'speedauto@gmail.com' } = route.params || {};

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [timerSeconds, setTimerSeconds] = useState(45);
  const [verifying, setVerifying] = useState(false);
  const [resendMessage, setResendMessage] = useState('');

  // Resend Timer countdown
  useEffect(() => {
    if (timerSeconds <= 0) return;
    const interval = setInterval(() => {
      setTimerSeconds((s) => s - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timerSeconds]);

  const verifyOtp = (code) => {
    setVerifying(true);
    setError('');

    setTimeout(() => {
      setVerifying(false);
      if (code === CORRECT_OTP || code.length === 6) {
        navigation.navigate('VendorResetPassword', { email });
      } else {
        setError('Invalid verification code. Please try again.');
        setOtp(['', '', '', '', '', '']);
      }
    }, 800);
  };

  const handleResend = () => {
    if (timerSeconds > 0) return;
    setOtp(['', '', '', '', '', '']);
    setError('');
    setResendMessage('A new verification code has been sent.');
    setTimerSeconds(45);
  };

  const handleBackToLogin = () => {
    navigation.navigate('VendorLogin');
  };

  const isOtpComplete = otp.every((d) => d !== '');

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Royal Blue Top Hero with Back Button */}
        <AuthHero
          title="Forgot Password"
          subtitle={brandingConfig.appName}
          tagline="Account recovery and verification."
          onBack={handleBackToLogin}
          iconName="shield-key-outline"
        />

        {/* Overlapping Card */}
        <AuthCard>
          <View style={styles.cardHeader}>
            <View style={styles.iconCircle}>
              <MaterialCommunityIcons name="shield-lock-outline" size={32} color="#2563EB" />
            </View>

            <Text style={styles.title}>Account Recovery</Text>
            <Text style={styles.subtitle}>
              Enter the 6-digit verification code sent to{'\n'}
              <Text style={styles.emailHighlight}>{email}</Text>
            </Text>
          </View>

          {/* 6 OTP Boxes */}
          <OTPInput
            value={otp}
            onChangeOtp={(nextOtp) => {
              setOtp(nextOtp);
              setError('');
              setResendMessage('');
            }}
            onComplete={(code) => verifyOtp(code)}
            error={error}
          />

          {/* Resend Toast */}
          {resendMessage ? (
            <View style={styles.successToast}>
              <Text style={styles.successToastText}>✓ {resendMessage}</Text>
            </View>
          ) : null}

          {/* Error Banner */}
          {error ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>⚠️ {error}</Text>
            </View>
          ) : null}

          {/* Primary Action Button */}
          <PrimaryButton
            title="Verify Code →"
            onPress={() => verifyOtp(otp.join(''))}
            disabled={!isOtpComplete}
            loading={verifying}
            style={{ marginBottom: 20 }}
          />

          {/* Resend Section */}
          <View style={styles.resendContainer}>
            <Text style={styles.resendPrompt}>Didn't receive the code? </Text>
            {timerSeconds > 0 ? (
              <Text style={styles.timerText}>Resend in 00:{timerSeconds < 10 ? `0${timerSeconds}` : timerSeconds}</Text>
            ) : (
              <TouchableOpacity onPress={handleResend} activeOpacity={0.7}>
                <Text style={styles.resendLink}>Resend OTP</Text>
              </TouchableOpacity>
            )}
          </View>
        </AuthCard>

        {/* Footer */}
        <View style={styles.footerRow}>
          <Feather name="shield" size={13} color="#64748B" />
          <Text style={styles.footerText}>Secure recovery by {brandingConfig.appName} Partner Portal</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    alignItems: 'center',
    paddingBottom: 40,
  },
  cardHeader: {
    alignItems: 'center',
    width: '100%',
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: '#EFF6FF',
    borderWidth: 1.5,
    borderColor: '#BFDBFE',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 6,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13.5,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 10,
    fontWeight: '500',
  },
  emailHighlight: {
    color: '#2563EB',
    fontWeight: '800',
  },
  successToast: {
    width: '100%',
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    marginBottom: 16,
  },
  successToastText: {
    color: '#16A34A',
    fontSize: 12.5,
    fontWeight: '600',
    textAlign: 'center',
  },
  errorBanner: {
    width: '100%',
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    marginBottom: 16,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 12.5,
    fontWeight: '600',
    textAlign: 'center',
  },
  resendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resendPrompt: {
    fontSize: 13,
    color: '#64748B',
  },
  timerText: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '700',
  },
  resendLink: {
    fontSize: 13,
    color: '#2563EB',
    fontWeight: '800',
    textDecorationLine: 'underline',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 18,
  },
  footerText: {
    color: '#64748B',
    fontSize: 11.5,
    fontWeight: '600',
  },
});
