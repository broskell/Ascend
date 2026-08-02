import React, { useCallback, useEffect, useRef } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  Animated,
  Dimensions,
  PanResponder,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  height?: number;
}

export function BottomSheet({ visible, onClose, title, children, height = SCREEN_HEIGHT * 0.5 }: BottomSheetProps) {
  const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const overlayOpacity = useRef(new Animated.Value(0)).current;

  const open = useCallback(() => {
    Animated.parallel([
      Animated.spring(translateY, { toValue: 0, useNativeDriver: true, damping: 20, stiffness: 200 }),
      Animated.timing(overlayOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]).start();
  }, [translateY, overlayOpacity]);

  const close = useCallback(() => {
    Animated.parallel([
      Animated.timing(translateY, { toValue: SCREEN_HEIGHT, duration: 250, useNativeDriver: true }),
      Animated.timing(overlayOpacity, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start(() => onClose());
  }, [translateY, overlayOpacity, onClose]);

  useEffect(() => {
    if (visible) open();
  }, [visible, open]);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dy) > 10,
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dy > 80 || gesture.vy > 0.5) close();
      },
    })
  ).current;

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={close}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1">
        <Animated.View className="absolute inset-0 bg-black/60" style={{ opacity: overlayOpacity }}>
          <TouchableOpacity className="flex-1" activeOpacity={1} onPress={close} />
        </Animated.View>

        <Animated.View
          className="absolute bottom-0 left-0 right-0 bg-surface rounded-t-2xl"
          style={{ height, transform: [{ translateY }] }}
        >
          <View className="items-center pt-3 pb-1" {...panResponder.panHandlers}>
            <View className="w-8 h-1 rounded-full bg-text-disabled" />
          </View>

          {title && (
            <View className="px-5 pb-3 border-b border-border">
              <Text className="text-white text-lg font-semibold">{title}</Text>
            </View>
          )}

          <View className="flex-1 px-5">{children}</View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
