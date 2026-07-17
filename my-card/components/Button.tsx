// components/Button.tsx
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Brand } from '../constants/Colors';

interface ButtonProps {
    title: string;
    onPress: () => void;
    variant?: 'primary' | 'outline' | 'ghost';
    loading?: boolean;
    disabled?: boolean;
    fullWidth?: boolean;
}

export default function Button({
    title,
    onPress,
    variant = 'primary',
    loading = false,
    disabled = false,
    fullWidth = true,
}: ButtonProps) {
    const isPrimary = variant === 'primary';
    const isOutline = variant === 'outline';

    return (
        <TouchableOpacity
            style={[
                styles.button,
                isPrimary && styles.primary,
                isOutline && styles.outline,
                variant === 'ghost' && styles.ghost,
                (disabled || loading) && styles.disabled,
                fullWidth && styles.fullWidth,
            ]}
            onPress={onPress}
            activeOpacity={0.8}
            disabled={disabled || loading}
        >
            {loading ? (
                <ActivityIndicator color={isPrimary ? '#fff' : Brand.primary} size="small" />
            ) : (
                <Text style={[
                    styles.text,
                    isOutline && styles.textOutline,
                    variant === 'ghost' && styles.textGhost,
                ]}>
                    {title}
                </Text>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    button: {
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: 6,
    },
    fullWidth: {
        width: '100%',
    },
    primary: {
        backgroundColor: Brand.primary,
        shadowColor: Brand.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    outline: {
        backgroundColor: 'transparent',
        borderWidth: 1.5,
        borderColor: Brand.border,
    },
    ghost: {
        backgroundColor: 'transparent',
    },
    disabled: {
        opacity: 0.5,
    },
    text: {
        color: '#fff',
        textAlign: 'center',
        fontWeight: '700',
        fontSize: 16,
        letterSpacing: 0.3,
    },
    textOutline: {
        color: Brand.textPrimary,
    },
    textGhost: {
        color: Brand.primary,
        fontWeight: '600',
    },
});
