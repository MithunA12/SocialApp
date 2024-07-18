import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, Button, Alert } from 'react-native';
import { registerUser, loginUser } from '../firebase/config'; // Importing the authentication methods

export default function LoginScreen({ navigation }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleSignUp = async () => {
        try {
            await registerUser(email, password);
            Alert.alert('Sign up successful!');
            navigation.navigate("Main");
        } catch (error) {
            Alert.alert('Sign up failed!', error.message);
        }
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

    return (
        <View style={styles.container}>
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
                <Button title="Sign Up" onPress={handleSignUp} />
                <Button title="Sign In" onPress={handleSignIn} />
            </View>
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
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        width: '80%',
    },
});
