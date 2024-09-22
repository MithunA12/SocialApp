import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Image, FlatList, Alert } from 'react-native';
import { collection, query, where, onSnapshot, getDoc, doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { Button } from 'react-native-elements';
import { db, auth } from '../firebase/config';
import Post from '../components/Post';
import colors from '../config/colors';

export default function UserProfileScreen({ route }) {
    const { userId } = route.params;
    const [userData, setUserData] = useState(null);
    const [userPosts, setUserPosts] = useState([]);
    const [isFollowing, setIsFollowing] = useState(false);
    const [followersCount, setFollowersCount] = useState(0);

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const userDocRef = doc(db, 'users', userId);
                const userDocSnapshot = await getDoc(userDocRef);
                if (userDocSnapshot.exists()) {
                    const data = userDocSnapshot.data();
                    setUserData(data);
                    setFollowersCount(data.followers?.length || 0);
                    const currentUserId = auth.currentUser.uid;
                    setIsFollowing(data.followers?.includes(currentUserId));
                } else {
                    Alert.alert('Error', 'User not found');
                }
            } catch (error) {
                console.error('Error fetching user data:', error);
                Alert.alert('Error fetching user data:', error.message);
            }
        };

        fetchUserData();
    }, [userId]);

    useEffect(() => {
        if (userId) {
            const q = query(collection(db, 'posts'), where('userId', '==', userId));
            const unsubscribe = onSnapshot(q, (snapshot) => {
                const posts = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));
                setUserPosts(posts);
            });

            return () => unsubscribe();
        }
    }, [userId]);

    const handleFollowToggle = async () => {
        const currentUserId = auth.currentUser.uid;
        const profileUserId = userId;

        if (currentUserId === profileUserId) {
            Alert.alert('Error', 'You cannot follow yourself.');
            return;
        }

        try {
            const currentUserRef = doc(db, 'users', currentUserId);
            const profileUserRef = doc(db, 'users', profileUserId);

            if (isFollowing) {
                // Unfollow logic
                await updateDoc(currentUserRef, {
                    following: arrayRemove(profileUserId)
                });
                await updateDoc(profileUserRef, {
                    followers: arrayRemove(currentUserId)
                });
                setIsFollowing(false);
                setFollowersCount(followersCount - 1);
            } else {
                // Follow logic
                await updateDoc(currentUserRef, {
                    following: arrayUnion(profileUserId)
                });
                await updateDoc(profileUserRef, {
                    followers: arrayUnion(currentUserId)
                });
                setIsFollowing(true);
                setFollowersCount(followersCount + 1);
            }
        } catch (error) {
            console.error('Error updating follow status:', error);
            Alert.alert('Error', 'Something went wrong while updating follow status.');
        }
    };

    if (!userData) {
        return (
            <View style={styles.container}>
                <Text>Loading...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.username}>{userData.username}</Text>
            <Image source={{ uri: userData.uri }} style={styles.profileImage} />
            <Text style={styles.nameText}>{userData.name}</Text>
            <Text style={styles.followersText}>{followersCount} Followers</Text>
            {userId !== auth.currentUser.uid && (
                <Button
                    title={isFollowing ? 'Unfollow' : 'Follow'}
                    onPress={handleFollowToggle}
                    buttonStyle={styles.followButton}
                />
            )}
            <FlatList
                width='100%'
                data={userPosts}
                keyExtractor={item => item.id}
                renderItem={({ item }) => (
                    <Post
                        postId={item.id}
                        name={userData.username}
                        profileImageSource={{ uri: userData.uri }}
                        caption={item.caption}
                        mediaUrl={item.mediaUrl}
                        mediaType={item.mediaType}
                        initialLikes={item.likes?.length || 0}
                        userLiked={Array.isArray(item.likes) && item.likes.includes(auth.currentUser?.uid)}
                        timestamp={item.timestamp.toDate()}
                    />
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.dark.background,
        paddingTop: 15,
    },
    profileImage: {
        width: 100,
        height: 100,
        borderRadius: 50,
        marginVertical: 10,
    },
    username: {
        fontSize: 22,
        fontWeight: 'bold',
        color: colors.dark.inverseSurface,
    },
    nameText: {
        fontSize: 18,
        color: colors.dark.primary,
        alignSelf: 'center',
        marginVertical: 10,
    },
    followersText: {
        fontSize: 16,
        marginVertical: 5,
        color: colors.dark.inverseSurface,
    },
    followButton: {
        backgroundColor: "black",
        borderRadius: 5,
        paddingHorizontal: 20,
        paddingVertical: 10,
        marginBottom: 20,
        borderRadius: 6,
    },
});
