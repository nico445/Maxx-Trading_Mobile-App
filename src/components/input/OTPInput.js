import React, {PureComponent} from 'react';
import {
  View,
  TextInput,
  TouchableWithoutFeedback,
  StyleSheet,
} from 'react-native';
import {isAutoFillSupported} from '../../utils/device';

export default class OTPInput extends PureComponent {
  static defaultProps = {
    codeLength: 6,
    autoFocusOnLoad: true,
    secureTextEntry: true,
    editable: true,
    keyboardAppearance: 'default',
    keyboardType: 'numeric',
    placeholderCharacter: '',
    selectionColor: '#000',
  };

  fieldsRefs = [];

  constructor(props) {
    super(props);
    const {code} = props;
    this.state = {
      digits: codeToArray(code),
      selectedIndex: props.autoFocusOnLoad ? 0 : -1,
    };

    this.initFocusKeyboard = this.initFocusKeyboard.bind(this);

    this.notifyCodeChanged = this.notifyCodeChanged.bind(this);
    this.handleChangeText = this.handleChangeText.bind(this);
    this.handleKeyPressTextInput = this.handleKeyPressTextInput.bind(this);

    this.getDigits = this.getDigits.bind(this);
    this.focusField = this.focusField.bind(this);
    this.clearAllFields = this.clearAllFields.bind(this);
    this.blurAllFields = this.blurAllFields.bind(this);

    this.renderOneInputField = this.renderOneInputField.bind(this);
    this.renderTextFields = this.renderTextFields.bind(this);
  }

  componentDidMount() {
    this.initFocusKeyboard();
  }

  componentDidUpdate(prevProps) {
    if (prevProps.code !== this.props.code) {
      this.setState({digits: codeToArray(this.props.code)});
    }

    if (prevProps.editable != this.props.editable) {
      if (this.props.editable === false) this.blurAllFields();
      else {
        this.clearAllFields();
        this.focusField(0);
      }
    }
  }

  initFocusKeyboard() {
    setTimeout(() => {
      const {autoFocusOnLoad, codeLength} = this.props;
      const digits = this.getDigits();
      const focusIndex = digits.length ? digits.length - 1 : 0;
      if (focusIndex < codeLength && autoFocusOnLoad) {
        this.focusField(focusIndex);
      }
    }, 1000);
  }

  getDigits() {
    const {digits: stateDigits} = this.state;
    const {code} = this.props;
    return code === undefined ? stateDigits : code.split('');
  }

  blurAllFields() {
    this.setState({
      selectedIndex: -1,
    });
  }

  notifyCodeChanged() {
    const {digits} = this.state;
    const code = digits.join('');
    const {onCodeChange} = this.props;
    if (onCodeChange) {
      onCodeChange(code);
    }
  }

  handleChangeText(index, text) {
    const {onCodeFilled, codeLength} = this.props;
    const digits = this.getDigits();
    let newdigits = digits.slice();
    const oldTextLength = newdigits[index] ? newdigits[index].length : 0;
    const newTextLength = text.length;
    if (newTextLength - oldTextLength === codeLength) {
      newdigits = text.split('').slice(oldTextLength, newTextLength);
      this.setState({digits: newdigits}, this.notifyCodeChanged);
    } else {
      if (text.length === 0) {
        if (newdigits.length > 0) {
          newdigits = newdigits.slice(0, newdigits.length - 1);
        }
      } else {
        text.split('').forEach(value => {
          if (index < codeLength) {
            newdigits[index] = value;
            index += 1;
          }
        });
        index -= 1;
      }
      this.setState({digits: newdigits}, this.notifyCodeChanged);
    }

    let result = newdigits.join('');
    if (result.length >= codeLength) {
      onCodeFilled && onCodeFilled(result);
      this.focusField(codeLength - 1);
      this.blurAllFields();
    } else {
      if (text.length > 0 && index < codeLength - 1) {
        this.focusField(index + 1);
      }
    }
  }

  handleKeyPressTextInput(index, key) {
    const digits = this.getDigits();
    if (key === 'Backspace') {
      if (!digits[index] && index > 0) {
        this.handleChangeText(index - 1, '');
        this.focusField(index - 1);
      }
    }
  }

  focusField(index) {
    if (index < this.fieldsRefs.length) {
      this.fieldsRefs[index].focus();
      this.setState({
        selectedIndex: index,
      });
    }
  }

  clearAllFields() {
    const {code} = this.props;
    if (code === '' || code == undefined) {
      this.setState({digits: [], selectedIndex: 0});
    }
  }

  renderOneInputField(_, index) {
    const {
      codeInputFieldStyle,
      codeInputHighlightStyle,
      secureTextEntry,
      editable,
      keyboardType,
      selectionColor,
      keyboardAppearance,
    } = this.props;
    const {defaultTextFieldStyle} = styles;
    const {selectedIndex, digits} = this.state;
    const {placeholderCharacter, placeholderTextColor} = this.props;
    const {color: defaultPlaceholderTextColor} = {
      ...defaultTextFieldStyle,
      ...codeInputFieldStyle,
    };

    return (
      <View pointerEvents="none" key={index + 'view'}>
        <TextInput
          style={
            selectedIndex === index
              ? [
                  defaultTextFieldStyle,
                  codeInputFieldStyle,
                  codeInputHighlightStyle,
                ]
              : [defaultTextFieldStyle, codeInputFieldStyle]
          }
          ref={ref => {
            this.fieldsRefs[index] = ref;
          }}
          onChangeText={text => {
            this.handleChangeText(index, text);
          }}
          onKeyPress={({nativeEvent: {key}}) => {
            this.handleKeyPressTextInput(index, key);
          }}
          value={digits[index]}
          keyboardAppearance={keyboardAppearance}
          keyboardType={keyboardType}
          textContentType={isAutoFillSupported ? 'oneTimeCode' : 'none'}
          key={index}
          selectionColor={selectionColor}
          secureTextEntry={secureTextEntry}
          editable={editable}
          placeholder={placeholderCharacter}
          placeholderTextColor={
            placeholderTextColor || defaultPlaceholderTextColor
          }
        />
      </View>
    );
  }

  renderTextFields() {
    const {codeLength} = this.props;
    const array = new Array(codeLength).fill(0);
    return array.map(this.renderOneInputField);
  }

  render() {
    const {codeLength, style, editable} = this.props;
    const digits = this.getDigits();
    return (
      <View style={style}>
        <TouchableWithoutFeedback
          style={{width: '100%', height: '100%'}}
          onPress={() => {
            if (editable == true) {
              if (Array.isArray(digits) && digits.length > 0) {
                let filledPinCount = digits.filter(
                  digit => digit !== null && digit !== undefined,
                ).length;
                this.focusField(Math.min(filledPinCount, codeLength - 1));
              } else {
                this.clearAllFields();
                this.focusField(0);
              }
            }
          }}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              width: '100%',
            }}>
            {this.renderTextFields()}
          </View>
        </TouchableWithoutFeedback>
      </View>
    );
  }
}

function codeToArray(code) {
  return code ? code.split('') : [];
}

const styles = StyleSheet.create({
  defaultTextFieldStyle: {
    width: 45,
    height: 45,
    borderColor: 'rgba(226, 226, 226, 1)',
    borderWidth: 1,
    borderRadius: 2,
    textAlign: 'center',
    color: 'rgba(226, 226, 226, 1)',
  },
});
