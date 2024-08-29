import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, Alert, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { registerUser } from '../firebase/config'; // Importing the authentication methods
import IconTextButton from '../components/IconTextButton';
import colors from '../config/colors';

export default function SignUpScreen({ navigation }) {
    const [name, setName] = useState('');
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = () => {
        navigation.navigate("Login");
    };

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
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                <Image style={styles.logo} source={require('../assets/logo_2.png')} />
                <TextInput
                    style={styles.input}
                    onChangeText={setName}
                    value={name}
                    placeholder='Name'
                    borderRadius={7}
                    placeholderTextColor={colors.dark.inverseSurface}
                />
                <TextInput
                    style={styles.input}
                    onChangeText={setUsername}
                    value={username}
                    placeholder='Username'
                    borderRadius={7}
                    placeholderTextColor={colors.dark.inverseSurface}
                />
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
                    <IconTextButton title="Sign In" onPress={handleLogin} name={"account-plus"} size={30} color='black' 
                    backgroundColor={colors.dark.onBackground} />
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: colors.dark.background,
    },
    container: {
        flex: 1,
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
        borderWidth: 1,
        marginBottom: 20,
        paddingHorizontal: 10,
        borderColor: colors.dark.onBackground,
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        width: '80%',
    },
});
