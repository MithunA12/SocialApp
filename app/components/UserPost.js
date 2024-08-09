import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Image, TouchableOpacity, TextInput, Button } from 'react-native';
import { Video } from 'expo-av';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { doc, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { auth, db } from '../firebase/config';

function UserPost({ postId, mediaUrl, mediaType, profileImageSource, name = "John Doe", caption = "No Caption Provided", initialLikes, userLiked, timestamp, initialComments = [], onDelete }) {
    const [likes, setLikes] = useState(initialLikes);
    const [liked, setLiked] = useState(userLiked);
    const [comment, setComment] = useState('');
    const [comments, setComments] = useState(initialComments);

    const handleLike = async () => {
        const user = auth.currentUser;
        if (!user) {
            return;
        }

        const postRef = doc(db, "posts", postId);

        if (liked) {
            setLikes(prevLikes => prevLikes - 1);
            setLiked(false);
            await updateDoc(postRef, {
                likes: arrayRemove(user.uid)
            });
        } else {
            setLikes(prevLikes => prevLikes + 1);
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
            const newComment = {
                comment,
                user: auth.currentUser.uid,
                timestamp: new Date()
            };

            const postRef = doc(db, "posts", postId);
            await updateDoc(postRef, {
                comments: arrayUnion(newComment)
            });

            setComments(prevComments => [...prevComments, newComment]);
            setComment('');
        } catch (error) {
            console.error('Error adding comment:', error);
            alert('Error adding comment:', error.message);
        }
    };

    const formattedDate = timestamp ? new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    }).format(new Date(timestamp)) : '';

    return (
        <View style={styles.outerContainer}>
            <View style={styles.identifierContainer}>
                <View style={styles.profileArea}>
                    {profileImageSource?.uri ? (
                        <Image
                            style={styles.profileImageStyle}
                            source={profileImageSource}
                            resizeMode="cover"
                        />
                    ) : (
                        <MaterialCommunityIcons name="account-circle" size={40} color="gray" />
                    )}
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
            <View style={styles.commentsContainer}>
                {comments.map((c, index) => (
                    <View key={index} style={styles.comment}>
                        <Text style={styles.commentText}>{c.comment}</Text>
                    </View>
                ))}
            </View>
            <View style={styles.commentContainer}>
                <TextInput
                    style={styles.commentInput}
                    placeholder="Add a comment..."
                    value={comment}
                    onChangeText={setComment}
                    placeholderTextColor="#888"
                />
                <Button title="Post" onPress={handleAddComment} />
            </View>
            <TouchableOpacity
                style={styles.deleteButton}
                onPress={onDelete}
            >
                <MaterialCommunityIcons name='delete-circle-outline' size={60} color='red' />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    outerContainer: {
        width: '100%',
        backgroundColor: 'black',
        justifyContent: 'flex-start',
        alignItems: 'center',
        borderRadius: 15,
        marginBottom: 10,
        paddingBottom: 10,
    },
    innerContainer: {
        backgroundColor: 'white',
        width: '100%',
        aspectRatio: 1, // Keeps the aspect ratio of the image
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    identifierContainer: {
        flexDirection: 'row',
        width: '100%',
        height: 60,
        alignItems: 'center',
        paddingLeft: 20,
    },
    captionText: {
        fontSize: 20,
        color: 'white',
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
    },
    profileArea: {
        backgroundColor: 'gray',
        height: 50,
        width: 50,
        borderRadius: 25,
        alignSelf: 'center',
    },
    profileImageStyle: {
        width: '100%',
        height: '100%',
        borderRadius: 25,
    },
    postMediaStyle: {
        width: '100%',
        height: '100%',
        borderRadius: 10,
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
    commentsContainer: {
        width: '100%',
        marginTop: 10,
        paddingHorizontal: 20,
    },
    comment: {
        backgroundColor: 'white',
        borderRadius: 10,
        padding: 10,
        marginTop: 5,
    },
    commentText: {
        fontSize: 16,
        color: 'black',
    },
    commentContainer: {
        width: '90%',
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 10,
        backgroundColor: '#333',
        borderRadius: 10,
        padding: 5,
    },
    commentInput: {
        flex: 1,
        padding: 10,
        color: 'white',
    },
    deleteButton: {
        marginTop: 10,
    },
});

export default UserPost;
