import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import Button from '../../components/Button';
import { Brand } from '../../constants/Colors';
import { useAuth } from '../../context/AuthContext';
import { login as loginService } from '../../services/authService';

export default function Login() {
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [senhaVisivel, setSenhaVisivel] = useState(false);
    const [emailFocado, setEmailFocado] = useState(false);
    const [senhaFocada, setSenhaFocada] = useState(false);
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const router = useRouter();

    const handleLogin = async () => {
        if (!email.trim() || !senha.trim()) {
            Alert.alert('Atenção', 'Preencha email e senha para continuar.');
            return;
        }
        setLoading(true);
        try {
            const data = await loginService({ email: email.trim(), senha });
            await login(data);
            router.replace('/(tabs)/home');
        } catch (error: any) {
            Alert.alert('Erro ao entrar', error?.response?.data?.message || 'Verifique seus dados e tente novamente.');
        } finally {
            setLoading(false);
        }
    };

    const handleSocialLogin = (provider: string) => {
        Alert.alert('Em breve', `Login com ${provider} estará disponível em breve.`);
    };

    return (
        <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView
                contentContainerStyle={styles.scroll}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                {/* Header / Marca */}
                <View style={styles.header}>
                    <View style={styles.logoCircle}>
                        <Ionicons name="car-sport" size={40} color="#fff" />
                    </View>
                    <Text style={styles.brandName}>Card Nacional</Text>
                    <Text style={styles.tagline}>Assistência automotiva onde você estiver</Text>
                </View>

                {/* Card de login */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Entrar na sua conta</Text>

                    {/* Campo Email */}
                    <View style={[styles.inputWrapper, emailFocado && styles.inputWrapperFocused]}>
                        <Ionicons
                            name="mail-outline"
                            size={20}
                            color={emailFocado ? Brand.primary : Brand.textMuted}
                            style={styles.inputIcon}
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="Email"
                            placeholderTextColor={Brand.textMuted}
                            value={email}
                            onChangeText={setEmail}
                            onFocus={() => setEmailFocado(true)}
                            onBlur={() => setEmailFocado(false)}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            autoCorrect={false}
                        />
                    </View>

                    {/* Campo Senha */}
                    <View style={[styles.inputWrapper, senhaFocada && styles.inputWrapperFocused]}>
                        <Ionicons
                            name="lock-closed-outline"
                            size={20}
                            color={senhaFocada ? Brand.primary : Brand.textMuted}
                            style={styles.inputIcon}
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="Senha"
                            placeholderTextColor={Brand.textMuted}
                            value={senha}
                            onChangeText={setSenha}
                            onFocus={() => setSenhaFocada(true)}
                            onBlur={() => setSenhaFocada(false)}
                            secureTextEntry={!senhaVisivel}
                        />
                        <TouchableOpacity
                            onPress={() => setSenhaVisivel(v => !v)}
                            style={styles.eyeButton}
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                            <Ionicons
                                name={senhaVisivel ? 'eye-outline' : 'eye-off-outline'}
                                size={20}
                                color={Brand.textMuted}
                            />
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity style={styles.forgotContainer}>
                        <Text style={styles.forgotText}>Esqueceu a senha?</Text>
                    </TouchableOpacity>

                    <Button title="Entrar" onPress={handleLogin} loading={loading} />

                    {/* Divisor social */}
                    <View style={styles.dividerRow}>
                        <View style={styles.dividerLine} />
                        <Text style={styles.dividerText}>ou continue com</Text>
                        <View style={styles.dividerLine} />
                    </View>

                    {/* Botões sociais */}
                    <View style={styles.socialRow}>
                        <TouchableOpacity
                            style={[styles.socialBtn, { borderColor: Brand.google }]}
                            onPress={() => handleSocialLogin('Google')}
                            activeOpacity={0.8}
                        >
                            <Ionicons name="logo-google" size={20} color={Brand.google} />
                            <Text style={[styles.socialText, { color: Brand.google }]}>Google</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.socialBtn, { borderColor: Brand.facebook }]}
                            onPress={() => handleSocialLogin('Facebook')}
                            activeOpacity={0.8}
                        >
                            <Ionicons name="logo-facebook" size={20} color={Brand.facebook} />
                            <Text style={[styles.socialText, { color: Brand.facebook }]}>Facebook</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Rodapé */}
                <View style={styles.footer}>
                    <Text style={styles.footerText}>Não tem uma conta? </Text>
                    <TouchableOpacity onPress={() => router.push('/auth/register')}>
                        <Text style={styles.footerLink}>Criar conta</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    flex: {
        flex: 1,
        backgroundColor: Brand.secondary,
    },
    scroll: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingHorizontal: 24,
        paddingVertical: 40,
    },
    /* Header */
    header: {
        alignItems: 'center',
        marginBottom: 32,
    },
    logoCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: Brand.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
        shadowColor: Brand.primary,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.35,
        shadowRadius: 12,
        elevation: 8,
    },
    brandName: {
        fontSize: 28,
        fontWeight: '800',
        color: Brand.primaryDark,
        letterSpacing: 0.5,
    },
    tagline: {
        marginTop: 4,
        fontSize: 13,
        color: Brand.textSecondary,
        textAlign: 'center',
    },
    /* Card */
    card: {
        backgroundColor: Brand.white,
        borderRadius: 20,
        padding: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 16,
        elevation: 6,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: Brand.textPrimary,
        marginBottom: 20,
    },
    /* Inputs */
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: Brand.border,
        borderRadius: 12,
        backgroundColor: '#fafafa',
        marginBottom: 14,
        paddingHorizontal: 14,
    },
    inputWrapperFocused: {
        borderColor: Brand.primary,
        backgroundColor: Brand.primaryLight,
    },
    inputIcon: {
        marginRight: 10,
    },
    input: {
        flex: 1,
        height: 50,
        fontSize: 15,
        color: Brand.textPrimary,
    },
    eyeButton: {
        padding: 4,
    },
    forgotContainer: {
        alignSelf: 'flex-end',
        marginBottom: 20,
        marginTop: -4,
    },
    forgotText: {
        fontSize: 13,
        color: Brand.primary,
        fontWeight: '600',
    },
    /* Divisor */
    dividerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 20,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: Brand.divider,
    },
    dividerText: {
        marginHorizontal: 12,
        fontSize: 12,
        color: Brand.textMuted,
    },
    /* Social */
    socialRow: {
        flexDirection: 'row',
        gap: 12,
    },
    socialBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        borderWidth: 1.5,
        borderRadius: 12,
        paddingVertical: 12,
        backgroundColor: '#fff',
    },
    socialText: {
        fontSize: 14,
        fontWeight: '600',
    },
    /* Rodapé */
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 28,
    },
    footerText: {
        fontSize: 14,
        color: Brand.textSecondary,
    },
    footerLink: {
        fontSize: 14,
        color: Brand.primary,
        fontWeight: '700',
    },
});
