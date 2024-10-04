import { initializeApp, getApps, getApp } from 'firebase/app';
import {
    getAuth,
    initializeAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    sendPasswordResetEmail
} from 'firebase/auth';
import { getReactNativePersistence } from 'firebase/auth/react-native';
import {
    getFirestore,
    doc,
    setDoc,
    getDoc,
    collection,
    addDoc,
    query,
    where,
    getDocs,
    updateDoc,
    arrayUnion
} from 'firebase/firestore';
import {
    getStorage,
    ref,
    uploadBytes,
    getDownloadURL
} from 'firebase/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';


// Your Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyCGhp5FUzlykuFjy8JD91h06lThreygeg4",
    authDomain: "socialapp-d51d7.firebaseapp.com",
    projectId: "socialapp-d51d7",
    storageBucket: "socialapp-d51d7.appspot.com",
    messagingSenderId: "1047083517639",
    appId: "1:1047083517639:web:6829befbc7cf3df32f60e2",
};

// Initialize Firebase
let app;
if (!getApps().length) {
    app = initializeApp(firebaseConfig);
} else {
    app = getApp();
}

// Initialize Firestore
const db = getFirestore(app);

// Initialize Firebase Auth with React Native persistence
let auth;
if (!getApps().length) {
    auth = initializeAuth(app, {
        persistence: getReactNativePersistence(AsyncStorage)
    });
} else {
    auth = getAuth(app);
}

// Initialize Firebase Storage
const storage = getStorage(app);

// Function to fetch user document data based on UID
const getUserDocumentData = async (uid) => {
    try {
        const userDocRef = doc(db, "users", uid); // Construct a DocumentReference for the user document
        const userDocSnapshot = await getDoc(userDocRef);
        if (userDocSnapshot.exists()) {
            return userDocSnapshot.data();
        } else {
            console.log("No user document found for UID:", uid);
            return null;
        }
    } catch (error) {
        console.error("Error fetching user document data:", error);
        throw error;
    }
};

// Function to check if a username already exists
const usernameExists = async (username) => {
    const q = query(collection(db, "users"), where("username", "==", username));
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty;
};

// Function to create a user with email and password and username
const registerUser = async (email, password, username, name) => {
    if (await usernameExists(username)) {
        throw new Error("Username already exists. Please choose a different username.");
    }

    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await addUserDocument(userCredential.user.uid, { email: email, username: username, name: name, notify: true, uri: '' }); // Add user document
        return userCredential.user;
    } catch (error) {
        throw error;
    }
};

// Function to sign in a user with email and password
const loginUser = async (email, password) => {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        return userCredential.user;
    } catch (error) {
        throw error;
    }
};

// Function to add a user document to Firestore
const addUserDocument = async (uid, userData) => {
    try {
        // Check if userData contains the necessary fields
        if (!userData.email) {
            throw new Error("Missing email field in userData");
        }

        // Set user document with UID as document ID
        const userDocRef = doc(db, "users", uid);
        await setDoc(userDocRef, {
            uid: uid,
            email: userData.email,
            username: userData.username,
            name: userData.name,
            notify: userData.notify || false, // Default to false if notify is not provided
            uri: userData.uri || '', // Default to empty string if uri is not provided
        });
    } catch (error) {
        console.error("Error adding document: ", error);
        throw error;
    }
};

// Function to upload profile picture
const uploadProfilePicture = async (uri, userId) => {
    try {
        const response = await fetch(uri);
        if (!response.ok) {
            throw new Error(`Failed to fetch image from URI: ${response.statusText}`);
        }
        const blob = await response.blob();

        const storageRef = ref(storage, `profilePictures/${userId}`);
        await uploadBytes(storageRef, blob);

        const downloadURL = await getDownloadURL(storageRef);
        return downloadURL;
    } catch (error) {
        console.error('Error during uploadProfilePicture:', error);
        throw error;
    }
};

// Function to upload media (image/video) for a post
const uploadMedia = async (uri, userId, mediaType) => {
    try {
        const response = await fetch(uri);
        if (!response.ok) {
            throw new Error(`Failed to fetch media from URI: ${response.statusText}`);
        }
        const blob = await response.blob();
        const fileExtension = mediaType.split('/')[1];
        const storageRef = ref(storage, `posts/${userId}/${Date.now()}.${fileExtension}`);
        await uploadBytes(storageRef, blob);
        const downloadURL = await getDownloadURL(storageRef);
        return downloadURL;
    } catch (error) {
        console.error('Error during uploadMedia:', error);
        throw error;
    }
};

// Function to create a post in Firestore
const createPost = async (userId, mediaUrl, caption, mediaType) => {
    try {
        const postCollection = collection(db, "posts");
        await addDoc(postCollection, {
            userId,
            mediaUrl,
            caption,
            mediaType,
            timestamp: new Date()
        });
    } catch (error) {
        console.error("Error creating post: ", error);
        throw error;
    }
};

// Function to add a comment to a post in Firestore
const addComment = async (postId, comment) => {
    try {
        const postDocRef = doc(db, "posts", postId);
        await updateDoc(postDocRef, {
            comments: arrayUnion({
                comment,
                timestamp: new Date()
            })
        });
    } catch (error) {
        console.error("Error adding comment: ", error);
        throw error;
    }
};

export { app, auth, db, storage, registerUser, loginUser, getUserDocumentData, addUserDocument, uploadProfilePicture, uploadMedia, createPost, addComment, usernameExists, sendPasswordResetEmail };
