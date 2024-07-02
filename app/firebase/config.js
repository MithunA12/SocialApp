
import { initializeApp } from "firebase/app";
import { getAuth, initializeAuth, getReactNativePersistence } from "firebase/auth"
import { ReactNativeAsyncStorage } from "firebase/auth";

const firebaseConfig = {
    apiKey: "AIzaSyCGhp5FUzlykuFjy8JD91h06lThreygeg4",
    authDomain: "socialapp-d51d7.firebaseapp.com",
    projectId: "socialapp-d51d7",
    storageBucket: "socialapp-d51d7.appspot.com",
    messagingSenderId: "1047083517639",
    appId: "1:1047083517639:web:6829befbc7cf3df32f60e2",
    // measurementId: "G-1L1JE9NV2H"
};

initializeAuth(app, {
    persistence: getReactNativePersistence(ReactNativeAsyncStorage)
})

const auth = getAuth(app);
const app = initializeApp(firebaseConfig);
export { app, auth }