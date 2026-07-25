import React, { useState, useRef, useEffect } from 'react';
import { View, TextInput, StyleSheet } from 'react-native';

export default function OTPInput({ value = ['', '', '', '', '', ''], onChangeOtp, onComplete, error }) {
  const [focusedIndex, setFocusedIndex] = useState(0);
  const inputRefs = useRef([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      inputRefs.current[0]?.focus();
    }, 250);
    return () => clearTimeout(timer);
  }, []);

  const handleChangeText = (text, index) => {
    const cleanText = text.replace(/[^0-9]/g, '');

    // Multi-digit Paste handling
    if (cleanText.length > 1) {
      const digits = cleanText.slice(0, 6).split('');
      const nextOtp = [...value];
      digits.forEach((d, i) => {
        if (i < 6) nextOtp[i] = d;
      });
      onChangeOtp(nextOtp);
      const nextFocus = Math.min(digits.length, 5);
      inputRefs.current[nextFocus]?.focus();
      if (nextOtp.every((d) => d !== '') && onComplete) {
        onComplete(nextOtp.join(''));
      }
      return;
    }

    const nextOtp = [...value];
    nextOtp[index] = cleanText.slice(-1);
    onChangeOtp(nextOtp);

    if (cleanText && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    if (nextOtp.every((digit) => digit !== '') && cleanText && onComplete) {
      onComplete(nextOtp.join(''));
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !value[index] && index > 0) {
      const nextOtp = [...value];
      nextOtp[index - 1] = '';
      onChangeOtp(nextOtp);
      inputRefs.current[index - 1]?.focus();
    }
  };

  return (
    <View style={styles.otpRow}>
      {value.map((digit, index) => {
        const isFocused = focusedIndex === index;
        const isFilled = digit !== '';
        return (
          <TextInput
            key={index}
            ref={(ref) => (inputRefs.current[index] = ref)}
            style={[
              styles.otpBox,
              isFilled ? styles.otpBoxFilled : null,
              isFocused ? styles.otpBoxFocused : null,
              error ? styles.otpBoxError : null,
            ]}
            keyboardType="numeric"
            maxLength={6}
            value={digit}
            onChangeText={(text) => handleChangeText(text, index)}
            onKeyPress={(e) => handleKeyPress(e, index)}
            onFocus={() => setFocusedIndex(index)}
            onBlur={() => setFocusedIndex(null)}
            selectTextOnFocus
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginVertical: 18,
    width: '100%',
  },
  otpBox: {
    width: 44,
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#DCE5F2',
    backgroundColor: '#FFFFFF',
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
  },
  otpBoxFilled: {
    borderColor: '#BFDBFE',
    backgroundColor: '#EFF6FF',
  },
  otpBoxFocused: {
    borderColor: '#2563EB',
    backgroundColor: '#FFFFFF',
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  otpBoxError: {
    borderColor: '#EF4444',
    backgroundColor: '#FEF2F2',
  },
});
