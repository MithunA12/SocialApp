import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Image, FlatList, Alert } from 'react-native';
import { collection, query, where, onSnapshot, getDoc, doc } from 'firebase/firestore';
import { db, auth } from '../firebase/config';
import Post from '../components/Post';

export default function UserProfileScreen({ route }) {
    const { userId } = route.params;
    const [userData, setUserData] = useState(null);
    const [userPosts, setUserPosts] = useState([]);

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const userDocRef = doc(db, 'users', userId);
                const userDocSnapshot = await getDoc(userDocRef);
                if (userDocSnapshot.exists()) {
                    setUserData(userDocSnapshot.data());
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
        marginTop: 20,
        justifyContent: 'center',
    },
    profileImage: {
        width: 100,
        height: 100,
        borderRadius: 50,
        marginVertical: 20,
    },
    username: {
        fontSize: 22,
        fontWeight: 'bold',
    },
});
