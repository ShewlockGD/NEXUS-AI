# NEXUS AI

Aplicación Android privada para coordinar un consejo de especialistas de IA que analizan ideas, contrastan argumentos y preparan recomendaciones.

## Estado actual

**Fase 1 — Base de la aplicación (en construcción).**

- [x] Repositorio y proyecto independientes.
- [x] Identidad visual inicial y estructura Expo.
- [ ] Navegación completa y pantallas principales.
- [ ] Autenticación privada con Supabase.
- [ ] Configuración segura de proveedores de modelos.
- [ ] Sesiones de consejo, turnos y debate.
- [ ] Informes, historial y aprobaciones.

## Stack previsto

- React Native + Expo + TypeScript
- Supabase Auth, Postgres, Edge Functions y Storage
- Adaptadores de proveedores de IA en el backend
- EAS Build para generar instalables Android

## Seguridad

Las claves secretas de proveedores nunca deben incluirse en el cliente Android. Las llamadas a modelos se realizarán desde funciones del servidor. Las tablas expuestas tendrán RLS y políticas de acceso específicas.

## Desarrollo

Instala dependencias con `npm install` y arranca con `npx expo start`.

La aplicación aún es una base visual: las tarjetas y acciones de muestra no representan modelos conectados ni sesiones reales hasta completar la integración del backend.
