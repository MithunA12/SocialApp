import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Button, Image, FlatList, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { uploadProfilePicture, getUserDocumentData, auth, db, storage, addUserDocument } from '../firebase/config';
import { collection, query, where, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { getStorage, ref, deleteObject } from 'firebase/storage';
import UserPost from '../components/UserPost'; // Import UserPost component

export default function ProfileScreen({ navigation }) {
    const [profileImage, setProfileImage] = useState(null);
    const [userId, setUserId] = useState(null);
    const [email, setEmail] = useState('');
    const [userPosts, setUserPosts] = useState([]);

    useEffect(() => {
        const fetchUserData = async () => {
            const user = auth.currentUser;
            if (user) {
                setUserId(user.uid);
                setEmail(user.email); // Set email from auth.currentUser
                try {
                    const userData = await getUserDocumentData(user.uid);
                    if (userData && userData.uri) {
                        setProfileImage({ uri: userData.uri });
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

    const pickImage = async () => {
        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (permissionResult.granted === false) {
            Alert.alert("You've refused to allow this app to access your photos!");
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
                        email: email, // Use the email state
                        notify: true,
                        uri: imageUrl
                    };
                    await addUserDocument(userId, userData);
                    Alert.alert('Profile picture updated successfully!');
                } catch (error) {
                    console.error('Error uploading profile picture:', error);
                    Alert.alert('Error uploading profile picture:', error.message);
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

            // Extract the path from the gs:// URL
            let storagePath;
            if (mediaUrl.startsWith('gs://')) {
                storagePath = mediaUrl.replace('gs://socialapp-d51d7.appspot.com/', '');
            } else {
                const decodedUrl = decodeURIComponent(mediaUrl);
                const matches = decodedUrl.match(/\/o\/(.+)\?/);
                storagePath = matches ? matches[1] : '';
            }
            console.log(`Storage path extracted: ${storagePath}`);

            // Create a reference to the file to delete
            const storage = getStorage();
            const storageRef = ref(storage, storagePath);
            console.log(`Storage reference created: ${storageRef.fullPath}`);

            // Delete the file from Firebase Storage
            await deleteObject(storageRef)
                .then(() => {
                    console.log(`Deleted storage object at path: ${storagePath}`);
                    Alert.alert('Post deleted successfully!');
                })
                .catch((error) => {
                    console.error('Error deleting storage object:', error);
                    Alert.alert('Error deleting storage object:', error.message);
                });
        } catch (error) {
            console.error('Error deleting post:', error);
            Alert.alert('Error deleting post:', error.message);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.text}>Profile</Text>
            {profileImage && <Image source={{ uri: profileImage.uri }} style={styles.image} />}
            <Button title="Pick Profile Picture" onPress={pickImage} />
            <FlatList
                width='100%'
                data={userPosts}
                keyExtractor={item => item.id}
                renderItem={({ item }) => (
                    <UserPost
                        name={email}
                        profileImageSource={profileImage}
                        caption={item.caption}
                        mediaUrl={item.mediaUrl}
                        mediaType={item.mediaType}
                        onDelete={() => handleDeletePost(item.id, item.mediaUrl)}
                    />
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        margin: 10,
        marginTop: 20,
        alignItems: 'center',
        flex: 1,
        width: '100%'
    },
    image: {
        width: 100,
        height: 100,
        borderRadius: 50,
        marginVertical: 20,
    },
    text: {
        fontSize: 22,
        color: 'black',
        alignSelf: 'center',
    },
    postContainer: {
        marginBottom: 20,
        alignItems: 'center',
    },
});
