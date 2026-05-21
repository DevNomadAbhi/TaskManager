import React from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useForm } from 'react-hook-form';
import { RootContainer } from '../../components/RootContainer';
import { OutlinedTextInput } from '../../components/PaperTextInput';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { loginSuccess } from '../../store/authSlice';
import { fontPixel, heightPixel } from '../../utils/responsive';

type LoginFormValues = {
  email: string;
  password: string;
};

const LoginScreen = () => {
  const dispatch = useAppDispatch();
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = (values: LoginFormValues) => {
    dispatch(loginSuccess({ email: values.email }));
    Alert.alert('Login', `Welcome ${values.email}`);
  };

  return (
    <RootContainer scroll scrollContentStyle={styles.scrollContent}>
      <View style={styles.header}>
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>Sign in to continue managing tasks.</Text>
      </View>

      <View style={styles.form}>
        <OutlinedTextInput
          control={control}
          name="email"
          label="Email"
          placeholder="Enter your email"
          keyboardType="email-address"
          autoCapitalize="none"
          error={errors.email?.message}
          rules={{
            required: 'Email is required',
            pattern: {
              value: /^\S+@\S+\.\S+$/,
              message: 'Enter a valid email',
            },
          }}
        />

        <OutlinedTextInput
          control={control}
          name="password"
          label="Password"
          placeholder="Enter your password"
          secureTextEntry
          autoCapitalize="none"
          error={errors.password?.message}
          rules={{
            required: 'Password is required',
            minLength: {
              value: 6,
              message: 'Password must be at least 6 characters',
            },
          }}
        />

        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.loginButton}
          onPress={handleSubmit(onSubmit)}
        >
          <Text style={styles.loginButtonText}>Login</Text>
        </TouchableOpacity>
      </View>
    </RootContainer>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    justifyContent: 'center',
  },
  header: {
    marginBottom: heightPixel(32),
  },
  title: {
    color: '#1F2933',
    fontSize: fontPixel(30),
    fontWeight: '700',
  },
  subtitle: {
    color: '#6B7280',
    fontSize: fontPixel(15),
    fontWeight: '400',
    lineHeight: heightPixel(22),
    marginTop: heightPixel(8),
  },
  form: {
    width: '100%',
  },
  loginButton: {
    alignItems: 'center',
    backgroundColor: '#2563EB',
    borderRadius: 8,
    height: heightPixel(48),
    justifyContent: 'center',
    marginTop: heightPixel(4),
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: fontPixel(16),
    fontWeight: '700',
  },
});

export default LoginScreen;
