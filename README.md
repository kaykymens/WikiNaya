# 🎬 WikiNaya - App de Playlists de Filmes

App compartilhado para criar playlists de filmes e séries com amigos!

## 🎯 Funcionalidades

✅ Autenticação com Firebase  
✅ Criar playlists compartilhadas  
✅ Código de convite para amigos entrar  
✅ Buscar filmes da TMDB API  
✅ Adicionar/remover filmes  
✅ Categorizar: Quero Ver, Assistindo, Assistido  
✅ Avaliar filmes com emojis  
✅ Estatísticas do casal  
✅ Dark Mode

## 🚀 Setup Rápido

### 1. Instalar dependências
```bash
npm install
```

### 2. Configurar variáveis de ambiente

Crie um arquivo `.env.local` na raiz do projeto:

```env
NEXT_PUBLIC_TMDB_API_KEY=2eb2613ecbbe321e05486041aa9c04b7
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyA5OXkHxPwC0xY06f5x3MxEIbU0NmJ1PEY
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=nayawik-9d0a8.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=nayawik-9d0a8
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=nayawik-9d0a8.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=609713048792
NEXT_PUBLIC_FIREBASE_APP_ID=1:609713048792:web:ca64ca4a4881897917dbad
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Rodar localmente
```bash
npm run dev
```

Abra http://localhost:3000

## 🌐 Deploy no Vercel

### 1. Instalar Vercel CLI
```bash
npm install -g vercel
```

### 2. Fazer login
```bash
vercel login
```

### 3. Deploy
```bash
vercel --prod
```

### 4. Adicionar variáveis de ambiente no Vercel

No dashboard do Vercel:
1. Abra seu projeto
2. Vá em **Settings > Environment Variables**
3. Adicione cada variável do `.env.local`
4. Faça novo deploy

## 📱 Como Usar

1. **Criar conta** - Email ou entrar como visitante
2. **Nova Playlist** - Clique em "+ Criar Playlist"
3. **Compartilhar código** - Copie o código (ex: A1B2C3)
4. **Amigos entram** - Clicam em "Entrar com Código"
5. **Aproveitar!** - Ambos mexem na mesma playlist

## 📂 Estrutura do Projeto

```
WikiNaya/
├── pages/
│   ├── index.tsx           # Página de login
│   ├── dashboard.tsx       # Dashboard (criar/entrar playlists)
│   └── playlist/[id].tsx   # Página da playlist
├── src/
│   ├── components/         # Componentes React
│   ├── services/           # Firebase, TMDB, etc
│   ├── styles/             # CSS global
│   ├── types/              # TypeScript types
│   └── utils/              # Funções auxiliares
└── public/                 # Imagens e assets
```

## 🔒 Segurança

- API Key TMDB protegida no backend
- Firebase Security Rules configuradas
- Validação de códigos de convite
- Autenticação obrigatória

## 📞 Suporte

Problemas? Verifique:
1. `.env.local` está configurado corretamente
2. Firebase está ativado
3. TMDB API Key está válida

---

Made with ❤️ by WikiNaya Team
