# Worldview

A social app for political discourse, built with React Native and Expo and published on iOS. I designed and built it as the sole developer, from the first screen through App Store review.

A place for political discussion needs more than a feed. It has to handle abuse and give people control of their accounts before it can ship, so blocking, reporting and account deletion are part of the app rather than an afterthought.

## Features

- **Accounts.** Email and password sign-up with a unique-username check, sign-in, and password reset. New users accept the EULA before they can create an account.
- **Posts.** A photo or video from the device library with a caption.
- **Feed.** Posts update in real time through Firestore listeners, with likes and comments.
- **Profiles.** Profile picture, your own posts, follow and unfollow, and a follower count.
- **Search.** Prefix search over usernames.
- **Blocking.** Blocking a user removes their posts from your feed.
- **Reporting.** Reporting a post records it for review.
- **Account deletion.** Deleting an account removes the user's posts, uploaded media, profile picture, user record and sign-in.

## Stack

| Layer | Choice |
| --- | --- |
| App | React Native 0.74, Expo SDK 51, React 18 |
| Navigation | React Navigation: a native stack (Login, Sign Up, Main, User Profile) around bottom tabs (Home, Create Post, Search, Profile) |
| Backend | Firebase Authentication, Cloud Firestore, Cloud Storage (Firebase JS SDK v10) |
| Media | `expo-image-picker` for selection, `expo-av` for video playback |
| Build and release | EAS Build with development, preview and production profiles |

## Data model

```
users/{uid}        uid, email, username, name, notify, uri,
                   followers[], following[], blockedUsers[]
posts/{postId}     userId, mediaUrl, mediaType, caption, timestamp,
                   likes[]  (user ids)
                   comments[]  ({ comment, user, timestamp })
reports/{postId}   reportedBy, postId, timestamp

Storage
  profilePictures/{uid}
  posts/{uid}/{timestamp}.{ext}
```

## Project layout

```
app/
  index.js            navigation: auth stack and main tabs
  screens/            Login, SignUp, Home, CreatePost, Search, Profile, UserProfile
  components/         Post, UserPost, IconTextButton
  firebase/config.js  Firebase setup and data helpers
  config/colors.js    light and dark palettes
app.config.js         Expo config, permissions, bundle identifiers
eas.json              EAS Build profiles
ios/, android/        native projects
```

## Run it

The app uses native modules (`expo-dev-client`, React Native Firebase), so it runs in a development build, not in Expo Go.

```bash
npm install
npx expo run:ios        # needs macOS and Xcode
npx expo run:android    # needs Android Studio
```

To build with EAS instead:

```bash
eas build --profile development --platform ios
```

To point the app at your own Firebase project, replace the config object in `app/firebase/config.js` and `ios/GoogleService-Info.plist`, then enable Email/Password sign-in, Firestore and Storage in that project.

## Limits

- The home feed listens to the whole `posts` collection. That was fine at launch scale; a larger app needs queries with ordering and pagination.
- Likes, comments, followers and blocks are arrays on a document. Past a few thousand entries these belong in subcollections.
- Reports are stored for manual review. There is no in-app moderation console.
- Account deletion needs a recent sign-in, so the app may ask the user to log in again first.
- There are no automated tests yet.
- The Firebase config in this repo identifies the project and is not a secret. Access is controlled by Firebase Security Rules, which live in the Firebase console and not in this repo.
