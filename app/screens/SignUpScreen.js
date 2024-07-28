import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, Button, Alert } from 'react-native';
import { registerUser } from '../firebase/config'; // Importing the authentication methods
import IconTextButton from '../components/IconTextButton';

export default function SignUpScreen({ navigation }) {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleSignUp = async () => {
        if (username.length < 4) {
            Alert.alert('Sign up failed!', 'Username must be at least 4 characters long.');
            return;
        }

        try {
            await registerUser(email, password, username);
            Alert.alert('Sign up successful!');
            navigation.navigate("Main");
        } catch (error) {
            Alert.alert('Sign up failed!', error.message);
        }
    };

    return (
        <View style={styles.container}>
            <TextInput
                style={styles.input}
                onChangeText={setUsername}
                value={username}
                autoCapitalize="none"
                placeholder='Username'
                borderColor="black"
                borderRadius={7}
            />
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
                {/* <IconTextButton title="Sign In" onPress={handleSignIn} name={"account-plus"} size={30} color='white' backgroundColor={"black"} /> */}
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
