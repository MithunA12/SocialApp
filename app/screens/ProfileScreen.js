import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Button, Image, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { uploadProfilePicture, getUserDocumentData, addUserDocument, auth } from '../firebase/config';
import IconTextButton from '../components/IconTextButton';

export default function ProfileScreen({ navigation }) {
    const [profileImage, setProfileImage] = useState(null);
    const [userId, setUserId] = useState(null);
    const [email, setEmail] = useState('');

    const signOut = () => {
        navigation.navigate("Login");
    };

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

    return (
        <View style={styles.container}>
            <Text style={styles.text}>Profile will exist here</Text>
            {profileImage && <Image source={{ uri: profileImage.uri }} style={styles.image} />}
            {/* <Button title="Pick Profile Picture" onPress={pickImage} /> */}
            <IconTextButton title="Edit Profile Picture" onPress={pickImage} size={30} color='white' backgroundColor={"black"} width={200} name="image-edit" />

            <View style={styles.buttonContainer}>
                <IconTextButton title="Sign Out" onPress={signOut} name={"logout-variant"} size={30} color='white' backgroundColor={"black"} width={130} />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        margin: 10,
        marginTop: 20,
        alignItems: 'center',
    },
    text: {
        fontSize: 22,
        color: 'black',
        alignSelf: 'center',
    },
    image: {
        width: 100,
        height: 100,
        borderRadius: 50,
        marginVertical: 20,
    },
});
