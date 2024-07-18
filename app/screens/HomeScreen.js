import { StyleSheet, Text, View, Button } from 'react-native'
import React from 'react'
import IconTextButton from '../components/IconTextButton'

export default function HomeScreen({ navigation }) {

    const signOut = () => {
        navigation.navigate("Login");
    };

    return (
        <View style={styles.container}>
            <Text style={styles.text}>Welcome!</Text>

            <View style={styles.buttonContainer}>
                <IconTextButton title="Sign Out" onPress={signOut} name={"logout-variant"} size={30} color='white' backgroundColor={"black"} width={130} />
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        margin: 10,
        marginTop: 20,
        alignItems: 'center',
    },
    text: {
        fontSize: 22,
        color: 'black',
        alignSelf: 'center',
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        width: '80%',
    },
})