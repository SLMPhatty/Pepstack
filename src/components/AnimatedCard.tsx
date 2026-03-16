import React from 'react';
import Animated, { FadeInUp } from 'react-native-reanimated';

interface Props {
  index: number;
  children: React.ReactNode;
}

export function AnimatedCard({ index, children }: Props) {
  return (
    <Animated.View entering={FadeInUp.delay(index * 80).duration(400)}>
      {children}
    </Animated.View>
  );
}
