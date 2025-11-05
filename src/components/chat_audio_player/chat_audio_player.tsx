// ChatAudioPlayer.tsx
import React, {useEffect, useState, useRef} from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import Slider from '@react-native-community/slider';
import {Audio} from 'expo-av';

interface ChatAudioPlayerProps {
  audioUrl: string;
}

const ChatAudioPlayer: React.FC<ChatAudioPlayerProps> = ({audioUrl}) => {
  const sound = useRef<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [position, setPosition] = useState(0);

  useEffect(() => {
    const loadSound = async () => {
      const {sound: newSound} = await Audio.Sound.createAsync(
        {uri: audioUrl},
        {shouldPlay: false},
        onPlaybackStatusUpdate,
      );
      sound.current = newSound;
    };

    loadSound();

    return () => {
      if (sound.current) {
        sound.current.unloadAsync();
      }
    };
  }, [audioUrl]);

  const onPlaybackStatusUpdate = (status: any) => {
    if (status.isLoaded) {
      setPosition(status.positionMillis);
      setDuration(status.durationMillis || 0);
      setIsPlaying(status.isPlaying);
    }
  };

  const togglePlayPause = async () => {
    if (!sound.current) return;

    const status = await sound.current.getStatusAsync();

    if (status.isLoaded) {
      if (status.isPlaying) {
        await sound.current.pauseAsync();
      } else {
        await sound.current.playAsync();
      }
    }
  };

  const handleSliderChange = async (value: number) => {
    if (sound.current && duration > 0) {
      await sound.current.setPositionAsync(value);
    }
  };

  const formatTime = (millis: number): string => {
    const totalSeconds = Math.floor(millis / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={togglePlayPause} style={styles.button}>
        <Text style={styles.buttonText}>{isPlaying ? '⏸️' : '▶️'}</Text>
      </TouchableOpacity>
      <Slider
        style={styles.slider}
        minimumValue={0}
        maximumValue={duration}
        value={position}
        onSlidingComplete={handleSliderChange}
        minimumTrackTintColor="#34A853"
        maximumTrackTintColor="#ccc"
        thumbTintColor="#34A853"
      />
      <View style={styles.timeContainer}>
        <Text style={styles.timeText}>{formatTime(position)}</Text>
        <Text style={styles.timeText}>{formatTime(duration)}</Text>
      </View>
    </View>
  );
};

export default ChatAudioPlayer;

const styles = StyleSheet.create({
  container: {
    padding: 10,
    backgroundColor: '#f2f2f2',
    borderRadius: 8,
    marginTop: 10,
  },
  button: {
    alignItems: 'center',
    marginBottom: 10,
  },
  buttonText: {
    fontSize: 24,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeText: {
    fontSize: 12,
    color: '#555',
  },
});
