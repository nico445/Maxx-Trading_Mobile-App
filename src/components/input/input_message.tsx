import React, {useContext, useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import {launchCamera, launchImageLibrary} from 'react-native-image-picker';
import {colors} from '../../themes/styles';
import AppContext from '../../context/AppContext';
import {widthPercentageToDP as wp} from 'react-native-responsive-screen';

// CONSTANTES
const CAMERA_ICON = require('../../assets/icons/camera.png');
const FILE_ICON = require('../../assets/icons/file.png');
const SEND_ICON = require('../../assets/icons/send.png');

interface InputMessageProps {
  onSendMessage: (message: string | undefined) => void;
  onSendImage: (imageUri: any | undefined) => void;
  onSendFile: (fileUri: any | undefined) => void;
  setLoading: (loading: boolean) => void;
}

const InputMessage: React.FC<InputMessageProps> = ({
  onSendMessage,
  onSendImage,
  onSendFile,
  setLoading,
}) => {
  const [message, setMessage] = useState('');
  const {t} = useContext(AppContext);

  const handleSend = () => {
    if (message.trim()) {
      onSendMessage(message);
      setMessage(''); // Limpiar input después de enviar
    }
  };

  const openCamera = async () => {
    setLoading(true);
    const result = await launchCamera({mediaType: 'photo', quality: 0.8});
    if (result.assets && result.assets.length > 0) {
      onSendImage(result.assets[0]);
    }
    setLoading(false);
  };

  const openFilePicker = async () => {
    setLoading(true);
    const result = await launchImageLibrary({
      mediaType: 'mixed',
      quality: 0.8,
    });
    if (result.assets && result.assets.length > 0) {
      if (
        result.assets[0].type?.includes('video') ||
        result.assets[0].type?.includes('image')
      ) {
        onSendFile(result.assets[0]);
      } else {
        onSendFile('other');
      }
    }
    setLoading(false);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}>
      {/* Botón para adjuntar archivos */}
      <TouchableOpacity onPress={openFilePicker} style={styles.iconButton}>
        <Image source={FILE_ICON} style={styles.icon} />
      </TouchableOpacity>

      {/* Botón para abrir la cámara */}
      <TouchableOpacity onPress={openCamera} style={styles.iconButton}>
        <Image source={CAMERA_ICON} style={styles.icon} />
      </TouchableOpacity>

      {/* Input de mensaje */}
      <TextInput
        style={styles.input}
        placeholder={t('Form.type_a_message')}
        placeholderTextColor={'gray'}
        value={message}
        onChangeText={setMessage}
        multiline
      />

      {/* Botón de enviar mensaje */}
      <TouchableOpacity onPress={handleSend} style={styles.sendButton}>
        <Image
          source={SEND_ICON}
          style={[styles.icon, {width: 35, height: 35}]}
          tintColor={'#868686'}
        />
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  videoContainer: {
    alignItems: 'center',
    marginTop: wp('3%'),
  },
  video: {
    width: wp('70%'),
    height: wp('50%'),
    borderRadius: 10,
    backgroundColor: 'black',
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
  iconButton: {
    padding: 8,
  },
  icon: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
  },
  input: {
    flex: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 16,
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    marginHorizontal: 5,
  },
  sendButton: {
    // backgroundColor: '#007AFF',
    // padding: 10,
    // borderRadius: 20,
  },
  sendText: {
    fontSize: 18,
    color: '#fff',
  },
});

export default InputMessage;
