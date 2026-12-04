import React from 'react';
import { View, Text, TouchableOpacity, Pressable } from 'react-native';

/**
 * Sample React Native screen fixture for verifying Mobile A11y & Screen Reader checks.
 */
export function PaymentHeader({ onBack, onHelp }: { onBack: () => void; onHelp: () => void }) {
  return (
    <View style={{ backgroundColor: '#f8fafc', padding: 16 }}>
      {/* P1: Disabling OS Dynamic Type / font scaling */}
      <Text allowFontScaling={false}>ชำระเงิน</Text>

      {/* P0: Icon-only TouchableOpacity with no accessibilityLabel */}
      <TouchableOpacity onPress={onBack}>
        <View />
      </TouchableOpacity>

      {/* Good example: Proper VoiceOver/TalkBack label + role */}
      <Pressable
        onPress={onHelp}
        accessibilityRole="button"
        accessibilityLabel="ช่วยเหลือเกี่ยวกับการชำระเงิน"
      >
        <Text>ช่วยเหลือ</Text>
      </Pressable>
    </View>
  );
}
