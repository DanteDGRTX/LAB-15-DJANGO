# SHOPY-DG — Laboratorio 15: Seguridad en una Aplicación de Comercio Electrónico con JWT

Implementación completa full-stack (Django REST Framework + SimpleJWT + React + Vite + Tailwind CSS) para proteger endpoints de comercio electrónico mediante **JSON Web Tokens (JWT)** manteniendo la identidad visual de **SHOPY-DG**.

---

## 🔑 Credenciales de Prueba (Superusuario)

- **Usuario:** `dante`
- **Contraseña:** `Shopy2026!`
- **Correo:** `dante@shopydg.pe`

---

## 📁 Estructura del Proyecto

```text
D:\LAB 15 DJANGO\
├── .gitignore
├── README.md
├── venv/                         # Entorno virtual Python
├── backend/                      # Proyecto Django + DRF + SimpleJWT
│   ├── requirements.txt
│   ├── manage.py
│   ├── backend/
│   │   ├── settings.py           # Configuración CORS, REST_FRAMEWORK y SIMPLE_JWT
│   │   └── urls.py               # Rutas /api/, /api/token/, /api/token/refresh/
│   └── api/
│       ├── views.py              # Vistas @api_view: publico y privado (IsAuthenticated)
│       ├── urls.py               # /api/publico y /api/privado
│       └── tests.py              # 5 pruebas unitarias de autenticación JWT
└── frontend/                     # Aplicación React + Vite + Tailwind CSS
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── services/auth.js              # Cliente HTTP JWT + auto-refresh + localStorage
        ├── context/AuthContext.jsx       # Estado global de sesión JWT
        ├── components/ProtectedRoute.jsx # Guardián estricto de rutas privadas
        └── pages/
            ├── LoginPage.jsx             # Formulario /login estilo SHOPY-DG
            └── PrivateDashboardPage.jsx  # Panel protegido /panel con inspector JWT
```

---

## 🚀 Comandos de Ejecución

### 1. Levantar el Backend (Django — Puerto 8000)

```powershell
cd "D:\LAB 15 DJANGO\backend"
..\venv\Scripts\python.exe manage.py runserver
```

- **Endpoint Público:** `http://127.0.0.1:8000/api/publico`
- **Endpoint Privado (requiere JWT):** `http://127.0.0.1:8000/api/privado`
- **Obtener Token JWT:** `POST http://127.0.0.1:8000/api/token/`
- **Refrescar Token JWT:** `POST http://127.0.0.1:8000/api/token/refresh/`

### 2. Levantar el Frontend (React + Vite — Puerto 5173)

```powershell
cd "D:\LAB 15 DJANGO\frontend"
npm.cmd run dev
```

- **Login:** `http://localhost:5173/login`
- **Panel Privado (Protegido):** `http://localhost:5173/panel`

---

## 🧪 Guía Paso a Paso para Probar en Postman

### Paso 1: Probar el Endpoint Público (Sin Token)
1. Método: **GET**
2. URL: `http://127.0.0.1:8000/api/publico`
3. Haz clic en **Send**.
4. **Respuesta esperada (`200 OK`):**
   ```json
   {
     "mensaje": "acceso publico"
   }
   ```

### Paso 2: Intentar Acceder al Endpoint Privado sin Token
1. Método: **GET**
2. URL: `http://127.0.0.1:8000/api/privado`
3. Haz clic en **Send**.
4. **Respuesta esperada (`401 Unauthorized`):**
   ```json
   {
     "detail": "Las credenciales de autenticación no se proveyeron."
   }
   ```

### Paso 3: Generar el Par de Tokens JWT (`access` y `refresh`)
1. Método: **POST**
2. URL: `http://127.0.0.1:8000/api/token/`
3. Pestaña **Body** → selecciona **raw** → formato **JSON**:
   ```json
   {
     "username": "dante",
     "password": "Shopy2026!"
   }
   ```
4. Haz clic en **Send**.
5. **Respuesta esperada (`200 OK`):** Copia el valor del campo `"access"`.

### Paso 4: Acceder al Endpoint Privado enviando el Token JWT
1. Método: **GET**
2. URL: `http://127.0.0.1:8000/api/privado`
3. Opción A (Pestaña **Authorization**):
   - Type: **Bearer Token**
   - Token: Pega el token `access` obtenido en el Paso 3.
4. Opción B (Pestaña **Headers**):
   - Key: `Authorization`
   - Value: `Bearer <TU_ACCESS_TOKEN>`
5. Haz clic en **Send**.
6. **Respuesta esperada (`200 OK`):**
   ```json
   {
     "mensaje": "acceso privado",
     "usuario": "dante"
   }
   ```

### Paso 5: Refrescar el Access Token
1. Método: **POST**
2. URL: `http://127.0.0.1:8000/api/token/refresh/`
3. Pestaña **Body** → **raw** → **JSON**:
   ```json
   {
     "refresh": "<TU_REFRESH_TOKEN>"
   }
   ```
4. **Respuesta esperada (`200 OK`):** Devuelve un nuevo `"access"` token válido por 30 minutos adicionales.
