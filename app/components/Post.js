import React from 'react';
import { StyleSheet, TouchableHighlight, Text, View } from 'react-native';
import colors from '../config/colors';
import { MaterialCommunityIcons } from '@expo/vector-icons';

function Post({ }) {
    return (
        <View style={styles.outerContainer}>
            <View style={styles.identifierContainer}>
                <View style={styles.profileArea}></View>
                <Text style={styles.usernameText}>Mithun A</Text>
            </View>
            <View style={styles.innerContainer}></View>
            <Text style={styles.captionText}>Blob</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    outerContainer: {
        width: '95%',
        height: 500,
        backgroundColor: 'black',
        justifyContent: 'flex-start',
        alignItems: 'center',
        borderRadius: 15,
        marginBottom: 10,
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

export default Post;