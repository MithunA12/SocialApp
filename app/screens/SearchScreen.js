import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, Image } from 'react-native';
import { SearchBar } from 'react-native-elements';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/config';
import colors from '../config/colors';

export default function SearchScreen({ navigation }) {
    const [search, setSearch] = useState('');
    const [results, setResults] = useState([]);

    useEffect(() => {
        if (search.trim() === '') {
            setResults([]);
            return;
        }

        const q = query(collection(db, "users"), where("username", ">=", search), where("username", "<=", search + '\uf8ff'));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const users = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setResults(users);
        });

        return () => unsubscribe();
    }, [search]);

    const renderItem = ({ item }) => (
        <TouchableOpacity style={styles.userContainer} onPress={() => navigation.navigate('User Profile', { userId: item.id })}>
            {item.uri && <Image source={{ uri: item.uri }} style={styles.profileImage} />}
            <Text style={styles.usernameText}>{item.username}</Text>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <SearchBar
                placeholder="Search for users..."
                onChangeText={setSearch}
                value={search}
                platform="default"
                containerStyle={styles.searchContainer}
                inputContainerStyle={styles.searchInputContainer}
                lightTheme
                round
            />
            {search.trim() !== '' && (
                <FlatList
                    data={results}
                    keyExtractor={item => item.id}
                    renderItem={renderItem}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.dark.background,
    },
    searchContainer: {
        backgroundColor: colors.dark.background,
        borderBottomColor: 'transparent',
        borderTopColor: 'transparent',
        paddingHorizontal: 10,
        paddingTop: 10,
    },
    searchInputContainer: {
        backgroundColor: colors.dark.inverseSurface,
    },
    userContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 10,
        borderBottomWidth: 1,
        borderBottomColor: colors.dark.primary,
    },
    profileImage: {
        width: 40,
        height: 40,
        borderRadius: 20,
        marginRight: 10,
    },
    usernameText: {
        fontSize: 16,
        color: colors.dark.inverseSurface,
    },
});
