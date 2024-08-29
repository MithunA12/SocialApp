import React from 'react';
import { StyleSheet, TouchableHighlight, Text, View } from 'react-native';
import colors from '../config/colors';
import { MaterialCommunityIcons } from '@expo/vector-icons';

function IconTextButton({ title = "0", onPress,
    color = colors.light.primary, name = "food", size = 20, backgroundColor, width = 120, borderColor}) {
    return (
        <TouchableHighlight
            style={[styles.button, { backgroundColor: backgroundColor, width: width, borderColor: borderColor}]}
            onPress={onPress}
        >
            <View style={styles.view}>
                <MaterialCommunityIcons name={name} size={size} color={color} margin={5} />
                <Text style={[styles.text, { color: color }]}>{title}</Text>
            </View>

        </TouchableHighlight>
    );
}

const styles = StyleSheet.create({
    button: {
        // circle shape: height and width same, then
        // use border radius = 1/2 height
        height: 50,
        width: 120,
        borderRadius: 6,
        borderWidth: 3,
        // alignItems: 'center',
        // justifyContent: 'center',
        margin: 10,
    },
    text: {
        color: colors.darkpurple,
        fontSize: 18,
        margin: 5,
        marginTop: 10,
        marginRight: 20,
    },
    view: {
        flexDirection: 'row',
    },


})

export default IconTextButton;