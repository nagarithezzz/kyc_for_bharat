import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import SplashScreen from './components/SplashScreen';
import LanguageSelection from './components/LanguageSelection';
import HomeScreen from './components/HomeScreen';
import DocumentUploadFlow from './components/DocumentUploadFlow';
import FaceAuthenticationFlow from './components/FaceAuthenticationFlow';
import ReviewConfirmationFlow from './components/ReviewConfirmationFlow';
import SuccessScreen from './components/SuccessScreen';
import OfflineMode from './components/OfflineMode';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);
  const [showHome, setShowHome] = useState(false);
  const [currentFlow, setCurrentFlow] = useState<string | null>(null);
  const [extractedData, setExtractedData] = useState<any>(null);
  const [isOffline, setIsOffline] = useState(false);
  const [isVoiceGuidanceEnabled, setIsVoiceGuidanceEnabled] = useState(false);

  const handleSplashFinish = () => {
    setShowSplash(false);
  };

  const handleLanguageSelect = (language: string) => {
    setSelectedLanguage(language);
    setShowHome(true);
  };

  const handleHelpPress = () => {
    // TODO: Implement AI Voice Buddy
    console.log('Help pressed - AI Voice Buddy');
  };

  const handleFlowStart = (flowType: string) => {
    setCurrentFlow(flowType);
    setShowHome(false);
  };

  const handleFlowBack = () => {
    if (currentFlow === 'document' || currentFlow === 'face') {
      setCurrentFlow(null);
      setShowHome(true);
    } else if (currentFlow === 'review') {
      setCurrentFlow('document');
    } else if (currentFlow === 'success') {
      setCurrentFlow(null);
      setShowHome(true);
    }
  };

  const handleDocumentSuccess = (data: any) => {
    setExtractedData(data);
    setCurrentFlow('face');
  };

  const handleFaceSuccess = (data: any) => {
    setCurrentFlow('review');
  };

  const handleReviewConfirm = (confirmed: boolean) => {
    if (confirmed) {
      setCurrentFlow('success');
    } else {
      setCurrentFlow('document');
    }
  };

  const handleReturnToApp = () => {
    setCurrentFlow(null);
    setShowHome(true);
  };

  const handleOfflineMode = () => {
    setIsOffline(true);
  };

  const handleRetryConnection = () => {
    setIsOffline(false);
    setCurrentFlow(null);
    setShowHome(true);
  };

  const handleContinueOffline = () => {
    // TODO: Implement offline continuation
    console.log('Continue offline');
  };

  const handleVoiceGuidanceToggle = (enabled: boolean) => {
    setIsVoiceGuidanceEnabled(enabled);
  };

  return (
    <SafeAreaProvider>
      <View style={styles.container}>
        <StatusBar style="auto" />
        {showSplash ? (
          <SplashScreen onFinish={handleSplashFinish} />
        ) : isOffline ? (
          <OfflineMode
            selectedLanguage={selectedLanguage || 'en'}
            onRetry={handleRetryConnection}
            onContinueOffline={handleContinueOffline}
          />
        ) : currentFlow === 'document' ? (
          <DocumentUploadFlow
            selectedLanguage={selectedLanguage || 'en'}
            onBack={handleFlowBack}
            onSuccess={handleDocumentSuccess}
            isVoiceGuidanceEnabled={isVoiceGuidanceEnabled}
          />
        ) : currentFlow === 'face' ? (
          <FaceAuthenticationFlow
            selectedLanguage={selectedLanguage || 'en'}
            onBack={handleFlowBack}
            onSuccess={handleFaceSuccess}
            isVoiceGuidanceEnabled={isVoiceGuidanceEnabled}
          />
        ) : currentFlow === 'review' ? (
          <ReviewConfirmationFlow
            selectedLanguage={selectedLanguage || 'en'}
            extractedData={extractedData}
            onBack={handleFlowBack}
            onConfirm={handleReviewConfirm}
            isVoiceGuidanceEnabled={isVoiceGuidanceEnabled}
          />
        ) : currentFlow === 'success' ? (
          <SuccessScreen
            selectedLanguage={selectedLanguage || 'en'}
            onReturnToApp={handleReturnToApp}
            isVoiceGuidanceEnabled={isVoiceGuidanceEnabled}
          />
        ) : showHome && selectedLanguage ? (
          <HomeScreen
            selectedLanguage={selectedLanguage}
            onHelpPress={handleHelpPress}
            onFlowStart={handleFlowStart}
            onOfflineMode={handleOfflineMode}
            isVoiceGuidanceEnabled={isVoiceGuidanceEnabled}
            onVoiceGuidanceToggle={handleVoiceGuidanceToggle}
          />
        ) : (
          <LanguageSelection onLanguageSelect={handleLanguageSelect} />
        )}
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
