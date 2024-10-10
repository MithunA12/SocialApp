// ProfileScreen.js
import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Image, FlatList, Alert, Button, TouchableOpacity } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { 
    uploadProfilePicture, 
    getUserDocumentData, 
    auth, 
    db, 
    storage, 
    addUserDocument 
} from '../firebase/config';
import { 
    collection, 
    query, 
    where, 
    onSnapshot, 
    deleteDoc, 
    doc, 
    getDoc 
} from 'firebase/firestore';
import { ref, deleteObject } from 'firebase/storage';
import UserPost from '../components/UserPost';
import IconTextButton from '../components/IconTextButton';
import colors from '../config/colors';

export default function ProfileScreen({ navigation }) {
    const [profileImage, setProfileImage] = useState(null);
    const [userId, setUserId] = useState(null);
    const [username, setUsername] = useState('');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [userPosts, setUserPosts] = useState([]);
    const [users, setUsers] = useState({});

    useEffect(() => {
        const fetchUserData = async () => {
            const user = auth.currentUser;
            if (user) {
                setUserId(user.uid);
                try {
                    const userData = await getUserDocumentData(user.uid);
                    if (userData) {
                        setUsername(userData.username);
                        setName(userData.name);
                        setEmail(userData.email);
                        if (userData.uri) {
                            setProfileImage({ uri: userData.uri });
                        }
                    }
                } catch (error) {
                    console.error("Error fetching user data: ", error);
                }
            }
        };

        fetchUserData();
    }, []);

    useEffect(() => {
        if (userId) {
            const q = query(collection(db, "posts"), where("userId", "==", userId));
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

    useEffect(() => {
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
            const userIds = userPosts.map(post => post.userId);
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

        if (userPosts.length > 0) {
            loadUsersData();
        }
    }, [userPosts]);

    const handleSignOut = async () => {
        try {
            await auth.signOut();
            navigation.navigate("Login");
        } catch (error) {
            console.error("Error signing out: ", error);
            Alert.alert("Error", "Unable to sign out. Please try again.");
        }
    };

    const pickImage = async () => {
        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (permissionResult.granted === false) {
            Alert.alert("Permission Denied", "You've refused to allow this app to access your photos!");
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1,
        });

        if (!result.canceled && result.assets && result.assets.length > 0) {
            const selectedAsset = result.assets[0];
            setProfileImage(selectedAsset);

            if (userId) {
                try {
                    const imageUrl = await uploadProfilePicture(selectedAsset.uri, userId);
                    const userData = {
                        email: email,
                        username: username,
                        name: name,
                        notify: true,
                        uri: imageUrl
                    };
                    await addUserDocument(userId, userData);
                    Alert.alert('Success', 'Profile picture updated successfully!');
                } catch (error) {
                    console.error('Error uploading profile picture:', error);
                    Alert.alert('Error', `Error uploading profile picture: ${error.message}`);
                }
            } else {
                Alert.alert('Error', 'User ID is null');
            }
        }
    };

    const handleDeletePost = async (postId, mediaUrl) => {
        try {
            console.log(`Deleting post with ID: ${postId} and media URL: ${mediaUrl}`);

            // Delete from Firestore
            await deleteDoc(doc(db, "posts", postId));
            console.log(`Deleted Firestore document with id: ${postId}`);

            let storagePath;
            if (mediaUrl.startsWith('gs://')) {
                storagePath = mediaUrl.replace('gs://socialapp-d51d7.appspot.com/', '');
            } else {
                const decodedUrl = decodeURIComponent(mediaUrl);
                const matches = decodedUrl.match(/\/o\/(.+)\?/);
                storagePath = matches ? matches[1] : '';
            }
            console.log(`Storage path extracted: ${storagePath}`);

            try {
                const storageRef = ref(storage, storagePath);
                console.log(`Storage reference created: ${storageRef.fullPath}`);

                await deleteObject(storageRef)
                    .then(() => {
                        console.log(`Deleted storage object at path: ${storagePath}`);
                        Alert.alert('Success', 'Post deleted successfully!');
                    })
                    .catch((error) => {
                        console.error('Error deleting storage object:', error);
                        Alert.alert('Error', `Error deleting storage object: ${error.message}`);
                    });
            } catch (err) {
                console.error('Error creating storage reference:', err);
                throw err;
            }
        } catch (error) {
            console.error('Error deleting post:', error);
            Alert.alert('Error', `Error deleting post: ${error.message}`);
        }
    };

    // New Function: Handle Account Deletion
    const handleDeleteAccount = () => {
        Alert.alert(
            "Delete Account",
            "Are you sure you want to delete your account? This action cannot be undone.",
            [
                { text: "Cancel", style: "cancel" },
                { text: "Delete", style: "destructive", onPress: confirmDeleteAccount },
            ]
        );
    };

    const confirmDeleteAccount = async () => {
        try {
            const user = auth.currentUser;
            if (!user) {
                Alert.alert("Error", "No user is currently logged in.");
                return;
            }

            // Optional: Reauthentication Step
            // Firebase requires recent authentication to delete accounts.
            // Implement reauthentication here if necessary.

            // Delete all user posts
            const deletePromises = userPosts.map(post => handleDeletePost(post.id, post.mediaUrl));
            await Promise.all(deletePromises);
            console.log("All user posts have been deleted.");

            // Delete profile picture from storage
            if (profileImage && profileImage.uri) {
                const imageUrl = profileImage.uri;
                let storagePath;
                if (imageUrl.startsWith('gs://')) {
                    storagePath = imageUrl.replace('gs://socialapp-d51d7.appspot.com/', '');
                } else {
                    const decodedUrl = decodeURIComponent(imageUrl);
                    const matches = decodedUrl.match(/\/o\/(.+)\?/);
                    storagePath = matches ? matches[1] : '';
                }

                if (storagePath) {
                    const storageRef = ref(storage, storagePath);
                    await deleteObject(storageRef);
                    console.log("Profile picture deleted from storage.");
                }
            }

            // Delete user document from Firestore
            await deleteDoc(doc(db, "users", user.uid));
            console.log("User document deleted from Firestore.");

            // Delete user authentication
            await user.delete();
            console.log("User authentication deleted.");

            Alert.alert("Account Deleted", "Your account has been deleted successfully.");

            // Navigate to the Login screen or any other appropriate screen
            navigation.navigate("Login");
        } catch (error) {
            console.error("Error deleting account: ", error);
            if (error.code === 'auth/requires-recent-login') {
                Alert.alert(
                    "Reauthentication Required",
                    "Please log in again to delete your account.",
                    [
                        { text: "Cancel", style: "cancel" },
                        { text: "Log In", onPress: () => navigation.navigate("Login") },
                    ]
                );
            } else {
                Alert.alert("Error", `Unable to delete account: ${error.message}`);
            }
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.usernameText}>{username}</Text>
            {profileImage && <Image source={{ uri: profileImage.uri }} style={styles.image} />}
            <Text style={styles.nameText}>{name}</Text>
            <IconTextButton 
                title="Edit Profile Picture" 
                onPress={pickImage} 
                name={"camera-account"} 
                size={30} 
                color='white' 
                backgroundColor={"black"} 
                width={200} 
            />
            <IconTextButton 
                title="Sign Out" 
                onPress={handleSignOut} 
                name={"logout"} 
                size={30} 
                color='white' 
                backgroundColor={"black"} 
                width={125} 
            />
            {/* New Button: Delete Account */}
            <TouchableOpacity 
                style={styles.deleteAccountButton} 
                onPress={handleDeleteAccount}
            >
                <Text style={styles.deleteAccountText}>Delete Account</Text>
            </TouchableOpacity>
            <FlatList
                width='100%'
                data={userPosts}
                keyExtractor={item => item.id}
                renderItem={({ item }) => (
                    <UserPost
                        postId={item.id}
                        name={username}
                        profileImageSource={profileImage}
                        caption={item.caption}
                        mediaUrl={item.mediaUrl}
                        mediaType={item.mediaType}
                        initialLikes={item.likes?.length || 0}
                        userLiked={item.likes?.includes(auth.currentUser?.uid) || false}
                        timestamp={item.timestamp?.toDate()}
                        onDelete={() => handleDeletePost(item.id, item.mediaUrl)}
                    />
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        flex: 1,
        width: '100%',
        paddingTop: 10,
        paddingRight: 10,
        paddingLeft: 10,
        backgroundColor: colors.dark.background,
    },
    image: {
        width: 100,
        height: 100,
        borderRadius: 50,
        marginVertical: 10,
    },
    usernameText: {
        fontSize: 22,
        color: colors.dark.inverseSurface,
        alignSelf: 'center',
    },
    nameText: {
        fontSize: 18,
        color: colors.dark.primary,
        alignSelf: 'center',
        marginVertical: 10,
    },
    postContainer: {
        marginBottom: 20,
        alignItems: 'center',
    },
    deleteAccountButton: {
        marginTop: 15,
        backgroundColor: 'red',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 5,
        marginBottom: 10,
    },
    deleteAccountText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
});