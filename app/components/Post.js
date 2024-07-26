import React from 'react';
import { StyleSheet, Text, View, Image } from 'react-native';
import { Video } from 'expo-av';

function Post({ mediaUrl, mediaType, profileImageSource, name = "John Doe", caption = "No Caption Provided" }) {
    return (
        <View style={styles.outerContainer}>
            <View style={styles.identifierContainer}>
                <View style={styles.profileArea}>
                    <Image
                        style={styles.profileImageStyle}
                        source={profileImageSource}
                        resizeMode="cover"
                    />
                </View>
                <Text style={styles.usernameText}>{name}</Text>
            </View>
            <View style={styles.innerContainer}>
                {mediaType.includes('image') ? (
                    <Image
                        style={styles.postMediaStyle}
                        source={{ uri: mediaUrl }}
                        resizeMode="cover"
                    />
                ) : (
                    <Video
                        style={styles.postMediaStyle}
                        source={{ uri: mediaUrl }}
                        resizeMode="contain"
                        useNativeControls
                    />
                )}
            </View>
            <Text style={styles.captionText}>{caption}</Text>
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
        justifyContent: 'center', // Centers the image vertically within the container
        alignItems: 'center', // Centers the image horizontally within the container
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
    postMediaStyle: {
        width: '100%',
        height: '100%',
    },
    profileImageStyle: {
        width: '100%',
        height: '100%',
        borderRadius: 100,
    },
});

export default Post;
