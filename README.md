# SangScan - Aplicació d'Anàlisi de Sang

Una aplicació web Angular per pujar fotos d'anàlisis de sang i veure'n els resultats processats per Intel·ligència Artificial.

## 🏗️ Stack Tecnològic

- **Framework**: Angular 21 (última versió estable)
- **Arquitectura**: Standalone Components (sense NgModules)
- **Estils**: Tailwind CSS amb paleta mèdica
- **Backend**: AWS API Gateway + Lambda
- **Emmagatzematge**: AWS S3
- **SDK**: @aws-sdk/client-s3

## 📋 Prerrequisits

- Node.js (v18 o superior)
- npm o yarn
- Compte AWS amb accés a S3 i API Gateway

## 🚀 Instal·lació

1. **Clonar el repositori**
```bash
cd sangscan
```

2. **Instal·lar dependències**
```bash
npm install
```

3. **Configurar variables d'entorn**

⚠️ **IMPORTANT**: Els fitxers d'entorn amb credencials reals NO es pugen a GitHub per seguretat.

**Passos:**

a. **Copia els fitxers d'exemple:**
```bash
cp src/environments/environment.example.ts src/environments/environment.ts
cp src/environments/environment.development.example.ts src/environments/environment.development.ts
```

b. **Edita els fitxers amb les teves credencials AWS:**

**`src/environments/environment.development.ts`** (desenvolupament)
```typescript
export const environment = {
  production: false,
  apiGatewayUrl: 'https://YOUR-API-ID.execute-api.REGION.amazonaws.com/dev',
  aws: {
    region: 'eu-west-1',  // El teu AWS region
    bucketName: 'your-bucket-name',
  }
};
```

**`src/environments/environment.ts`** (producció)
```typescript
export const environment = {
  production: true,
  apiGatewayUrl: 'https://YOUR-API-ID.execute-api.REGION.amazonaws.com/prod',
  aws: {
    region: 'eu-west-1',
    bucketName: 'your-production-bucket-name',
  }
};
```

> [!NOTE]
> Aquests fitxers estan al `.gitignore` i no es pujaran al repositori.

## ⚙️ Configuració AWS

### 1. Crear un Bucket S3

```bash
aws s3 mb s3://your-bucket-name --region eu-west-1
```

Configura CORS per permetre pujades des del navegador:

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
    "AllowedOrigins": ["http://localhost:4200", "https://yourdomain.com"],
    "ExposeHeaders": []
  }
]
```

### 2. Configurar Cognito (Recomanat per Producció)

Per seguretat, configura un Cognito Identity Pool per proporcionar credencials temporals:

1. Crea un Identity Pool a AWS Cognito
2. Habilita accés per usuaris no autenticats (si cal)
3. Actualitza `src/app/services/s3.service.ts` amb les credencials de Cognito

### 3. API Gateway

Configura les següents rutes al teu API Gateway:

- `GET /analyses` - Obtenir totes les anàlisis
- `GET /analyses/{id}` - Obtenir una anàlisi específica
- `POST /analyses` - Crear una nova anàlisi
- `POST /presigned-url` - Obtenir URL prefirmada per S3 (opcional)

## 🎨 Estructura del Projecte

```
src/
├── app/
│   ├── components/
│   │   ├── upload/              # Component de pujada
│   │   │   ├── upload.component.ts
│   │   │   ├── upload.component.html
│   │   │   └── upload.component.css
│   │   └── results/             # Components de resultats
│   │       ├── results-list.component.ts
│   │       ├── results-list.component.html
│   │       ├── detail-view.component.ts
│   │       └── detail-view.component.html
│   ├── services/
│   │   ├── api.service.ts       # Servei HTTP per API Gateway
│   │   └── s3.service.ts        # Servei per pujades a S3
│   ├── models/
│   │   └── analysis.interface.ts  # Interfícies TypeScript
│   ├── app.routes.ts            # Configuració de rutes
│   └── app.config.ts            # Configuració de l'app
├── environments/
│   ├── environment.ts
│   └── environment.development.ts
└── styles.css                   # Estils globals (Tailwind)
```

## 🛠️ Comandaments

### Desenvolupament
```bash
npm run dev
# o
ng serve
```

L'aplicació estarà disponible a `http://localhost:4200`

### Build de Producció
```bash
npm run build
# o
ng build
```

Els fitxers compilats es guardaran a `dist/`

### Tests
```bash
npm test
```

### Linting
```bash
ng lint
```

## 📱 Funcionalitats

### 1. **Pujada d'Imatges** (`/`)
- Drag & drop o selecció de fitxers
- Validació de tipus (JPG, PNG)
- Validació de mida (màx. 10MB)
- Previsualització de la imatge
- Barra de progrés de pujada
- Missatges d'error i èxit

### 2. **Llista de Resultats** (`/results`)
- Taula responsive (desktop)
- Vista de targetes (mobile)
- Estat de cada anàlisi (Pendent, Processant, Completat, Error)
- Filtratge i cerca (futures millores)
- Navegació al detall

### 3. **Vista de Detall** (`/results/:id`)
- Text extret per OCR
- Conclusions de la IA
- Informació de metadata
- Opció d'impressió
- Disseny optimitzat per impressió

## 🎨 Disseny

- **Paleta de colors mèdica**: Blues, blancs i verds
- **Mobile First**: Totalment responsive
- **Tailwind CSS**: Components amb utilitats
- **Accessibilitat**: Segueix bones pràctiques WCAG

## 🔒 Seguretat

⚠️ **IMPORTANT**: Mai codifiquis credencials AWS directament al codi!

**Opcions recomanades:**
1. **AWS Cognito Identity Pool** - Per credencials temporals
2. **Presigned URLs** - El backend genera URLs temporals
3. **IAM Roles** - Per aplicacions desplegades a AWS

## 📦 Desplegament

### Opció 1: AWS Amplify
```bash
amplify init
amplify add hosting
amplify publish
```

### Opció 2: S3 + CloudFront
```bash
ng build --configuration production
aws s3 sync dist/sangscan s3://your-bucket-name
```

### Opció 3: Docker
```dockerfile
FROM node:18 as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist/sangscan /usr/share/nginx/html
```

## 🔧 Configuració Additional

### Habilitar SSR (Server-Side Rendering)
```bash
ng add @angular/ssr
```

### Afegir PWA (Progressive Web App)
```bash
ng add @angular/pwa
```

## 🐛 Resolució de Problemes

### Error de CORS
- Verifica la configuració CORS del bucket S3
- Assegura't que el domini està permès

### Error d'autenticació
- Revisa les credencials de Cognito
- Verifica els permisos del bucket S3

### Errors de compilació de Tailwind
- Els warnings de `@tailwind` són normals i inofensius
- Assegura't que `tailwind.config.js` existeix

## 📄 Llicència

Aquest projecte està creat per a ús educatiu i de demostració.

## 👥 Suport

Per problemes o preguntes, obre un issue al repositori.

---

**Nota**: Aquesta aplicació utilitza dades de demostració quan l'API no està disponible. Configura el teu backend per veure dades reals.
