import React from 'react';
import { StyleSheet, Text, View, Image, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { doc, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { auth, db } from '../firebase/config';
import { useState, useEffect } from 'react';
import colors from '../config/colors';

function Post({ postId, postImageSource, profileImageSource, name, caption, initialLikes, userLiked, timestamp }) {
    const [likes, setLikes] = useState(initialLikes);
    const [liked, setLiked] = useState(userLiked);

    useEffect(() => {
        setLikes(initialLikes);
        setLiked(userLiked);
    }, [initialLikes, userLiked]);

    const handleLike = async () => {
        const user = auth.currentUser;
        if (!user) {
            return;
        }

        const postRef = doc(db, "posts", postId);

        if (liked) {
            setLikes(likes - 1);
            setLiked(false);
            await updateDoc(postRef, {
                likes: arrayRemove(user.uid)
            });
        } else {
            setLikes(likes + 1);
            setLiked(true);
            await updateDoc(postRef, {
                likes: arrayUnion(user.uid)
            });
        }
    };

    const formattedDate = new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    }).format(new Date(timestamp));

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
                <Image
                    style={styles.postImageStyle}
                    source={postImageSource}
                    resizeMode="cover"
                />
            </View>
            <Text style={styles.captionText}>{caption}</Text>
            <Text style={styles.dateText}>{formattedDate}</Text>
            <View style={styles.likesContainer}>
                <TouchableOpacity onPress={handleLike}>
                    <MaterialCommunityIcons
                        name={liked ? 'heart' : 'heart-outline'}
                        size={30}
                        color={liked ? 'red' : 'white'}
                    />
                </TouchableOpacity>
                <Text style={styles.likesText}>{likes}</Text>
            </View>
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
        justifyContent: 'center',
        alignItems: 'center',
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
        marginBottom: 10,
        marginTop: 10,
        alignSelf: 'flex-start',
        paddingLeft: 20,
    },
    dateText: {
        fontSize: 16,
        color: 'white',
        marginBottom: 10,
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
    postImageStyle: {
        width: '100%',
        height: '100%',
    },
    profileImageStyle: {
        width: '100%',
        height: '100%',
        borderRadius: 100,
    },
    likesContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingLeft: 20,
    },
    likesText: {
        fontSize: 20,
        color: 'white',
        marginLeft: 10,
    },
});

export default Post;
