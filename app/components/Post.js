// Post.js
import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Image, TouchableOpacity, TextInput, Button, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Video } from 'expo-av';
import { doc, updateDoc, arrayUnion, arrayRemove, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from '../firebase/config';

function Post({ postId, mediaUrl, mediaType, profileImageSource, name, caption, initialLikes, userLiked, timestamp, userId }) {
    const [likes, setLikes] = useState(initialLikes);
    const [liked, setLiked] = useState(userLiked);
    const [comment, setComment] = useState('');
    const [comments, setComments] = useState([]);
    const currentUser = auth.currentUser;
    const isOwnPost = currentUser && currentUser.uid === userId;

    useEffect(() => {
        fetchComments();
    }, []);

    const fetchComments = async () => {
        const postRef = doc(db, "posts", postId);
        const postSnap = await getDoc(postRef);

        if (postSnap.exists()) {
            const postData = postSnap.data();
            const commentsWithUsernames = await Promise.all(
                (postData.comments || []).map(async (comment) => {
                    const userSnap = await getDoc(doc(db, "users", comment.user));
                    return {
                        ...comment,
                        username: userSnap.exists() ? userSnap.data().username : 'Unknown User',
                    };
                })
            );
            setComments(commentsWithUsernames);
        }
    };

    const handleLike = async () => {
        if (!currentUser) return;

        const postRef = doc(db, "posts", postId);
        if (liked) {
            setLikes(likes - 1);
            setLiked(false);
            await updateDoc(postRef, {
                likes: arrayRemove(currentUser.uid)
            });
        } else {
            setLikes(likes + 1);
            setLiked(true);
            await updateDoc(postRef, {
                likes: arrayUnion(currentUser.uid)
            });
        }
    };

    const handleAddComment = async () => {
        if (comment.trim() === '') {
            alert('Comment cannot be empty');
            return;
        }

        try {
            const user = auth.currentUser;
            if (!user) return;

            const newComment = {
                comment,
                user: user.uid,
                timestamp: new Date()
            };

            const postRef = doc(db, "posts", postId);
            await updateDoc(postRef, {
                comments: arrayUnion(newComment)
            });

            const userSnap = await getDoc(doc(db, "users", user.uid));
            const username = userSnap.exists() ? userSnap.data().username : 'Unknown User';

            setComments([...comments, { ...newComment, username }]);
            setComment('');
        } catch (error) {
            console.error('Error adding comment:', error);
            alert(`Error adding comment: ${error.message}`);
        }
    };

    const handleBlockUser = async () => {
        if (!currentUser) return;

        // Prevent blocking oneself
        if (isOwnPost) {
            Alert.alert('Error', 'You cannot block yourself.');
            return;
        }

        // Check if the userId exists before proceeding
        if (!userId) {
            Alert.alert('Error', 'Unable to block user. User ID is undefined.');
            return;
        }

        try {
            const userRef = doc(db, "users", currentUser.uid);
            await updateDoc(userRef, {
                blockedUsers: arrayUnion(userId)  // Add the blocked user's ID
            });
            Alert.alert('User Blocked', `${name} has been blocked. You will no longer see their posts.`);
        } catch (error) {
            console.error('Error blocking user:', error);
            Alert.alert('Error', 'Unable to block user.');
        }
    };

    const handleReportContent = async () => {
        if (!currentUser) return;

        // Prevent reporting one's own content
        if (isOwnPost) {
            Alert.alert('Error', 'You cannot report your own content.');
            return;
        }

        try {
            const reportRef = doc(db, "reports", postId);
            await setDoc(reportRef, {
                reportedBy: currentUser.uid,
                postId: postId,
                timestamp: new Date()
            });
            Alert.alert('Content Reported', 'This content has been reported and will be reviewed.');
        } catch (error) {
            console.error('Error reporting content:', error);
            Alert.alert('Error', 'Unable to report content.');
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
                    <Image
                        style={styles.profileImageStyle}
                        source={profileImageSource && profileImageSource.uri ? { uri: profileImageSource.uri } : null}
                        resizeMode="cover"
                    />
                </View>
                <Text style={styles.usernameText}>{name}</Text>
            </View>
            <View style={styles.innerContainer}>
                {mediaType.includes('image') && mediaUrl ? (
                    <Image
                        style={styles.postMediaStyle}
                        source={{ uri: mediaUrl }}
                        resizeMode="cover"
                    />
                ) : mediaType.includes('video') && mediaUrl ? (
                    <Video
                        style={styles.postMediaStyle}
                        source={{ uri: mediaUrl }}
                        resizeMode="cover"
                        shouldPlay
                        isLooping
                        useNativeControls
                    />
                ) : (
                    <Text style={styles.errorText}>Media not available</Text>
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
                        <Text style={styles.commentUsername}>{c.username}</Text>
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
            {/* Conditionally render action buttons if not the user's own post */}
            {!isOwnPost && (
                <View style={styles.actionButtons}>
                    <Button title="Block User" onPress={handleBlockUser} color="red" />
                    <Button title="Report Content" onPress={handleReportContent} color="orange" />
                </View>
            )}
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
        aspectRatio: 1,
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
    errorText: {
        fontSize: 16,
        color: 'red',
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
        padding: 5,
        marginTop: 5,
    },
    commentUsername: {
        fontWeight: 'bold',
        color: 'black',
        fontSize: 14,
    },
    commentText: {
        fontSize: 14,
        color: 'black',
        marginTop: 2,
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
    actionButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '80%',
        marginTop: 10,
    },
});

export default Post;