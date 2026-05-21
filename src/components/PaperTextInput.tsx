import React from 'react';
import {
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import { TextInput } from 'react-native-paper';
import {
  Control,
  Controller,
  FieldValues,
  Path,
  RegisterOptions,
} from 'react-hook-form';
import { fontPixel, heightPixel } from '../utils/responsive';

interface OutlinedTextInputProps<T extends FieldValues> {
  control?: Control<T>;
  name?: Path<T>;
  label: string;
  placeholder?: string;
  error?: string;
  keyboardType?: 'default' | 'email-address' | 'number-pad' | 'phone-pad';
  outlineContainer?: StyleProp<ViewStyle>;
  disabled?: boolean;
  onPress?: () => void;
  rules?: RegisterOptions<T>;
  multiline?: boolean;
  numLines?: number;
  secureTextEntry?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  value?: string;
  onChangeText?: (value: string) => void;
}

export const OutlinedTextInput = <T extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  error,
  keyboardType = 'default',
  outlineContainer,
  disabled = false,
  onPress,
  rules,
  multiline,
  numLines,
  secureTextEntry,
  autoCapitalize = 'sentences',
  value,
  onChangeText,
}: OutlinedTextInputProps<T>) => {
  const renderInput = (inputValue?: string, handleChange?: (text: string) => void) => (
    <TouchableOpacity
      style={[styles.container, outlineContainer]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <TextInput
        mode="outlined"
        label={label}
        disabled={disabled}
        placeholder={placeholder}
        value={inputValue}
        onChangeText={handleChange}
        keyboardType={keyboardType}
        secureTextEntry={secureTextEntry}
        autoCapitalize={autoCapitalize}
        selectionColor={'red'}
        textColor={'grey'}
        multiline={multiline}
        numberOfLines={numLines}
        style={styles.input}
        theme={{
          colors: {
            primary: 'grey',
            onSurfaceVariant: 'grey',
          },
          fonts: {
            bodyLarge: {
              fontWeight: '500',
              fontSize: fontPixel(12),
            },
          },
        }}
        contentStyle={styles.content}
        outlineStyle={styles.outline}
        outlineColor={'#E0E0E0'}
        activeOutlineColor={'#E0E0E0'}
      />
      {error && <Text style={styles.errorText}>{error}</Text>}
    </TouchableOpacity>
  );

  if (!control || !name) {
    return renderInput(value, onChangeText);
  }

  return (
    <Controller
      control={control}
      name={name}
      rules={rules}
      render={({ field: { onChange, value: fieldValue } }) => (
        renderInput(fieldValue, onChange)
      )}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: heightPixel(20),
  },
  input: {
    fontSize: fontPixel(14),
    fontWeight: '500',
  },
  content: {
    height: heightPixel(45),
  },
  outline: {
    borderRadius: 8,
  },
  errorText: {
    color: 'red',
    fontSize: fontPixel(12),
    fontWeight: '500',
    marginTop: heightPixel(4),
  },
});
