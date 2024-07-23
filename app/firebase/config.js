import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, initializeAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, getReactNativePersistence } from "firebase/auth";
import { getFirestore, doc, setDoc, getDoc } from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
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

// Function to create a user with email and password
const registerUser = async (email, password) => {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await addUserDocument(userCredential.user.uid, { email: email, notify: true, uri: '' }); // Add user document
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
        if (error instanceof Error && error.code) {
            console.error('Firebase error code:', error.code);
            console.error('Firebase error message:', error.message);
            console.error('Firebase error payload:', error.serverResponse);
        } else {
            console.error('Non-Firebase error:', error);
        }
        throw error;
    }
};

export { app, auth, db, registerUser, loginUser, getUserDocumentData, addUserDocument, uploadProfilePicture };
