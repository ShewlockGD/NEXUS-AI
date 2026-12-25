import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "../lib/supabase";

const C = {
  bg: "#090C12",
  panel: "#111722",
  line: "#222D3D",
  text: "#F3F6FC",
  muted: "#8793A7",
  accent: "#8B7CFF",
  cyan: "#58D7E8",
};

export default function AuthScreen() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      Alert.alert("Faltan datos", "Escribe tu correo y contraseña.");
      return;
    }
    if (password.length < 8) {
      Alert.alert("Contraseña demasiado corta", "Usa al menos 8 caracteres.");
      return;
    }

    setBusy(true);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) throw error;
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
        });
        if (error) throw error;
        if (!data.session) {
          Alert.alert(
            "Revisa tu correo",
            "Supabase puede pedirte confirmar tu dirección antes de iniciar sesión."
          );
        }
      }
    } catch (error) {
      Alert.alert(
        mode === "signin" ? "No se pudo iniciar sesión" : "No se pudo crear la cuenta",
        error instanceof Error ? error.message : "Ocurrió un error inesperado."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView
        style={s.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
          <View style={s.logo}>
            <Ionicons name="aperture" size={31} color={C.accent} />
          </View>
          <Text style={s.brand}>NEXUS <Text style={s.accent}>AI</Text></Text>
          <Text style={s.kicker}>CONSEJO INTELIGENTE</Text>
          <Text style={s.title}>
            Las mejores decisiones{"\n"}empiezan con <Text style={s.accent}>perspectivas.</Text>
          </Text>
          <Text style={s.copy}>
            Accede a tu espacio privado para reunir especialistas de IA, contrastar ideas y construir planes.
          </Text>

          <View style={s.card}>
            <View style={s.tabs}>
              <Pressable onPress={() => setMode("signin")} style={[s.tab, mode === "signin" && s.tabActive]}>
                <Text style={[s.tabText, mode === "signin" && s.tabTextActive]}>Iniciar sesión</Text>
              </Pressable>
              <Pressable onPress={() => setMode("signup")} style={[s.tab, mode === "signup" && s.tabActive]}>
                <Text style={[s.tabText, mode === "signup" && s.tabTextActive]}>Crear cuenta</Text>
              </Pressable>
            </View>

            <Text style={s.label}>CORREO ELECTRÓNICO</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="tu@correo.com"
              placeholderTextColor="#657186"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              style={s.input}
            />
            <Text style={s.label}>CONTRASEÑA</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Mínimo 8 caracteres"
              placeholderTextColor="#657186"
              secureTextEntry
              autoCapitalize="none"
              style={s.input}
            />

            <Pressable disabled={busy} onPress={submit} style={[s.button, busy && s.disabled]}>
              {busy ? <ActivityIndicator color="#fff" /> : (
                <>
                  <Text style={s.buttonText}>{mode === "signin" ? "Entrar a NEXUS AI" : "Crear mi cuenta"}</Text>
                  <Ionicons name="arrow-forward" size={18} color="#fff" />
                </>
              )}
            </Pressable>
            <Text style={s.privacy}>
              <Ionicons name="lock-closed" size={12} color={C.cyan} /> Tus sesiones y proyectos están protegidos por tu cuenta.
            </Text>
          </View>
          <Text style={s.footer}>UN ESPACIO PRIVADO · TU CONSEJO, TUS DECISIONES</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  flex: { flex: 1 },
  content: { flexGrow: 1, justifyContent: "center", padding: 25, paddingVertical: 38 },
  logo: { width: 58, height: 58, borderRadius: 19, backgroundColor: "#8B7CFF18", borderWidth: 1, borderColor: "#8B7CFF55", alignItems: "center", justifyContent: "center", alignSelf: "center", marginBottom: 15 },
  brand: { color: C.text, fontSize: 22, fontWeight: "900", letterSpacing: 4, textAlign: "center" },
  accent: { color: C.accent },
  kicker: { color: C.muted, fontSize: 9, letterSpacing: 2.4, textAlign: "center", marginTop: 5 },
  title: { color: C.text, fontSize: 28, lineHeight: 35, fontWeight: "800", letterSpacing: -0.8, marginTop: 35, textAlign: "center" },
  copy: { color: C.muted, fontSize: 12, lineHeight: 19, textAlign: "center", marginTop: 12, marginBottom: 25 },
  card: { backgroundColor: C.panel, borderWidth: 1, borderColor: C.line, borderRadius: 20, padding: 17 },
  tabs: { flexDirection: "row", backgroundColor: C.bg, borderRadius: 12, padding: 4, marginBottom: 22 },
  tab: { flex: 1, paddingVertical: 11, alignItems: "center", borderRadius: 9 },
  tabActive: { backgroundColor: "#8B7CFF25", borderWidth: 1, borderColor: "#8B7CFF55" },
  tabText: { color: C.muted, fontSize: 11, fontWeight: "700" },
  tabTextActive: { color: "#D5D0FF" },
  label: { color: C.muted, fontSize: 9, letterSpacing: 1.2, fontWeight: "800", marginBottom: 8, marginTop: 10 },
  input: { minHeight: 48, borderRadius: 12, borderWidth: 1, borderColor: C.line, backgroundColor: C.bg, paddingHorizontal: 13, color: C.text, fontSize: 13 },
  button: { height: 50, borderRadius: 13, backgroundColor: C.accent, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 12, marginTop: 21, paddingHorizontal: 14 },
  buttonText: { color: "#fff", fontSize: 12, fontWeight: "800" },
  disabled: { opacity: 0.55 },
  privacy: { color: C.muted, fontSize: 9, textAlign: "center", marginTop: 16 },
  footer: { color: "#586478", fontSize: 8, letterSpacing: 1.3, textAlign: "center", marginTop: 25 },
});
