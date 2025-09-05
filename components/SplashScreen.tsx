import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Animated,
  ActivityIndicator,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

interface SplashScreenProps {
  onFinish: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const slideUpAnim = useRef(new Animated.Value(50)).current;
  const typewriterAnim = useRef(new Animated.Value(0)).current;
  const checkmarkAnim = useRef(new Animated.Value(0)).current;
  const logoAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Staggered animations for better visual flow
    Animated.sequence([
      // Logo appears first
      Animated.timing(logoAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      // Image slides up and fades in
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(slideUpAnim, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
      // Typewriter effect for text
      Animated.timing(typewriterAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      // Activity indicator appears
      Animated.spring(checkmarkAnim, {
        toValue: 1,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();

    // Navigate to language selection after 2 seconds
    const timer = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }).start(() => {
        onFinish();
      });
    }, 2000);

    return () => clearTimeout(timer);
  }, [fadeAnim, scaleAnim, slideUpAnim, typewriterAnim, checkmarkAnim, logoAnim, onFinish]);

  return (
    <LinearGradient
      colors={['#E6F2FF', '#D1E7FF', '#FFFFFF']}
      style={styles.container}
      start={{ x: 0.5, y: 0.5 }}
      end={{ x: 1, y: 1 }}
      locations={[0, 0.7, 1]}
    >
      {/* Background Pattern */}
      <View style={styles.backgroundPattern} />
      
      {/* Made for Bharat Logo */}
      <Animated.View
        style={[
          styles.logoContainer,
          {
            opacity: logoAnim,
            transform: [
              {
                translateY: logoAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-20, 0],
                }),
              },
            ],
          },
        ]}
      >
        <Text style={styles.logoText}>Made for Bharat 🇮🇳</Text>
      </Animated.View>

      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [
              { scale: scaleAnim },
              { translateY: slideUpAnim },
            ],
          },
        ]}
      >
        {/* KYC Illustration */}
        <View style={styles.imageContainer}>
          <Image
            source={require('../assets/kyc-details.png')}
            style={styles.kycImage}
            resizeMode="contain"
          />
        </View>

        {/* Main Text with Typewriter Effect */}
        <Animated.View
          style={[
            styles.textContainer,
            {
              opacity: typewriterAnim,
            },
          ]}
        >
          <Text style={styles.mainText}>
            <Text style={styles.boldText}>SIMPLE KYC</Text>
            <Text style={styles.lightText}> for Everyone in India</Text>
          </Text>
          
          {/* Trust Indicators */}
          <View style={styles.trustContainer}>
            <Text style={styles.trustText}>🔒 Secure • Private • Verified</Text>
          </View>
        </Animated.View>

        {/* Animated Activity Indicator */}
        <Animated.View
          style={[
            styles.activityContainer,
            {
              opacity: checkmarkAnim,
              transform: [
                {
                  scale: checkmarkAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.5, 1],
                  }),
                },
              ],
            },
          ]}
        >
          <ActivityIndicator size="large" color="#1A3C6E" />
        </Animated.View>
      </Animated.View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backgroundPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.1,
    backgroundColor: 'transparent',
  },
  logoContainer: {
    position: 'absolute',
    top: 60,
    right: 20,
    zIndex: 10,
  },
  logoText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A3C6E',
    opacity: 0.8,
    letterSpacing: 0.5,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  imageContainer: {
    width: width * 0.7,
    height: height * 0.4,
    marginBottom: 40,
    shadowColor: '#1A3C6E',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 12,
  },
  kycImage: {
    width: '100%',
    height: '100%',
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  mainText: {
    fontSize: 30,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 1.2,
    lineHeight: 36,
  },
  boldText: {
    color: '#1A3C6E',
    fontSize: 32,
    fontWeight: '800',
  },
  lightText: {
    color: '#4A90E2',
    fontSize: 28,
    fontWeight: '500',
  },
  trustContainer: {
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: 'rgba(26, 60, 110, 0.1)',
    borderRadius: 20,
  },
  trustText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1A3C6E',
    opacity: 0.8,
    letterSpacing: 0.8,
  },
  activityContainer: {
    marginTop: 20,
    padding: 10,
  },
});

export default SplashScreen;
