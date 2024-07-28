import React from 'react';
import { StyleSheet, Text, View, Image, TouchableHighlight } from 'react-native';
import { Video } from 'expo-av';
import { MaterialCommunityIcons } from '@expo/vector-icons';

function UserPost({ mediaUrl, mediaType, profileImageSource, name = "John Doe", caption = "No Caption Provided", onDelete }) {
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
                        resizeMode="cover"
                        useNativeControls
                    />
                )}
            </View>
            <Text style={styles.captionText}>{caption}</Text>
            {/* <TouchableOpacity onPress={onDelete} style={styles.deleteButton}>
                <Text style={styles.deleteButtonText}>Delete</Text>
            </TouchableOpacity> */}
            <TouchableHighlight
                style={[styles.button]}
                onPress={onDelete}
            >
                <MaterialCommunityIcons name='delete-circle-outline' size={60} color='red' margin={0} />
            </TouchableHighlight>
        </View>
    );
}

const styles = StyleSheet.create({
    outerContainer: {
        width: '95%',
        backgroundColor: 'black',
        justifyContent: 'flex-start',
        alignItems: 'center',
        borderRadius: 15,
        marginBottom: 10,
        paddingBottom: 10, // Adjust to create space for delete button
    },
    innerContainer: {
        backgroundColor: 'white',
        width: '90%',
        borderRadius: 10,
        justifyContent: 'center', // Centers the image vertically within the container
        alignItems: 'center', // Centers the image horizontally within the container
    },
    identifierContainer: {
        flexDirection: 'row',
        width: '100%',
        height: 60,
        alignSelf: 'flex-start',
        paddingLeft: 20
    },
    captionText: {
        fontSize: 20,
        color: 'white',
        marginTop: 10,
        alignSelf: 'flex-start',
        paddingLeft: 20,
    },
    usernameText: {
        fontSize: 20,
        color: 'white',
        marginLeft: 10,
        alignSelf: 'center',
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
        height: 300, // Adjust the height as needed
    },
    profileImageStyle: {
        width: '100%',
        height: '100%',
        borderRadius: 100,
    },
    deleteButton: {
        backgroundColor: 'red',
        padding: 10,
        borderRadius: 5,
        marginTop: 10,
    },
    deleteButtonText: {
        color: 'white',
        fontWeight: 'bold',
    },
});

export default UserPost;