---
description: How to push the admin-app to a new Git repository (GitHub/GitLab)
---

Sigue estos pasos para subir tu aplicación a un repositorio de Git para poder conectarlo con Coolify:

### 1. Preparación y Seguridad (IMPORTANTE)
Asegúrate de que no estás subiendo tus credenciales secretas. El archivo `.gitignore` ya debería incluir `.env.local`.
> [!WARNING]
> Nunca subas el archivo `.env.local` a un repositorio público.

### 2. Inicializar Git
Si no está inicializado (Next.js suele hacerlo por ti):
```bash
cd admin-app
git init
```

### 3. Añadir archivos y hacer el primer commit
```bash
git add .
git commit -m "feat: login system with roles and user management"
```

### 4. Crear el repositorio en GitHub/GitLab
1. Ve a tu cuenta de GitHub y crea un **Nuevo Repositorio**.
2. Ponle un nombre (ej. `vitaminas-admin-app`).
3. **No** lo inicialices con README ni nada más (déjalo vacío).
4. Copia la URL del repositorio (termina en `.git`).

### 5. Vincular y subir
Sustituye `<URL_DE_TU_RECO>` por la que copiaste:
```bash
git remote add origin <URL_DE_TU_REPO>
git branch -M main
git push -u origin main
```

### 6. Configurar en Coolify
Una vez los archivos estén en Git, ya puedes ir a Coolify:
1. Crea un nuevo **Recurso** → **Applications**.
2. Selecciona **GitHub/GitLab** según donde lo subieras.
3. Elige tu repositorio `vitaminas-admin-app`.
4. El sistema detectará el `Dockerfile` automáticamente.
5. **Configuración de Env Vars**: Añade las variables de tu archivo `.env.local` en la sección **Variables** de Coolify.
