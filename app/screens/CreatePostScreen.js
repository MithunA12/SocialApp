import { StyleSheet, Text, View, Button } from 'react-native'
import React from 'react'
import Post from '../components/Post'


export default function CreatePostScreen({ navigation }) {
    return (
        <View style={styles.container}>
            <Text style={styles.text}>You can create post here</Text>
            <Post></Post>
            <Post></Post>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        margin: 10,
        marginTop: 10,
        alignItems: 'center',
    },
    text: {
        fontSize: 22,
        color: 'black',
        alignSelf: 'center',
    },
})