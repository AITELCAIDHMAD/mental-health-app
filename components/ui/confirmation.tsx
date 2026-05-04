import { Alert, Platform } from 'react-native';

export const Confirmation = ({
    title,
    message,
    onConfirm,
    onCancel,
}: {
    title: string;
    message: string;
    onConfirm: () => void;
    onCancel: () => void;
}) => {

    if (Platform.OS === 'web') {
        const ok = window.confirm(message);
        if (ok) onConfirm();
    } else {
        Alert.alert(
            title,
            message,
            [
                {
                    text: "Cancel",
                    style: "cancel",
                    onPress: onCancel
                },
                {
                    text: "Yes",
                    style: "destructive",
                    onPress: onConfirm
                }
            ]
        );
    }
};