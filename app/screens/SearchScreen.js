import { StyleSheet, Text, View, Button } from 'react-native'
import React from 'react'


export default function SearchScreen({ navigation }) {
    return (
        <View style={styles.container}>
            <Text style={styles.text}>Search will exist here</Text>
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