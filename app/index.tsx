import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  TextInput,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../src/lib/supabase";
import AuthScreen from "../src/components/AuthScreen";

const C = {
  bg: "#090C12",
  panel: "#111722",
  panel2: "#151E2B",
  line: "#222D3D",
  text: "#F3F6FC",
  muted: "#8793A7",
  accent: "#8B7CFF",
  cyan: "#58D7E8",
  green: "#5BD6A2",
  amber: "#F2B96B",
};

const specialists = [
  { name: "El Crítico", role: "Riesgos y contradicciones", icon: "shield-checkmark", color: "#FF8E8E" },
  { name: "El Expansor", role: "Ideas y posibilidades", icon: "git-branch", color: "#B39BFF" },
  { name: "El Investigador", role: "Fuentes y verificación", icon: "search", color: "#65D8E8" },
  { name: "El Estratega", role: "Plan y prioridades", icon: "compass", color: "#F2B96B" },
  { name: "El Ingeniero", role: "Arquitectura y código", icon: "code-slash", color: "#70A7FF" },
  { name: "El Diseñador", role: "Experiencia e interfaz", icon: "color-palette", color: "#F18DCA" },
  { name: "El Tester", role: "Pruebas y fallos", icon: "bug", color: "#5BD6A2" },
  { name: "El Juez", role: "Evaluación final", icon: "scale", color: "#D3D9E4" },
] as const;

type Tab = "Inicio" | "Consejo" | "Especialistas" | "Proyectos";


export default function HomeScreen() {
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!alive) return;
      if (error) Alert.alert("Error de sesión", error.message);
      setSession(data.session);
      setChecking(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setChecking(false);
    });
    return () => {
      alive = false;
      subscription.unsubscribe();
    };
  }, []);

  if (checking) {
    return (
      <SafeAreaView style={[s.safe, { alignItems: "center", justifyContent: "center" }]}>
        <ActivityIndicator color={C.accent} size="large" />
        <Text style={{ color: C.muted, marginTop: 12, fontSize: 11 }}>Conectando con NEXUS AI...</Text>
      </SafeAreaView>
    );
  }

  return session ? <DashboardScreen /> : <AuthScreen />;
}

function DashboardScreen() {
  const [tab, setTab] = useState<Tab>("Inicio");
  const [selected, setSelected] = useState<string[]>(["El Crítico", "El Investigador", "El Estratega"]);
  const [showComposer, setShowComposer] = useState(false);
  const [idea, setIdea] = useState("");
  const [debateMode, setDebateMode] = useState<"structured" | "free">("structured");
  const [saving, setSaving] = useState(false);
  const [savedSessions, setSavedSessions] = useState<Array<{
    id: string; title: string; debate_mode: string; status: string; created_at: string;
  }>>([]);

  async function loadSessions() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data, error } = await supabase
      .from("council_sessions")
      .select("id, title, debate_mode, status, created_at")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5);
    if (error) {
      Alert.alert("No se pudo cargar el historial", error.message);
      return;
    }
    setSavedSessions(data ?? []);
  }

  useEffect(() => {
    loadSessions();
  }, []);

  const selectedLabel = useMemo(() => selected.length === 1 ? "1 especialista" : `${selected.length} especialistas`, [selected.length]);

  const toggleSpecialist = (name: string) => {
    setSelected((current) => current.includes(name) ? current.filter((item) => item !== name) : [...current, name]);
  };

  async function saveDraft() {
    const prompt = idea.trim();
    if (!prompt) {
      Alert.alert("Falta tu idea", "Escribe el contexto que quieres analizar.");
      return;
    }
    if (selected.length === 0) {
      Alert.alert("Elige especialistas", "Selecciona al menos un participante.");
      return;
    }
    setSaving(true);
    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw userError ?? new Error("Tu sesión ya no está disponible.");

      const title = prompt.replace(/\\s+/g, " ").slice(0, 70) || "Nueva sesión";
      const { data: session, error } = await supabase
        .from("council_sessions")
        .insert({
          owner_id: user.id,
          title,
          prompt,
          debate_mode: debateMode,
          status: "draft",
          round_limit: 3,
        })
        .select("id")
        .single();
      if (error) throw error;

      const keyByName: Record<string, string> = {
        "El Crítico": "critic",
        "El Expansor": "expander",
        "El Investigador": "researcher",
        "El Estratega": "strategist",
        "El Ingeniero": "engineer",
        "El Diseñador": "designer",
        "El Tester": "tester",
        "El Juez": "judge",
      };
      const { error: participantError } = await supabase.from("session_participants").insert(
        selected.map((name, index) => ({
          session_id: session.id,
          specialist_key: keyByName[name],
          sort_order: index,
        }))
      );
      if (participantError) throw participantError;

      await loadSessions();
      Alert.alert("Borrador guardado", "Tu sesión ya está guardada en NEXUS AI. El debate real se conectará en la siguiente fase.");
      setIdea("");
      setShowComposer(false);
      setTab("Inicio");
    } catch (error) {
      Alert.alert("No se pudo guardar", error instanceof Error ? error.message : "Ocurrió un error inesperado.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.shell}>
        <View style={s.topbar}>
          <View style={s.brandRow}>
            <View style={s.brandMark}><Ionicons name="aperture" size={21} color={C.accent} /></View>
            <View>
              <Text style={s.brand}>NEXUS <Text style={s.brandAccent}>AI</Text></Text>
              <Text style={s.brandSub}>CONSEJO INTELIGENTE</Text>
            </View>
          </View>
          <Pressable style={s.avatar} accessibilityLabel="Cerrar sesión" onPress={() => supabase.auth.signOut()}>
            <Text style={s.avatarText}>S</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
          <View style={s.eyebrowRow}>
            <View style={s.liveDot} />
            <Text style={s.eyebrow}>ESPACIO PRIVADO · TU CENTRO DE DECISIONES</Text>
          </View>
          <Text style={s.heroTitle}>Las ideas mejoran{ "\n" }cuando se <Text style={s.heroAccent}>confrontan.</Text></Text>
          <Text style={s.heroCopy}>Reúne especialistas, escucha perspectivas distintas y convierte el debate en un plan claro.</Text>

          <Pressable style={s.primaryButton} onPress={() => { setTab("Consejo"); setShowComposer(true); }}>
            <Ionicons name="add" size={20} color="#FFFFFF" />
            <Text style={s.primaryButtonText}>Crear una sesión</Text>
            <Ionicons name="arrow-forward" size={17} color="#FFFFFF" />
          </Pressable>

          <View style={s.statsRow}>
            <Stat value="08" label="ESPECIALISTAS" />
            <Stat value={String(selected.length).padStart(2, "0")} label="SELECCIONADOS" />
            <Stat value="∞" label="POSIBILIDADES" />
          </View>

          <SectionHeader title="Tu consejo" action="Ver equipo" onAction={() => setTab("Especialistas")} />
          <View style={s.teamCard}>
            <View style={s.teamTop}>
              <View>
                <Text style={s.cardTitle}>Equipo disponible</Text>
                <Text style={s.cardSub}>Elige quién participa en cada sesión.</Text>
              </View>
              <View style={s.countPill}><Text style={s.countText}>08 AGENTES</Text></View>
            </View>
            <View style={s.specialistGrid}>
              {specialists.slice(0, 4).map((person) => (
                <Pressable key={person.name} style={s.personMini} onPress={() => toggleSpecialist(person.name)}>
                  <View style={[s.personIcon, { borderColor: person.color + "55", backgroundColor: person.color + "14" }]}>
                    <Ionicons name={person.icon as any} size={17} color={person.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.personName}>{person.name}</Text>
                    <Text style={s.personRole} numberOfLines={1}>{person.role}</Text>
                  </View>
                  <Ionicons name={selected.includes(person.name) ? "checkmark-circle" : "ellipse-outline"} size={18} color={selected.includes(person.name) ? C.green : C.muted} />
                </Pressable>
              ))}
            </View>
            <Pressable style={s.secondaryButton} onPress={() => setTab("Especialistas")}>
              <Text style={s.secondaryButtonText}>Gestionar los 8 especialistas</Text>
              <Ionicons name="chevron-forward" size={16} color={C.muted} />
            </Pressable>
          </View>

          <SectionHeader title="Centro de sesiones" action="Historial" onAction={() => setTab("Consejo")} />
{savedSessions.length > 0 ? (
            <View style={s.sessionsList}>
              {savedSessions.map((item) => (
                <View key={item.id} style={s.sessionRow}>
                  <View style={s.sessionIcon}><Ionicons name="chatbubble-ellipses-outline" size={18} color={C.accent} /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.sessionTitle} numberOfLines={1}>{item.title}</Text>
                    <Text style={s.sessionMeta}>{item.debate_mode === "free" ? "Debate libre" : "Debate estructurado"} · {new Date(item.created_at).toLocaleDateString()}</Text>
                  </View>
                  <View style={s.draftPill}><Text style={s.draftText}>{item.status === "draft" ? "BORRADOR" : item.status.toUpperCase()}</Text></View>
                </View>
              ))}
              <Pressable style={s.secondaryButton} onPress={() => { setTab("Consejo"); setShowComposer(true); }}>
                <Text style={s.secondaryButtonText}>Crear otra sesión</Text>
                <Ionicons name="add" size={17} color={C.muted} />
              </Pressable>
            </View>
          ) :           <View style={s.emptyCard}>
            <View style={s.emptyIcon}><Ionicons name="chatbubbles-outline" size={23} color={C.accent} /></View>
            <Text style={s.emptyTitle}>Tu primera conversación empieza aquí</Text>
            <Text style={s.emptyCopy}>Todavía no hay sesiones guardadas. Crea una para reunir a tu consejo y explorar una idea.</Text>
            <Pressable onPress={() => { setTab("Consejo"); setShowComposer(true); }}>
              <Text style={s.textLink}>Preparar primera sesión <Ionicons name="arrow-forward" size={13} /></Text>
            </Pressable>
          </View>}

          <View style={s.notice}>
            <Ionicons name="lock-closed-outline" size={16} color={C.cyan} />
            <Text style={s.noticeText}>Tus proyectos y conversaciones serán privados. Las conexiones de IA se configurarán de forma segura.</Text>
          </View>
        </ScrollView>

        {tab === "Especialistas" && (
          <View style={s.overlay}>
            <View style={s.sheet}>
              <View style={s.sheetHandle} />
              <View style={s.sheetHeader}>
                <View><Text style={s.sheetTitle}>Especialistas</Text><Text style={s.sheetSub}>{selectedLabel} seleccionados</Text></View>
                <Pressable onPress={() => setTab("Inicio")}><Ionicons name="close" size={23} color={C.muted} /></Pressable>
              </View>
              <ScrollView showsVerticalScrollIndicator={false}>
                {specialists.map((person) => (
                  <Pressable key={person.name} style={s.specialistRow} onPress={() => toggleSpecialist(person.name)}>
                    <View style={[s.personIcon, { borderColor: person.color + "55", backgroundColor: person.color + "14" }]}>
                      <Ionicons name={person.icon as any} size={19} color={person.color} />
                    </View>
                    <View style={{ flex: 1 }}><Text style={s.personName}>{person.name}</Text><Text style={s.personRole}>{person.role}</Text></View>
                    <Ionicons name={selected.includes(person.name) ? "checkbox" : "square-outline"} size={21} color={selected.includes(person.name) ? C.accent : C.muted} />
                  </Pressable>
                ))}
              </ScrollView>
              <Pressable style={s.primaryButton} onPress={() => setTab("Inicio")}><Text style={s.primaryButtonText}>Confirmar selección · {selected.length}</Text></Pressable>
            </View>
          </View>
        )}

        {tab === "Consejo" && showComposer && (
          <View style={s.overlay}>
            <View style={s.sheet}>
              <View style={s.sheetHandle} />
              <View style={s.sheetHeader}>
                <View><Text style={s.sheetTitle}>Nueva sesión</Text><Text style={s.sheetSub}>Prepara el espacio de debate</Text></View>
                <Pressable onPress={() => { setShowComposer(false); setTab("Inicio"); }}><Ionicons name="close" size={23} color={C.muted} /></Pressable>
              </View>
              <View style={s.infoPanel}>
                <Ionicons name="people-outline" size={19} color={C.accent} />
                <Text style={s.infoText}>{selectedLabel} seleccionados. Elige los ocho desde el apartado Especialistas.</Text>
              </View>
              <Text style={s.fieldLabel}>CONTEXTO DE LA SESIÓN</Text>
              <TextInput
                value={idea}
                onChangeText={setIdea}
                placeholder="Describe tu idea, objetivo, dudas y restricciones..."
                placeholderTextColor="#677489"
                multiline
                textAlignVertical="top"
                style={s.ideaInput}
              />
              <Text style={s.fieldLabel}>MODO DE DEBATE</Text>
              <View style={s.modeRow}>
                <Pressable onPress={() => setDebateMode("structured")} style={debateMode === "structured" ? s.modeChipActive : s.modeChip}>
                  <Text style={debateMode === "structured" ? s.modeChipTextActive : s.modeChipText}>Estructurado</Text>
                </Pressable>
                <Pressable onPress={() => setDebateMode("free")} style={debateMode === "free" ? s.modeChipActive : s.modeChip}>
                  <Text style={debateMode === "free" ? s.modeChipTextActive : s.modeChipText}>Libre</Text>
                </Pressable>
              </View>
              <Text style={s.helperNote}>Se guardará un borrador privado con los especialistas elegidos. Las respuestas de IA aún no están activadas.</Text>
              <Pressable disabled={saving} style={[s.primaryButton, saving && { opacity: 0.6 }]} onPress={saveDraft}>
                {saving ? <ActivityIndicator color="#fff" /> : <Text style={s.primaryButtonText}>Guardar borrador</Text>}
              </Pressable>
              <Pressable style={s.secondaryButton} onPress={() => { setShowComposer(false); setTab("Inicio"); }}><Text style={s.secondaryButtonText}>Volver al inicio</Text></Pressable>
            </View>
          </View>
        )}

        <View style={s.bottomNav}>
          <NavItem icon="home" label="Inicio" active={tab === "Inicio"} onPress={() => { setTab("Inicio"); setShowComposer(false); }} />
          <NavItem icon="chatbubbles" label="Consejo" active={tab === "Consejo"} onPress={() => { setTab("Consejo"); setShowComposer(true); }} />
          <NavItem icon="people" label="Equipo" active={tab === "Especialistas"} onPress={() => { setTab("Especialistas"); setShowComposer(false); }} />
          <NavItem icon="folder" label="Proyectos" active={tab === "Proyectos"} onPress={() => { setTab("Proyectos"); setShowComposer(false); }} />
        </View>
      </View>
    </SafeAreaView>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return <View style={s.stat}><Text style={s.statValue}>{value}</Text><Text style={s.statLabel}>{label}</Text></View>;
}

function SectionHeader({ title, action, onAction }: { title: string; action: string; onAction: () => void }) {
  return <View style={s.sectionHeader}><Text style={s.sectionTitle}>{title}</Text><Pressable onPress={onAction}><Text style={s.sectionAction}>{action} <Ionicons name="chevron-forward" size={12} /></Text></Pressable></View>;
}

function NavItem({ icon, label, active, onPress }: { icon: any; label: string; active: boolean; onPress: () => void }) {
  return <Pressable onPress={onPress} style={s.navItem}><Ionicons name={icon} size={20} color={active ? C.accent : C.muted} /><Text style={[s.navLabel, active && { color: C.text }]}>{label}</Text>{active && <View style={s.navDot} />}</Pressable>;
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  shell: { flex: 1, backgroundColor: C.bg },
  topbar: { height: 66, paddingHorizontal: 21, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderBottomWidth: 1, borderBottomColor: "#18202C" },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  brandMark: { width: 38, height: 38, borderRadius: 13, backgroundColor: "#8B7CFF18", borderWidth: 1, borderColor: "#8B7CFF50", alignItems: "center", justifyContent: "center" },
  brand: { color: C.text, fontSize: 16, fontWeight: "900", letterSpacing: 2 },
  brandAccent: { color: C.accent },
  brandSub: { color: C.muted, fontSize: 8, letterSpacing: 2, marginTop: 2 },
  avatar: { width: 34, height: 34, borderRadius: 12, backgroundColor: C.panel2, borderWidth: 1, borderColor: C.line, alignItems: "center", justifyContent: "center" },
  avatarText: { color: C.text, fontWeight: "800" },
  content: { paddingHorizontal: 21, paddingTop: 24, paddingBottom: 32 },
  eyebrowRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: C.green },
  eyebrow: { color: C.muted, fontSize: 9, fontWeight: "700", letterSpacing: 1.5 },
  heroTitle: { color: C.text, fontSize: 35, lineHeight: 41, fontWeight: "800", letterSpacing: -1.3, marginTop: 16 },
  heroAccent: { color: C.accent },
  heroCopy: { color: C.muted, fontSize: 13, lineHeight: 20, marginTop: 11, maxWidth: 310 },
  primaryButton: { height: 51, borderRadius: 15, backgroundColor: C.accent, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, marginTop: 22, paddingHorizontal: 16 },
  primaryButtonText: { color: "#FFFFFF", fontSize: 13, fontWeight: "800", flex: 1, textAlign: "center" },
  statsRow: { flexDirection: "row", backgroundColor: C.panel, borderWidth: 1, borderColor: C.line, borderRadius: 15, marginTop: 18, paddingVertical: 15 },
  stat: { flex: 1, alignItems: "center", borderRightWidth: 1, borderRightColor: C.line },
  statValue: { color: C.text, fontSize: 19, fontWeight: "800" },
  statLabel: { color: C.muted, fontSize: 8, letterSpacing: 1, marginTop: 4, fontWeight: "700" },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 27, marginBottom: 12 },
  sectionTitle: { color: C.text, fontSize: 16, fontWeight: "800" },
  sectionAction: { color: C.muted, fontSize: 11, fontWeight: "600" },
  teamCard: { backgroundColor: C.panel, borderRadius: 18, borderWidth: 1, borderColor: C.line, padding: 15 },
  teamTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  cardTitle: { color: C.text, fontSize: 13, fontWeight: "800" },
  cardSub: { color: C.muted, fontSize: 10, marginTop: 4 },
  countPill: { backgroundColor: "#8B7CFF1C", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 6 },
  countText: { color: C.accent, fontSize: 8, fontWeight: "800", letterSpacing: 1 },
  specialistGrid: { gap: 2 },
  personMini: { minHeight: 49, flexDirection: "row", alignItems: "center", gap: 10, borderTopWidth: 1, borderTopColor: "#202A38", paddingVertical: 7 },
  personIcon: { width: 34, height: 34, borderRadius: 11, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  personName: { color: C.text, fontSize: 11, fontWeight: "700" },
  personRole: { color: C.muted, fontSize: 9, marginTop: 3 },
  secondaryButton: { minHeight: 43, borderTopWidth: 1, borderTopColor: C.line, marginTop: 8, paddingTop: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  secondaryButtonText: { color: "#C6CDE0", fontSize: 11, fontWeight: "700" },
  sessionsList: { backgroundColor: C.panel, borderRadius: 18, borderWidth: 1, borderColor: C.line, paddingHorizontal: 14, paddingVertical: 4 },
  sessionRow: { minHeight: 64, flexDirection: "row", alignItems: "center", gap: 11, borderBottomWidth: 1, borderBottomColor: C.line },
  sessionIcon: { width: 36, height: 36, borderRadius: 11, backgroundColor: "#8B7CFF18", alignItems: "center", justifyContent: "center" },
  sessionTitle: { color: C.text, fontSize: 11, fontWeight: "700" },
  sessionMeta: { color: C.muted, fontSize: 9, marginTop: 4 },
  draftPill: { backgroundColor: "#F2B96B18", paddingHorizontal: 7, paddingVertical: 5, borderRadius: 7 },
  draftText: { color: C.amber, fontSize: 7, fontWeight: "800", letterSpacing: 0.8 },
  emptyCard: { backgroundColor: C.panel, borderRadius: 18, borderWidth: 1, borderColor: C.line, padding: 18, alignItems: "center" },
  emptyIcon: { width: 46, height: 46, borderRadius: 15, backgroundColor: "#8B7CFF18", alignItems: "center", justifyContent: "center", marginBottom: 11 },
  emptyTitle: { color: C.text, fontSize: 13, fontWeight: "800", textAlign: "center" },
  emptyCopy: { color: C.muted, fontSize: 10, lineHeight: 16, textAlign: "center", marginTop: 7, maxWidth: 270 },
  textLink: { color: C.accent, fontSize: 11, fontWeight: "800", marginTop: 13 },
  notice: { flexDirection: "row", alignItems: "flex-start", gap: 9, marginTop: 19, padding: 13, borderRadius: 13, backgroundColor: "#58D7E810", borderWidth: 1, borderColor: "#58D7E825" },
  noticeText: { color: C.muted, fontSize: 9, lineHeight: 14, flex: 1 },
  bottomNav: { height: 66, borderTopWidth: 1, borderTopColor: "#1A2432", backgroundColor: "#0D121B", flexDirection: "row", alignItems: "center", justifyContent: "space-around", paddingHorizontal: 8 },
  navItem: { alignItems: "center", justifyContent: "center", gap: 4, minWidth: 58 },
  navLabel: { color: C.muted, fontSize: 9, fontWeight: "700" },
  navDot: { width: 3, height: 3, borderRadius: 2, backgroundColor: C.accent, position: "absolute", top: -7 },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "#00000099", justifyContent: "flex-end", zIndex: 5 },
  sheet: { backgroundColor: "#111824", borderTopLeftRadius: 25, borderTopRightRadius: 25, borderWidth: 1, borderColor: C.line, paddingHorizontal: 21, paddingTop: 10, paddingBottom: 28, maxHeight: "83%" },
  sheetHandle: { width: 38, height: 4, borderRadius: 3, backgroundColor: "#3B4657", alignSelf: "center", marginBottom: 18 },
  sheetHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 18 },
  sheetTitle: { color: C.text, fontSize: 21, fontWeight: "800" },
  sheetSub: { color: C.muted, fontSize: 11, marginTop: 4 },
  specialistRow: { minHeight: 60, flexDirection: "row", alignItems: "center", gap: 12, borderBottomWidth: 1, borderBottomColor: C.line },
  infoPanel: { flexDirection: "row", gap: 10, alignItems: "center", padding: 13, borderRadius: 13, backgroundColor: "#8B7CFF15", marginBottom: 20 },
  infoText: { color: "#C5CBE0", fontSize: 11, lineHeight: 16, flex: 1 },
  fieldLabel: { color: C.muted, fontSize: 9, fontWeight: "800", letterSpacing: 1.3, marginBottom: 9 },
  ideaInput: { minHeight: 105, padding: 13, borderRadius: 13, borderWidth: 1, borderColor: C.line, backgroundColor: C.bg, marginBottom: 18, color: C.text, fontSize: 12, lineHeight: 18 },
  modeRow: { flexDirection: "row", gap: 9, marginBottom: 13 },
  modeChipActive: { borderRadius: 9, backgroundColor: "#8B7CFF25", borderWidth: 1, borderColor: "#8B7CFF70", paddingHorizontal: 13, paddingVertical: 9 },
  modeChip: { borderRadius: 9, backgroundColor: C.panel2, borderWidth: 1, borderColor: C.line, paddingHorizontal: 13, paddingVertical: 9 },
  modeChipTextActive: { color: "#C8C0FF", fontSize: 10, fontWeight: "800" },
  modeChipText: { color: C.muted, fontSize: 10, fontWeight: "700" },
  helperNote: { color: C.muted, fontSize: 10, lineHeight: 15, marginBottom: 7 },
});
