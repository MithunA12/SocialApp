import { StyleSheet, View, FlatList } from 'react-native';
import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, doc, getDoc } from "firebase/firestore";
import { auth, db } from '../firebase/config';
import Post from '../components/Post';
import colors from '../config/colors';

export default function HomeScreen({ navigation }) {
    const [posts, setPosts] = useState([]);
    const [users, setUsers] = useState({});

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
    }, [posts]);

    return (
        <View style={styles.container}>
            <FlatList
                width='100%'
                data={posts}
                keyExtractor={item => item.id}
                renderItem={({ item }) => (
                    <Post
                        postId={item.id}
                        name={users[item.userId]?.username || "Unknown User"}
                        profileImageSource={{ uri: users[item.userId]?.uri || '' }}
                        caption={item.caption}
                        mediaUrl={item.mediaUrl}  // Ensure mediaUrl is passed
                        mediaType={item.mediaType} // Ensure mediaType is passed
                        initialLikes={item.likes?.length || 0}
                        userLiked={item.likes?.includes(auth.currentUser?.uid) || false}
                        timestamp={item.timestamp.toDate()}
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
