import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, Alert, Image } from 'react-native';
import { registerUser } from '../firebase/config'; // Importing the authentication methods
import IconTextButton from '../components/IconTextButton';

export default function SignUpScreen({ navigation }) {
    const [name, setName] = useState('');
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleSignUp = async () => {
        try {
            await registerUser(email, password, username, name);
            Alert.alert('Sign up successful!');
            navigation.navigate("Main");
        } catch (error) {
            Alert.alert('Sign up failed!', error.message);
        }
    };

    return (
        <View style={styles.container}>
            <Image style={styles.logo} source={require('../assets/logo_2.png')} />
            <TextInput
                style={styles.input}
                onChangeText={setName}
                value={name}
                placeholder='Name'
                borderColor="black"
                borderRadius={7}
            />
            <TextInput
                style={styles.input}
                onChangeText={setUsername}
                value={username}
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
    logo: {
        width: 250,
        height: 250,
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
