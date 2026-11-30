# MASTERPLAN: pedidos360-frontend
**Evaluación Final Cloud Native — Estado Actual y Cumplimiento 100% de Rúbrica**

---

## 1. Resumen Ejecutivo

`pedidos360-frontend` es una SPA modular en Angular que actúa como panel de control backoffice para la gestión de órdenes (pedidos tecnológicos) y como interfaz de administración de la capa de mensajería/streaming (Apache Kafka y RabbitMQ). Implementa autenticación federada con AWS Cognito (OAuth 2.0 Authorization Code + PKCE) y consume las APIs protegidas en AWS API Gateway mediante JWT Bearer.

---

## 2. Evaluación contra la Rúbrica

### Requerimientos Formales

| Requerimiento | Estado | Evidencia Verificada |
| :--- | :---: | :--- |
| Componente Angular entregable vía GitHub | ✅ CUMPLE | Estructura estándar: `package.json`, `angular.json`, `tsconfig.json` |
| Código sin errores de compilación | ✅ CUMPLE | Verificado con `npm run build` (`ng build`): bundle generado en ~5s con **0 errores** |
| Código modular con vistas funcionales | ✅ CUMPLE | Componentes standalone separados: `App`, `PedidoModalsComponent`, `StreamingAdminModalComponent` + servicios `AuthService`, `PedidosService`, `StreamingAdminService` |
| Flujo de login con IDaaS (AWS Cognito) | ✅ CUMPLE | OAuth 2.0 Authorization Code + PKCE vía `angular-oauth2-oidc` |
| Uso de JWT en llamadas al backend | ✅ CUMPLE | Header `Authorization: Bearer <token>` en todos los requests HTTP |
| `.gitignore` adecuado | ✅ CUMPLE | Ignora `node_modules`, `/dist`, `/tmp`, `/.angular/cache`, `.tsupgrader/` |

---

## 3. Arquitectura Modular de Archivos

```
pedidos360-frontend/src/app/
├── app.ts                                        ← Componente raíz (estado de sesión, tabla CRUD, composición de modales)
├── app.html                                      ← Vista principal + composición de componentes hijos
├── app.css                                       ← Estilos glassmorphism dark/neón
├── app.routes.ts                                 ← Configuración de rutas Angular
├── components/
│   ├── pedido-modals/
│   │   ├── pedido-modals.component.ts            ← Componente standalone para modales Crear y Editar Pedido
│   │   └── pedido-modals.component.html
│   └── streaming-admin-modal/
│       ├── streaming-admin-modal.component.ts    ← Componente standalone para administración de Kafka & RabbitMQ
│       └── streaming-admin-modal.component.html
├── services/
│   ├── auth.service.ts                           ← OIDC PKCE con AWS Cognito + lectura de grupo Admin
│   ├── pedidos.service.ts                        ← CRUD REST `/api/pedidos` con JWT Bearer
│   └── streaming-admin.service.ts                ← Cliente REST `/api/admin/kafka/*` y `/api/admin/*` (RabbitMQ)
└── environments/
    ├── environment.ts                            ← URLs producción (API Gateway `pedidosUrl` + `adminUrl`)
    └── environment.development.ts                ← URLs desarrollo local (`localhost:8888`)
```

---

## 4. Funcionalidad Implementada

### 4.1 Autenticación AWS Cognito (PKCE) y RBAC
- `AuthService` orquesta el flujo OAuth 2.0 Authorization Code + PKCE contra Cognito Hosted UI (`us-east-1_8cvtGp65F`).
- Extrae `cognito:groups` para habilitar controles administrativos solo al grupo `Admin`.
- Overlay de bloqueo cuando no existe sesión activa y envío de `Authorization: Bearer <token>` en cada petición.

### 4.2 CRUD de Pedidos (`PedidosService` + `PedidoModalsComponent`)
- Listado sincronizado desde el backend Spring Boot / API Gateway (`GET /api/pedidos`).
- Creación (`POST /api/pedidos`), edición de estado (`PUT /api/pedidos/{id}`) y eliminación (`DELETE /api/pedidos/{id}`) protegidos por rol `Admin`.

### 4.3 Panel de Administración de Streaming (`StreamingAdminModalComponent` + `StreamingAdminService`)
Accesible desde el botón **Streaming & Colas** (solo visible para rol `Admin`):
- **Apache Kafka**:
  - Listar tópicos activos (`GET /api/admin/kafka/topics`).
  - Crear tópico con particiones y réplicas (`POST /api/admin/kafka/topics`).
  - Modificar configuraciones de tópicos (`retention.ms`, `cleanup.policy`) (`PUT /api/admin/kafka/topics/{nombre}/configs`).
  - Modificar particiones (`PUT /api/admin/kafka/topics/{nombre}/partitions`).
  - Eliminar tópico (`DELETE /api/admin/kafka/topics/{nombre}`).
  - Listar e inspeccionar Consumer Groups (`GET /api/admin/kafka/consumer-groups`).
- **RabbitMQ**:
  - Crear y eliminar bindings (`POST / DELETE /api/admin/bindings`), colas (`/api/admin/queues`) y exchanges (`/api/admin/exchanges`).

---

## 5. Verificación de Build

- `npm install` + `npm run build` (`ng build`) ejecutado exitosamente:
  - **Resultado**: `Application bundle generation complete` (`dist/pedidos360-front`), **0 errores de compilación**.
