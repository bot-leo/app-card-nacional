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
import { register as registerService } from '../../services/authService';

type Campo = {
    key: string;
    label: string;
    placeholder: string;
    icon: keyof typeof Ionicons.glyphMap;
    keyboard?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
    secure?: boolean;
    mask?: 'cpf' | 'data';
};

const campos: Campo[] = [
    { key: 'nomeCompleto', label: 'Nome completo', placeholder: 'Seu nome completo', icon: 'person-outline' },
    { key: 'dataNascimento', label: 'Data de nascimento', placeholder: 'DD/MM/AAAA', icon: 'calendar-outline', keyboard: 'numeric', mask: 'data' },
    { key: 'cpf', label: 'CPF', placeholder: '000.000.000-00', icon: 'card-outline', keyboard: 'numeric', mask: 'cpf' },
    { key: 'email', label: 'Email', placeholder: 'seu@email.com', icon: 'mail-outline', keyboard: 'email-address' },
    { key: 'senha', label: 'Senha', placeholder: 'Mínimo 6 caracteres', icon: 'lock-closed-outline', secure: true },
];

const planos = ['Básico', 'Premium'];

function mascaraCPF(valor: string) {
    return valor
        .replace(/\D/g, '')
        .slice(0, 11)
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

function mascaraData(valor: string) {
    return valor
        .replace(/\D/g, '')
        .slice(0, 8)
        .replace(/(\d{2})(\d)/, '$1/$2')
        .replace(/(\d{2})(\d)/, '$1/$2');
}

export default function Register() {
    const [form, setForm] = useState<Record<string, string>>({
        nomeCompleto: '', dataNascimento: '',cpf: '', email: '', senha: '',
    });
    const [focado, setFocado] = useState<string | null>(null);
    const [senhaVisivel, setSenhaVisivel] = useState(false);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleChange = (key: string, value: string) => {
        let val = value;
        if (key === 'cpf') val = mascaraCPF(value);
        if (key === 'dataNascimento') val = mascaraData(value);
        setForm(prev => ({ ...prev, [key]: val }));
    };

    const handleRegister = async () => {
        const obrigatorios = ['nomeCompleto', 'dataNascimento', 'cpf', 'email', 'senha'];
        const vazio = obrigatorios.find(k => !form[k]?.trim());
        if (vazio) {
            Alert.alert('Atenção', 'Preencha todos os campos para continuar.');
            return;
        }
        setLoading(true);
        console.log('Payload de registro:', form); // Log do payload antes da requisição
        try {
            // Converte DD/MM/YYYY → YYYY-MM-DD (formato ISO esperado pelo MongoDB)
            const [dia, mes, ano] = form.dataNascimento.split('/');
            const payload = {
                nomeCompleto: form.nomeCompleto,
                cpf: form.cpf.replace(/\D/g, ''),
                dataNascimento: `${ano}-${mes}-${dia}`,
                email: form.email,
                senha: form.senha,
            };
            await registerService(payload);
            Alert.alert('Cadastro realizado!', 'Você já pode fazer login com sua conta.', [
                { text: 'Entrar agora', onPress: () => router.replace('/auth/login') },
            ]);
        } catch (error: any) {
            Alert.alert('Erro ao cadastrar', error?.response?.data?.message || 'Verifique os dados e tente novamente.');
        } finally {
            setLoading(false);
        }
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
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                        <Ionicons name="arrow-back" size={22} color={Brand.primaryDark} />
                    </TouchableOpacity>
                    <View style={styles.logoCircle}>
                        <Ionicons name="car-sport" size={34} color="#fff" />
                    </View>
                    <Text style={styles.brandName}>Card Nacional</Text>
                    <Text style={styles.tagline}>Crie sua conta e tenha proteção completa</Text>
                </View>

                {/* Card de cadastro */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Criar conta</Text>

                    {campos.map(campo => (
                        <View key={campo.key}>
                            <Text style={styles.fieldLabel}>{campo.label}</Text>
                            <View style={[
                                styles.inputWrapper,
                                focado === campo.key && styles.inputWrapperFocused,
                            ]}>
                                <Ionicons
                                    name={campo.icon}
                                    size={18}
                                    color={focado === campo.key ? Brand.primary : Brand.textMuted}
                                    style={styles.inputIcon}
                                />
                                <TextInput
                                    style={styles.input}
                                    placeholder={campo.placeholder}
                                    placeholderTextColor={Brand.textMuted}
                                    value={form[campo.key]}
                                    onChangeText={v => handleChange(campo.key, v)}
                                    onFocus={() => setFocado(campo.key)}
                                    onBlur={() => setFocado(null)}
                                    keyboardType={campo.keyboard ?? 'default'}
                                    secureTextEntry={campo.secure && !senhaVisivel}
                                    autoCapitalize={campo.keyboard === 'email-address' ? 'none' : 'words'}
                                    autoCorrect={false}
                                />
                                {campo.secure && (
                                    <TouchableOpacity
                                        onPress={() => setSenhaVisivel(v => !v)}
                                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                                    >
                                        <Ionicons
                                            name={senhaVisivel ? 'eye-outline' : 'eye-off-outline'}
                                            size={18}
                                            color={Brand.textMuted}
                                        />
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>
                    ))}

                    <View style={{ marginTop: 8 }}>
                        <Button title="Criar conta" onPress={handleRegister} loading={loading} />
                    </View>

                    {/* Divisor social */}
                    <View style={styles.dividerRow}>
                        <View style={styles.dividerLine} />
                        <Text style={styles.dividerText}>ou cadastre-se com</Text>
                        <View style={styles.dividerLine} />
                    </View>

                    <View style={styles.socialRow}>
                        <TouchableOpacity
                            style={[styles.socialBtn, { borderColor: Brand.google }]}
                            activeOpacity={0.8}
                            onPress={() => Alert.alert('Em breve', 'Cadastro com Google estará disponível em breve.')}
                        >
                            <Ionicons name="logo-google" size={20} color={Brand.google} />
                            <Text style={[styles.socialText, { color: Brand.google }]}>Google</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.socialBtn, { borderColor: Brand.facebook }]}
                            activeOpacity={0.8}
                            onPress={() => Alert.alert('Em breve', 'Cadastro com Facebook estará disponível em breve.')}
                        >
                            <Ionicons name="logo-facebook" size={20} color={Brand.facebook} />
                            <Text style={[styles.socialText, { color: Brand.facebook }]}>Facebook</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Rodapé */}
                <View style={styles.footer}>
                    <Text style={styles.footerText}>Já tem uma conta? </Text>
                    <TouchableOpacity onPress={() => router.replace('/auth/login')}>
                        <Text style={styles.footerLink}>Entrar</Text>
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
        paddingHorizontal: 24,
        paddingVertical: 40,
    },
    /* Header */
    header: {
        alignItems: 'center',
        marginBottom: 28,
        position: 'relative',
    },
    backBtn: {
        position: 'absolute',
        left: 0,
        top: 0,
        padding: 4,
    },
    logoCircle: {
        width: 68,
        height: 68,
        borderRadius: 34,
        backgroundColor: Brand.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
        shadowColor: Brand.primary,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.35,
        shadowRadius: 12,
        elevation: 8,
    },
    brandName: {
        fontSize: 24,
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
        marginBottom: 16,
    },
    fieldLabel: {
        fontSize: 13,
        fontWeight: '600',
        color: Brand.textSecondary,
        marginBottom: 6,
        marginTop: 4,
    },
    /* Inputs */
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: Brand.border,
        borderRadius: 12,
        backgroundColor: '#fafafa',
        marginBottom: 12,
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
        height: 48,
        fontSize: 15,
        color: Brand.textPrimary,
    },
    /* Planos */
    planosRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 12,
    },
    planoBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1.5,
        borderColor: Brand.primary,
        borderRadius: 12,
        paddingVertical: 12,
        backgroundColor: '#fff',
    },
    planoBtnSelected: {
        backgroundColor: Brand.primary,
        borderColor: Brand.primary,
    },
    planoText: {
        fontSize: 14,
        fontWeight: '600',
        color: Brand.primary,
    },
    planoTextSelected: {
        color: '#fff',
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
