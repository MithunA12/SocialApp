import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Image, TouchableOpacity, TextInput, Button } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { doc, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { auth, db } from '../firebase/config';

function Post({ postId, postImageSource, profileImageSource, name, caption, initialLikes = 0, userLiked = false, timestamp, initialComments = [] }) {
    const [likes, setLikes] = useState(initialLikes);
    const [liked, setLiked] = useState(userLiked);
    const [comment, setComment] = useState('');
    const [comments, setComments] = useState(initialComments);

    useEffect(() => {
        setLikes(initialLikes);
        setLiked(userLiked);
        setComments(initialComments);
    }, [postId]); // Run only when `postId` changes

    const handleLike = async () => {
        const user = auth.currentUser;
        if (!user) {
            return;
        }

        const postRef = doc(db, "posts", postId);

        if (liked) {
            setLikes((prevLikes) => prevLikes - 1);
            setLiked(false);
            await updateDoc(postRef, {
                likes: arrayRemove(user.uid)
            });
        } else {
            setLikes((prevLikes) => prevLikes + 1);
            setLiked(true);
            await updateDoc(postRef, {
                likes: arrayUnion(user.uid)
            });
        }
    };

    const handleAddComment = async () => {
        if (comment.trim() === '') {
            return;
        }

        const user = auth.currentUser;
        if (!user) {
            return;
        }

        const postRef = doc(db, "posts", postId);
        const newComment = {
            text: comment,
            userId: user.uid,
            username: name,
            timestamp: new Date(),
        };

        await updateDoc(postRef, {
            comments: arrayUnion(newComment),
        });

        setComments([...comments, newComment]);
        setComment('');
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
                        <View style={styles.profileImagePlaceholder} />
                    )}
                </View>
                <Text style={styles.usernameText}>{name}</Text>
            </View>
            <View style={styles.innerContainer}>
                {postImageSource?.uri ? (
                    <Image
                        style={styles.postImageStyle}
                        source={postImageSource}
                        resizeMode="cover"
                    />
                ) : null}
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
                {comments.map((comment, index) => (
                    <Text key={index} style={styles.commentText}>{comment.username}: {comment.text}</Text>
                ))}
            </View>
            <TextInput
                style={styles.commentInput}
                value={comment}
                onChangeText={setComment}
                placeholder="Add a comment..."
                placeholderTextColor="#888"
            />
            <Button title="Post Comment" onPress={handleAddComment} />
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
    profileImagePlaceholder: {
        width: '100%',
        height: '100%',
        borderRadius: 25,
        backgroundColor: '#ccc',
    },
    postImageStyle: {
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
    commentText: {
        color: 'white',
        marginBottom: 5,
    },
    commentInput: {
        width: '90%',
        padding: 10,
        color: 'white',
        backgroundColor: '#333',
        borderRadius: 10,
        marginTop: 10,
    },
});

export default Post;
