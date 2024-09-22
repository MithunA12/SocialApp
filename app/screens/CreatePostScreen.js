import React, { useState } from 'react';
import { StyleSheet, View, TextInput, Image, Alert, Text } from 'react-native';
import { Video } from 'expo-av';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { uploadMedia, createPost, auth } from '../firebase/config';
import colors from '../config/colors';
import IconTextButton from '../components/IconTextButton';

export default function CreatePostScreen({ navigation }) {
    const [media, setMedia] = useState(null);
    const [caption, setCaption] = useState('');
    const [mediaType, setMediaType] = useState('');
    const [fileSize, setFileSize] = useState(0);

    const pickMedia = async () => {
        try {
            const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (permissionResult.granted === false) {
                Alert.alert("You've refused to allow this app to access your media!");
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.All,
                allowsEditing: true,
                quality: 1,
            });

            if (!result.canceled && result.assets && result.assets.length > 0) {
                const selectedAsset = result.assets[0];
                const fileInfo = await FileSystem.getInfoAsync(selectedAsset.uri);

                setMedia(selectedAsset);
                setMediaType(selectedAsset.type);  // Store media type (image or video)
                setFileSize(fileInfo.size);
            }
        } catch (error) {
            console.error("Error picking media: ", error);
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

        if (fileSize > 10485760) { // 10 MB
            Alert.alert('Error', 'The file size exceeds the 10 MB limit.');
            return;
        }

        try {
            const mediaUrl = await uploadMedia(media.uri, user.uid, mediaType);  // Ensure media is uploaded
            await createPost(user.uid, mediaUrl, caption, mediaType);  // Save mediaType along with mediaUrl
            Alert.alert('Post created successfully!');
            setMedia(null);
            setCaption('');
            navigation.navigate('Home');
        } catch (error) {
            console.error('Error creating post:', error);
            Alert.alert('Error creating post:', error.message);
        }
    };

    return (
        <View style={styles.container}>
            <IconTextButton title="Pick an Image/Video" onPress={pickMedia} name={"image"} size={30} width={215} color="black"
                backgroundColor={colors.dark.onBackground} />
            {media && (
                mediaType.includes('image') ? (
                    <Image source={{ uri: media.uri }} style={styles.mediaPreview} />
                ) : (
                    <Video
                        source={{ uri: media.uri }}
                        rate={1.0}
                        volume={1.0}
                        isMuted={false}
                        resizeMode="cover"
                        shouldPlay
                        isLooping
                        style={styles.mediaPreview}
                    />
                )
            )}
            <TextInput
                style={styles.input}
                placeholder="Type your caption!"
                value={caption}
                onChangeText={setCaption}
                placeholderTextColor={colors.dark.inverseSurface}
            />
            <IconTextButton title="Post" onPress={handleSubmit} name={"publish"} size={30} width={100} color="black"
                backgroundColor={colors.dark.onBackground} />
        </View>
    );
}


const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        flex: 1,
        width: '100%',
        paddingTop: 10,
        backgroundColor: colors.dark.background,
    },
    mediaPreview: {
        width: 200,
        height: 200,
        marginVertical: 10,
    },
    input: {
        height: 40,
        width: '80%',
        borderColor: colors.dark.onBackground,
        borderWidth: 1,
        marginBottom: 20,
        paddingHorizontal: 10,
        borderRadius: 10,
    },
    text: {
        fontSize: 22,
        color: colors.dark.inverseSurface,
        alignSelf: 'center',
    },
});
