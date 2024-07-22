import { StyleSheet, Text, View, FlatList } from 'react-native'
import React from 'react'
import Post from '../components/Post'

const postData = [
    {
        id: '1',
        name: 'Mithun A',
        caption: 'Awesome Graph!',
        postImageSource: require('../assets/psg_idea.png')
    },
    {
        id: '2',
        username: 'John Doe',
        caption: 'Cool Doge :)',
        // postImageSource: require('../assets/another_image.png')
    },
    // Add more posts as needed
];

export default function CreatePostScreen({ navigation }) {
    return (
        <View style={styles.container}>
            <FlatList width='100%'
                data={postData}
                keyExtractor={item => item.id}
                renderItem={({ item }) => (
                    <Post
                        name={item.name}
                        caption={item.caption}
                        postImageSource={item.postImageSource}
                    />
                )}
            />
            {/* <Post
                profileImageSource={require('../assets/anonymous_profile.webp')}
                name="Mithun"
                caption="First Caption!"></Post>
            <Post></Post> */}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        margin: 10,
        marginTop: 10,
        alignItems: 'center',
        flex: 1,
        width: '100%'
    },
    text: {
        fontSize: 22,
        color: 'black',
        alignSelf: 'center',
    },
})