// HomeScreen.js
import { StyleSheet, View, FlatList } from 'react-native';
import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, doc, getDoc } from "firebase/firestore";
import { auth, db } from '../firebase/config';
import Post from '../components/Post';
import colors from '../config/colors';

export default function HomeScreen({ navigation }) {
    const [posts, setPosts] = useState([]);
    const [users, setUsers] = useState({});
    const [blockedUsers, setBlockedUsers] = useState([]);

    useEffect(() => {
        // Listen to the current user's blockedUsers
        const user = auth.currentUser;
        if (!user) return;

        const userRef = doc(db, "users", user.uid);
        const unsubscribeBlocked = onSnapshot(userRef, (docSnap) => {
            if (docSnap.exists()) {
                setBlockedUsers(docSnap.data().blockedUsers || []);
            }
        });

        return () => unsubscribeBlocked();
    }, []);

    useEffect(() => {
        // Fetch posts
        const unsubscribePosts = onSnapshot(collection(db, "posts"), (snapshot) => {
            const postData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setPosts(postData);
        });

        return () => unsubscribePosts();
    }, []);

    useEffect(() => {
        // Fetch users
        const fetchUserData = async (userId) => {
            const userDocRef = doc(db, "users", userId);
            const userDocSnapshot = await getDoc(userDocRef);
            if (userDocSnapshot.exists()) {
                return userDocSnapshot.data();
            } else {
                console.log("No user document found for UID:", userId);
                return null;
            }
        };

        const loadUsersData = async () => {
            const userIds = posts.map(post => post.userId);
            const uniqueUserIds = [...new Set(userIds)];
            const usersData = {};

            for (const userId of uniqueUserIds) {
                // Skip fetching data for blocked users
                if (blockedUsers.includes(userId)) continue;

                const userData = await fetchUserData(userId);
                if (userData) {
                    usersData[userId] = userData;
                }
            }

            setUsers(usersData);
        };

        if (posts.length > 0) {
            loadUsersData();
        }
    }, [posts, blockedUsers]);

    // Filter out posts from blocked users
    const filteredPosts = posts.filter(post => !blockedUsers.includes(post.userId));

    return (
        <View style={styles.container}>
            <FlatList
                width='100%'
                data={filteredPosts}
                keyExtractor={item => item.id}
                renderItem={({ item }) => (
                    <Post
                        postId={item.id}
                        name={users[item.userId]?.username || "Unknown User"}
                        profileImageSource={{ uri: users[item.userId]?.uri || '' }}
                        caption={item.caption}
                        mediaUrl={item.mediaUrl}
                        mediaType={item.mediaType}
                        initialLikes={item.likes?.length || 0}
                        userLiked={item.likes?.includes(auth.currentUser?.uid) || false}
                        timestamp={item.timestamp.toDate()}
                        userId={item.userId} // Pass userId prop
                    />
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingRight: 10,
        paddingLeft: 10,
        paddingTop: 15,
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
        width: '100%',
        backgroundColor: colors.dark.background,
    },
    text: {
        fontSize: 22,
        color: 'black',
        alignSelf: 'center',
    },
});