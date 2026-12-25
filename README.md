# NEXUS AI

Aplicación Android privada para coordinar un consejo de especialistas de IA que analizan ideas, contrastan argumentos y preparan recomendaciones.

## Estado actual

**Fase 1 — Fundación funcional.**

- [x] Repositorio privado y proyecto Supabase independientes.
- [x] Aplicación Expo + React Native + TypeScript.
- [x] Identidad visual oscura y navegación inicial.
- [x] Registro e inicio de sesión por correo con Supabase Auth.
- [x] Sesiones persistentes en el dispositivo.
- [x] Ocho especialistas seleccionables.
- [x] Guardado de borradores privados de sesiones.
- [x] Historial reciente de borradores.
- [x] Esquema Postgres con RLS y políticas por propietario.
- [x] Comprobaciones automáticas de TypeScript en GitHub Actions.
- [ ] Proyectos y archivos adjuntos desde la app.
- [ ] Configuración segura de proveedores de modelos.
- [ ] Orquestador y debates reales entre especialistas.
- [ ] Informes, historial completo y aprobaciones.
- [ ] APK de prueba y preparación de Play Store.

## Stack

- React Native + Expo + TypeScript
- Supabase Auth, Postgres, Edge Functions y Storage
- Adaptadores de proveedores de IA en el backend
- EAS Build para generar instalables Android

## Tablas creadas

- `profiles`
- `projects`
- `council_sessions`
- `session_participants`
- `session_messages`
- `session_reports`
- `specialist_model_configs`

Todas las tablas públicas tienen RLS habilitado. Las políticas limitan los datos a la cuenta propietaria; los mensajes de especialistas y los informes se reservan para el backend.

## Seguridad

La app usa únicamente la **publishable key** de Supabase, diseñada para clientes móviles. Nunca incluir claves `service_role`, claves secretas ni claves de proveedores de IA en el cliente. Las claves de los proveedores se guardarán en secretos del backend.

## Ejecutar en desarrollo

Instala las dependencias con `npm install` y arranca con `npx expo start`.

La autenticación y el guardado de borradores ya están conectados. Los especialistas todavía no ejecutan modelos ni debaten: esa integración requiere el gateway y el orquestador del backend.
