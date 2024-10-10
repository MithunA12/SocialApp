// CreatePostScreen.js

import React, { useState } from 'react';
import {
    StyleSheet,
    View,
    TextInput,
    Image,
    Alert,
    Text,
    Linking,
    Platform,
} from 'react-native';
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
            // Request media library permissions
            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert(
                    'Permission Denied',
                    'This app requires access to your photo library to select photos and videos. The selected photos and videos will be used to create the post and subsequently be shown to other users. Please enable permissions in settings.',
                    [
                        { text: 'Cancel', style: 'cancel' },
                        {
                            text: 'Open Settings',
                            onPress: () => {
                                if (Platform.OS === 'ios') {
                                    Linking.openURL('app-settings:');
                                } else {
                                    Linking.openSettings();
                                }
                            },
                        },
                    ]
                );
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
                setMediaType(selectedAsset.type); // Store media type (image or video)
                setFileSize(fileInfo.size);
            }
        } catch (error) {
            console.error('Error picking media: ', error);
            Alert.alert('Error', 'An error occurred while picking the media.');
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

        if (fileSize > 6485760) {
            // 6 MB
            Alert.alert('Error', 'The file size exceeds the 6 MB limit.');
            return;
        }

        try {
            const mediaUrl = await uploadMedia(media.uri, user.uid, mediaType); // Ensure media is uploaded
            await createPost(user.uid, mediaUrl, caption, mediaType); // Save mediaType along with mediaUrl
            Alert.alert('Success', 'Post created successfully!');
            setMedia(null);
            setCaption('');
            navigation.navigate('Home');
        } catch (error) {
            console.error('Error creating post:', error);
            Alert.alert('Error', 'An error occurred while creating the post.');
        }
    };

    return (
        <View style={styles.container}>
            <IconTextButton
                title="Pick an Image/Video"
                onPress={pickMedia}
                name={'image'}
                size={30}
                width={215}
                color="black"
                backgroundColor={colors.dark.onBackground}
            />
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
            <IconTextButton
                title="Post"
                onPress={handleSubmit}
                name={'publish'}
                size={30}
                width={100}
                color="black"
                backgroundColor={colors.dark.onBackground}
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
        color: colors.dark.inverseSurface,
    },
    text: {
        fontSize: 22,
        color: colors.dark.inverseSurface,
        alignSelf: 'center',
    },
});