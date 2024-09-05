import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, Alert, TouchableOpacity, Image } from 'react-native';
import { registerUser, loginUser, auth, sendPasswordResetEmail } from '../firebase/config';
import { SafeAreaView } from 'react-native-safe-area-context';
import IconTextButton from '../components/IconTextButton';
import colors from '../config/colors';

export default function LoginScreen({ navigation }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleSignUp = () => {
        navigation.navigate("Sign Up");
    };

    const handleSignIn = async () => {
        try {
            await loginUser(email, password);
            Alert.alert('Sign in successful!');
            navigation.navigate("Main");
        } catch (error) {
            Alert.alert('Sign in failed!', error.message);
        }
    };

    const handlePasswordReset = async () => {
        if (!email) {
            Alert.alert('Please enter your email address first.');
            return;
        }

        try {
            await sendPasswordResetEmail(auth, email);
            Alert.alert('Password reset email sent!');
        } catch (error) {
            Alert.alert('Error', error.message);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <Image style={styles.logo} source={require('../assets/logo_2.png')} />
                <TextInput
                    style={styles.input}
                    onChangeText={setEmail}
                    value={email}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    placeholder='Email'
                    borderRadius={7}
                    placeholderTextColor={colors.dark.inverseSurface}
                />
                <TextInput
                    style={styles.input}
                    onChangeText={setPassword}
                    value={password}
                    secureTextEntry
                    placeholder='Password'
                    borderRadius={7}
                    placeholderTextColor={colors.dark.inverseSurface}
                />
                <View style={styles.buttonContainer}>
                    <IconTextButton title="Sign Up" onPress={handleSignUp} name={"login"} size={30} color='black'
                        backgroundColor={colors.dark.onBackground} />
                    <IconTextButton title="Sign In" onPress={handleSignIn} name={"account-plus"} size={30} color='black'
                        backgroundColor={colors.dark.onBackground} />
                </View>

                <TouchableOpacity onPress={handlePasswordReset}>
                    <Text style={styles.resetText}>Forgot Password?</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.dark.background,  // This ensures the background covers the entire screen
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    input: {
        height: 40,
        width: '80%',
        borderColor: 'black',
        borderWidth: 1,
        marginBottom: 20,
        paddingHorizontal: 10,
        borderColor: colors.dark.onBackground,
        color: colors.dark.inverseSurface,
    },
    logo: {
        width: 250,
        height: 250,
        marginBottom: 30,
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        width: '80%',
    },
    resetText: {
        marginTop: 10,
        textDecorationLine: 'underline',
        color: colors.dark.tertiaryFixedDim,
    },
});
