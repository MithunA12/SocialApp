import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, Button, Alert, TouchableOpacity, Image } from 'react-native';
import { registerUser, loginUser, auth, sendPasswordResetEmail } from '../firebase/config';
import IconTextButton from '../components/IconTextButton';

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
        <View style={styles.container}>
            <Image style={styles.logo} source={require('../assets/logo_2.png')} />
            <TextInput
                style={styles.input}
                onChangeText={setEmail}
                value={email}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder='Email'
                borderColor="black"
                borderRadius={7}
            />
            <TextInput
                style={styles.input}
                onChangeText={setPassword}
                value={password}
                secureTextEntry
                placeholder='Password'
                borderColor="black"
                borderRadius={7}
            />
            <View style={styles.buttonContainer}>
                <IconTextButton title="Sign Up" onPress={handleSignUp} name={"login"} size={30} color='white' backgroundColor={"black"} />
                <IconTextButton title="Sign In" onPress={handleSignIn} name={"account-plus"} size={30} color='white' backgroundColor={"black"} />
            </View>

            <TouchableOpacity onPress={handlePasswordReset}>
                <Text style={styles.resetText}>Forgot Password?</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
    },
    input: {
        height: 40,
        width: '80%',
        borderColor: 'gray',
        borderWidth: 1,
        marginBottom: 20,
        paddingHorizontal: 10,
    },
    logo: {
        width: 250,  // Adjust width as needed
        height: 250, // Adjust height as needed
        marginBottom: 30, // Space between logo and inputs
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        width: '80%',
    },
    resetText: {
        color: 'blue',
        marginTop: 10,
        textDecorationLine: 'underline',
    },
});
