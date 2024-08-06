import React from 'react';
import { StyleSheet, Text, View, Image, TouchableOpacity, TextInput, Button, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { doc, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { auth, db } from '../firebase/config';
import { useState, useEffect } from 'react';

function Post({ postId, postImageSource, profileImageSource, name, caption, initialLikes, userLiked, timestamp }) {
    const [likes, setLikes] = useState(initialLikes);
    const [liked, setLiked] = useState(userLiked);
    const [comment, setComment] = useState('');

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

    const handleAddComment = async () => {
        if (comment.trim() === '') {
            alert('Comment cannot be empty');
            return;
        }

        try {
            const postRef = doc(db, "posts", postId);
            await updateDoc(postRef, {
                comments: arrayUnion({
                    comment,
                    user: auth.currentUser.uid,
                    timestamp: new Date()
                })
            });
            alert('Comment added successfully');
            setComment('');
        } catch (error) {
            console.error('Error adding comment:', error);
            alert('Error adding comment:', error.message);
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
            <View style={styles.commentContainer}>
                <TextInput
                    style={styles.commentInput}
                    placeholder="Add a comment..."
                    value={comment}
                    onChangeText={setComment}
                />
                <Button title="Post" onPress={handleAddComment} />
            </View>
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
        justifyContent: 'center',
        alignItems: 'center',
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
        height: 300, // Adjust the height as needed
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
    commentContainer: {
        width: '90%',
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 10,
        backgroundColor: 'white',
        borderRadius: 10,
        padding: 5,
    },
    commentInput: {
        flex: 1,
        padding: 10,
        borderWidth: 1,
        borderColor: 'gray',
        borderRadius: 5,
    },
});

export default Post;
