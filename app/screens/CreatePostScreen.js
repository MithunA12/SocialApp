import { StyleSheet, Text, View, Button } from 'react-native'
import React from 'react'
import IconTextButton from '../components/IconTextButton.js';


export default function CreatePostScreen({ navigation }) {
    // create a default color for background and text
    // then, check route vars to see if there is something passed in
    // if there is, then the background and text color will change
    return (
        <View style={styles.container}>
            <Text style={styles.text}>You can create post here</Text>
            <View style={styles.outerContainer}>
                <View style={styles.identifierContainer}>
                    <View style={styles.profileArea}></View>
                    <Text style={styles.usernameText}>Mithun A</Text>
                </View>
                <View style={styles.innerContainer}></View>
                <Text style={styles.captionText}>Blob</Text>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        margin: 10,
        marginTop: 10,
        alignItems: 'center',
    },
    outerContainer: {
        width: '95%',
        height: 500,
        backgroundColor: 'black',
        justifyContent: 'flex-start',
        alignItems: 'center',
        borderRadius: 15,
    },
    innerContainer: {
        backgroundColor: 'white',
        width: '90%',
        height: '60%',
        borderRadius: 10,
        marginBottom: 0,
    },
    identifierContainer: {
        flexDirection: 'row',
        width: '100%',
        height: 60,
        alignSelf: 'flex-start',
        marginBottom: 0,
        paddingLeft: 20
    },
    text: {
        fontSize: 22,
        color: 'black',
        alignSelf: 'center',
    },
    captionText: {
        fontSize: 20,
        color: 'white',
        marginBottom: 60,
        marginTop: 10,
        alignSelf: 'flex-start',
        paddingLeft: 20,
    },
    usernameText: {
        fontSize: 20,
        color: 'white',
        marginLeft: 10,
        alignSelf: 'center',
        paddingLeft: 0,
    },
    profileArea: {
        backgroundColor: 'gray',
        height: '80%',
        width: '15%',
        borderRadius: 100,
        alignSelf: 'center'
    },
})