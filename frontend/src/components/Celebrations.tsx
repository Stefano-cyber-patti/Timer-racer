import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions, Platform } from 'react-native';

const { width, height } = Dimensions.get('window');

interface ConfettiPiece {
  x: Animated.Value;
  y: Animated.Value;
  rotation: Animated.Value;
  scale: Animated.Value;
  color: string;
  size: number;
}

interface ConfettiCelebrationProps {
  active: boolean;
  duration?: number;
  pieces?: number;
  onComplete?: () => void;
}

const COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
  '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
  '#F1948A', '#82E0AA', '#F8C471', '#D7BDE2', '#AED6F1'
];

export const ConfettiCelebration: React.FC<ConfettiCelebrationProps> = ({
  active,
  duration = 3000,
  pieces = 100,
  onComplete
}) => {
  const confettiPieces = useRef<ConfettiPiece[]>([]);
  const [isAnimating, setIsAnimating] = React.useState(false);

  useEffect(() => {
    if (active && !isAnimating) {
      startCelebration();
    }
  }, [active]);

  const startCelebration = () => {
    setIsAnimating(true);
    
    // Create confetti pieces
    confettiPieces.current = Array.from({ length: pieces }, () => ({
      x: new Animated.Value(Math.random() * width),
      y: new Animated.Value(-50),
      rotation: new Animated.Value(0),
      scale: new Animated.Value(0),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      size: Math.random() * 10 + 5
    }));

    // Animate each piece
    const animations = confettiPieces.current.map((piece, index) => {
      const delay = Math.random() * 500;
      const endX = piece.x._value + (Math.random() - 0.5) * 200;
      const rotations = Math.floor(Math.random() * 5) + 1;

      return Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          // Scale in
          Animated.spring(piece.scale, {
            toValue: 1,
            tension: 50,
            friction: 3,
            useNativeDriver: true
          }),
          // Fall down
          Animated.timing(piece.y, {
            toValue: height + 50,
            duration: duration + Math.random() * 1000,
            useNativeDriver: true
          }),
          // Drift sideways
          Animated.timing(piece.x, {
            toValue: endX,
            duration: duration + Math.random() * 1000,
            useNativeDriver: true
          }),
          // Rotate
          Animated.timing(piece.rotation, {
            toValue: rotations * 360,
            duration: duration + Math.random() * 1000,
            useNativeDriver: true
          })
        ])
      ]);
    });

    Animated.parallel(animations).start(() => {
      setIsAnimating(false);
      onComplete?.();
    });
  };

  if (!isAnimating) return null;

  return (
    <View style={styles.container} pointerEvents="none">
      {confettiPieces.current.map((piece, index) => (
        <Animated.View
          key={index}
          style={[
            styles.confetti,
            {
              backgroundColor: piece.color,
              width: piece.size,
              height: piece.size * 1.5,
              borderRadius: piece.size / 4,
              transform: [
                { translateX: piece.x },
                { translateY: piece.y },
                { scale: piece.scale },
                {
                  rotate: piece.rotation.interpolate({
                    inputRange: [0, 360],
                    outputRange: ['0deg', '360deg']
                  })
                }
              ]
            }
          ]}
        />
      ))}
    </View>
  );
};

// Fire animation for intense workouts
export const FireAnimation: React.FC<{ active: boolean }> = ({ active }) => {
  const flames = useRef(
    Array.from({ length: 8 }, () => ({
      scale: new Animated.Value(0.8),
      translateY: new Animated.Value(0),
      opacity: new Animated.Value(0.7)
    }))
  ).current;

  useEffect(() => {
    if (active) {
      const animations = flames.map((flame, i) => {
        return Animated.loop(
          Animated.sequence([
            Animated.parallel([
              Animated.timing(flame.scale, {
                toValue: 1.2,
                duration: 300 + i * 50,
                useNativeDriver: true
              }),
              Animated.timing(flame.translateY, {
                toValue: -10,
                duration: 300 + i * 50,
                useNativeDriver: true
              }),
              Animated.timing(flame.opacity, {
                toValue: 1,
                duration: 300 + i * 50,
                useNativeDriver: true
              })
            ]),
            Animated.parallel([
              Animated.timing(flame.scale, {
                toValue: 0.8,
                duration: 300 + i * 50,
                useNativeDriver: true
              }),
              Animated.timing(flame.translateY, {
                toValue: 0,
                duration: 300 + i * 50,
                useNativeDriver: true
              }),
              Animated.timing(flame.opacity, {
                toValue: 0.7,
                duration: 300 + i * 50,
                useNativeDriver: true
              })
            ])
          ])
        );
      });

      Animated.parallel(animations).start();
    }
  }, [active]);

  if (!active) return null;

  return (
    <View style={styles.fireContainer}>
      {flames.map((flame, i) => (
        <Animated.Text
          key={i}
          style={[
            styles.flame,
            {
              left: 20 + i * 40,
              transform: [
                { scale: flame.scale },
                { translateY: flame.translateY }
              ],
              opacity: flame.opacity
            }
          ]}
        >
          🔥
        </Animated.Text>
      ))}
    </View>
  );
};

// Pulse animation for last 10 seconds
export const PulseTimer: React.FC<{ children: React.ReactNode; active: boolean; color?: string }> = ({ 
  children, 
  active,
  color = '#FF6B6B'
}) => {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (active) {
      const pulseAnimation = Animated.loop(
        Animated.sequence([
          Animated.parallel([
            Animated.timing(scale, {
              toValue: 1.1,
              duration: 400,
              useNativeDriver: true
            }),
            Animated.timing(opacity, {
              toValue: 0.3,
              duration: 400,
              useNativeDriver: true
            })
          ]),
          Animated.parallel([
            Animated.timing(scale, {
              toValue: 1,
              duration: 400,
              useNativeDriver: true
            }),
            Animated.timing(opacity, {
              toValue: 0,
              duration: 400,
              useNativeDriver: true
            })
          ])
        ])
      );
      pulseAnimation.start();

      return () => pulseAnimation.stop();
    } else {
      scale.setValue(1);
      opacity.setValue(0);
    }
  }, [active]);

  return (
    <View style={styles.pulseContainer}>
      {active && (
        <Animated.View
          style={[
            styles.pulseRing,
            {
              backgroundColor: color,
              transform: [{ scale }],
              opacity
            }
          ]}
        />
      )}
      <Animated.View style={{ transform: [{ scale: active ? scale : new Animated.Value(1) }] }}>
        {children}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
    elevation: 1000,
  },
  confetti: {
    position: 'absolute',
  },
  fireContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  flame: {
    position: 'absolute',
    bottom: 0,
    fontSize: 30,
  },
  pulseContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseRing: {
    position: 'absolute',
    width: '120%',
    height: '120%',
    borderRadius: 1000,
  },
});
