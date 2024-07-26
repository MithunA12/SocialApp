import React, { useState } from 'react';
import { StyleSheet, View, TextInput, Button, Image, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { uploadMedia, createPost, auth } from '../firebase/config';
import IconTextButton from '../components/IconTextButton';

export default function CreatePostScreen({ navigation }) {
    const [media, setMedia] = useState(null);
    const [caption, setCaption] = useState('');
    const [mediaType, setMediaType] = useState('');

    const pickMedia = async () => {
        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (permissionResult.granted === false) {
            Alert.alert("You've refused to allow this app to access your photos!");
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.All,
            allowsEditing: true,
            quality: 1,
        });

        if (!result.canceled && result.assets && result.assets.length > 0) {
            const selectedAsset = result.assets[0];
            setMedia(selectedAsset);
            setMediaType(selectedAsset.type);
        }
    };

    const handleSubmit = async () => {
        const user = auth.currentUser;
        if (!user) {
            Alert.alert('Error', 'User not authenticated');
            return;
        }

        if (!media || !caption) {
            Alert.alert('Error', 'Please provide a media file and a caption');
            return;
        }

        try {
            const mediaUrl = await uploadMedia(media.uri, user.uid, mediaType);
            await createPost(user.uid, mediaUrl, caption, mediaType);
            Alert.alert('Post created successfully!');
            setMedia(null);
            setCaption('');
            navigation.navigate('Home'); // Navigate to Home or wherever appropriate
        } catch (error) {
            console.error('Error creating post:', error);
            Alert.alert('Error creating post:', error.message);
        }
    };

    return (
        <View style={styles.container}>

            <IconTextButton title="Select an image or video" onPress={pickMedia} size={30} color='white' backgroundColor={"black"} width={250} name="image-edit" />
            {media && (
                <Image source={{ uri: media.uri }} style={styles.mediaPreview} />
            )}
            <TextInput
                style={styles.input}
                placeholder="Type your caption..."
                value={caption}
                onChangeText={setCaption}
            />

            <IconTextButton title="Upload Post" onPress={handleSubmit} size={30} color='white' backgroundColor={"black"} width={250} name="image-edit" />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        margin: 10,
        marginTop: 10,
        alignItems: 'center',
        flex: 1,
        width: '100%'
    },
    mediaPreview: {
        width: 200,
        height: 200,
        marginVertical: 10,
    },
    input: {
        height: 40,
        width: '80%',
        borderColor: 'gray',
        borderWidth: 1,
        marginBottom: 20,
        paddingHorizontal: 10,
    },
    text: {
        fontSize: 22,
        color: 'black',
        alignSelf: 'center',
    },
});
