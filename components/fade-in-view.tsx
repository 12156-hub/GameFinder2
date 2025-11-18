import React, { useEffect, useRef } from 'react';
import { Animated, ViewProps } from 'react-native';

type FadeInViewProps = ViewProps & {
  duration?: number;
  delay?: number;
  from?: number;
};

export const FadeInView: React.FC<FadeInViewProps> = ({
  children,
  duration = 300,
  delay = 0,
  from = 0,
  style,
  ...rest
}) => {
  const opacity = useRef(new Animated.Value(from)).current;

  useEffect(() => {
    Animated.timing(opacity, {
      toValue: 1,
      duration,
      delay,
      useNativeDriver: true,
    }).start();
  }, [delay, duration, opacity]);

  return (
    <Animated.View style={[{ opacity }, style]} {...rest}>
      {children}
    </Animated.View>
  );
};

