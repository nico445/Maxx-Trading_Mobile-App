import React, {useContext} from 'react';
import {Modal, View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import {colors} from '../../themes/styles';
import AppContext from '../../context/AppContext';

interface SmallModalProps {
  visible: boolean;
  onClose: () => void;
  onPinMessage: () => void;
  onEditMessage: () => void;
  onDeleteMessage: () => void;
}

const SmallModal: React.FC<SmallModalProps> = ({
  visible,
  onClose,
  onPinMessage,
  onEditMessage,
  onDeleteMessage,
}) => {
  const {t} = useContext(AppContext);

  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      onRequestClose={onClose}>
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}>
        <View style={styles.modalContainer}>
          <Text style={{textAlign: 'center'}}>
            {t('General.select_option')}
          </Text>
          {/* Fijar */}
          <TouchableOpacity
            style={[styles.button, {marginTop: 15}]}
            onPress={onPinMessage}>
            <Text style={styles.buttonText}>{t('General.pin')}</Text>
          </TouchableOpacity>

          {/* Editar */}
          <TouchableOpacity style={[styles.button]} onPress={onEditMessage}>
            <Text style={[styles.buttonText]}>{t('General.edit')}</Text>
          </TouchableOpacity>

          {/* Eliminar */}
          <TouchableOpacity style={[styles.button]} onPress={onDeleteMessage}>
            <Text style={[styles.buttonText, {color: 'red'}]}>
              {t('General.delete')}
            </Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '70%',
    // height: '20%',
    paddingVertical: 20,
    justifyContent: 'space-between',
    backgroundColor: 'white',
    padding: 10,
    borderRadius: 10,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  button: {
    // backgroundColor: '#34A853',
    // paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginVertical: 10,
  },
  buttonText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default SmallModal;
