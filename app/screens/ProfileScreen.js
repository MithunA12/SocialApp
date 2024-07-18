import { StyleSheet, Text, View, Button } from 'react-native'
import React from 'react'
import IconTextButton from '../components/IconTextButton.js';


export default function ProfileScreen({ navigation }) {
    // create a default color for background and text
    // then, check route vars to see if there is something passed in
    // if there is, then the background and text color will change
    return (
        <View style={styles.container}>
            <Text style={styles.text}>Profile will exist here</Text>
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
    }
})