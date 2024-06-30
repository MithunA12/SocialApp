import { StyleSheet, Text, View, Button } from 'react-native'
import React, { useState } from 'react'

export default function login({ navigation, route }) {

    return (
        <View>
            <Text style={styles.text}>greeting</Text>
        </View>
    )
}

const styles = StyleSheet.create({
    navButtons: {
        marginTop: 100,
        flexDirection: 'row',
        margin: 10,
        justifyContent: 'center'
    },
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    text: {
        color: 'pink',
        fontSize: 24,
    }
})