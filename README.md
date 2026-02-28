# Family 100 - Quiz Game Website

Aplikasi web game kuis "Family 100" (Family Feud style) dengan fitur multiplayer real-time, admin dashboard, dan animasi game show yang menarik.

## 🎮 Fitur Utama

### Authentication
- ✅ Register dengan email, password, dan nickname
- ✅ Login & Logout
- ✅ Role-based access (Admin & Player)

### Mode Permainan
- ✅ **Normal Mode**: Permainan standar dengan timer dan strike system
- ✅ **Double Points**: Poin ganda untuk setiap jawaban benar
- ✅ **Sudden Death**: Satu kesalahan langsung ganti giliran

### Gameplay Family 100
- ✅ Pertanyaan dengan jawaban tersembunyi
- ✅ Animasi flip card saat jawaban terbuka
- ✅ Sistem strike (X) - maksimal 3 strike
- ✅ Validasi jawaban dengan fuzzy matching (Levenshtein distance)
- ✅ Timer per ronde
- ✅ Skor otomatis terakumulasi

### Admin Features
- ✅ CRUD pertanyaan dan jawaban
- ✅ Membuat room dengan pengaturan custom
- ✅ Mengatur jumlah tim, target skor, timer
- ✅ Start / End game

### UI/UX
- ✅ Modern game show theme (dark blue + neon)
- ✅ Animasi dengan Framer Motion
- ✅ Sound effects (ding, buzzer, victory)
- ✅ Confetti animation untuk pemenang
- ✅ Responsive design

## 🛠 Technology Stack

- **Frontend**: Next.js 15 + React 19 + TypeScript
- **Styling**: TailwindCSS + shadcn/ui
- **State Management**: Zustand
- **Animations**: Framer Motion
- **Database**: Supabase (PostgreSQL) - dengan fallback ke local state
- **Realtime**: Simulasi polling (siap di-upgrade ke Supabase Realtime)

## 📁 Struktur Folder

```
src/
├── app/
│   ├── page.tsx          # Main single-page application
│   ├── layout.tsx        # Root layout
│   └── globals.css       # Global styles
├── components/
│   ├── ui/               # shadcn/ui components
│   ├── game/
│   │   ├── GameBoard.tsx    # Main game board
│   │   ├── AnswerBox.tsx    # Hidden answer boxes
│   │   ├── ScoreBoard.tsx   # Team scores display
│   │   ├── StrikeCounter.tsx # Strike (X) counter
│   │   ├── Timer.tsx        # Countdown timer
│   │   └── AnswerInput.tsx  # Answer submission input
│   ├── admin/
│   │   ├── QuestionManager.tsx # CRUD questions
│   │   └── RoomManager.tsx     # Room creation
│   ├── auth/
│   │   ├── AuthModal.tsx    # Login/Register modal
│   │   ├── LoginForm.tsx    # Login form
│   │   └── RegisterForm.tsx # Register form
│   └── leaderboard/
│       └── Leaderboard.tsx  # Results & winner display
├── lib/
│   ├── game/
│   │   ├── game-store.ts    # Zustand state management
│   │   ├── sound-effects.ts # Web Audio API sounds
│   │   └── levenshtein.ts   # Fuzzy matching
│   └── utils.ts
├── hooks/
│   ├── useAuth.ts     # Authentication hook
│   └── useGame.ts     # Game logic hook
└── types/
    └── index.ts       # TypeScript interfaces
```

## 🗄 Database Schema (Supabase)

```sql
-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  nickname VARCHAR(100) NOT NULL,
  role VARCHAR(20) DEFAULT 'player' CHECK (role IN ('admin', 'player')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Rooms table
CREATE TABLE rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_code VARCHAR(6) UNIQUE NOT NULL,
  admin_id UUID REFERENCES users(id),
  status VARCHAR(20) DEFAULT 'waiting' CHECK (status IN ('waiting', 'playing', 'finished')),
  current_question_id UUID,
  target_score INTEGER DEFAULT 100,
  timer_seconds INTEGER DEFAULT 30,
  game_mode VARCHAR(20) DEFAULT 'normal' CHECK (game_mode IN ('normal', 'double', 'sudden_death')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Questions table
CREATE TABLE questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_text TEXT NOT NULL,
  created_by UUID REFERENCES users(id),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Answers table
CREATE TABLE answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID REFERENCES questions(id) ON DELETE CASCADE,
  answer_text VARCHAR(255) NOT NULL,
  points INTEGER NOT NULL,
  reveal_order INTEGER NOT NULL
);

-- Teams table
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
  team_name VARCHAR(100) NOT NULL,
  score INTEGER DEFAULT 0,
  current_turn BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Strikes table
CREATE TABLE strikes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  round_id UUID,
  total_strikes INTEGER DEFAULT 0
);

-- Game Rounds table
CREATE TABLE game_rounds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
  question_id UUID REFERENCES questions(id),
  round_number INTEGER NOT NULL,
  is_complete BOOLEAN DEFAULT false,
  winning_team_id UUID REFERENCES teams(id)
);

-- Revealed Answers table
CREATE TABLE revealed_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
  answer_id UUID REFERENCES answers(id),
  revealed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  revealed_by_team_id UUID REFERENCES teams(id)
);

-- Players table
CREATE TABLE players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
  team_id UUID REFERENCES teams(id),
  user_id UUID REFERENCES users(id),
  nickname VARCHAR(100) NOT NULL,
  is_online BOOLEAN DEFAULT true,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_rooms_code ON rooms(room_code);
CREATE INDEX idx_questions_active ON questions(is_active);
CREATE INDEX idx_answers_question ON answers(question_id);
CREATE INDEX idx_teams_room ON teams(room_id);
CREATE INDEX idx_strikes_team ON strikes(team_id);
CREATE INDEX idx_rounds_room ON game_rounds(room_id);
CREATE INDEX idx_revealed_room ON revealed_answers(room_id);
CREATE INDEX idx_players_room ON players(room_id);
```

## 🚀 Cara Running Local

### Prerequisites
- Node.js 18+ atau Bun
- npm, yarn, atau bun

### Installation

```bash
# Clone repository
git clone <repository-url>
cd family-100

# Install dependencies
bun install
# atau
npm install

# Run development server
bun run dev
# atau
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

### Build for Production

```bash
bun run build
# atau
npm run build

# Run production server
bun run start
# atau
npm run start
```

## 🔧 Environment Variables

Buat file `.env.local`:

```env
# Supabase (optional - untuk production)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# App Config
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 📤 Deployment

### Vercel (Frontend)
1. Connect repository ke Vercel
2. Set environment variables
3. Deploy

### Railway/Render (Backend jika diperlukan)
1. Connect repository
2. Set build command: `bun run build`
3. Set start command: `bun run start`
4. Set environment variables

## 🎯 Cara Bermain

1. **Admin membuat room**
   - Login sebagai Admin
   - Klik "Buat Room"
   - Atur pengaturan (target skor, timer, mode)
   - Bagikan kode room kepada pemain

2. **Player join room**
   - Klik "Join Room"
   - Masukkan kode room
   - Masukkan nickname

3. **Gameplay**
   - Pertanyaan ditampilkan di layar
   - Tim bergantian menjawab
   - Jawaban benar → kotak terbuka, skor bertambah
   - Jawaban salah → tambah strike (X)
   - 3 strike → ganti giliran
   - Tim pertama mencapai target skor menang!

## 🔒 Security Features

- Input sanitization
- Rate limiting (client-side debounce)
- Type-safe dengan TypeScript
- CORS configuration untuk API routes

## 📝 Sample Questions

Aplikasi sudah include 10 sample questions:
1. Nama buah berwarna merah
2. Hal yang membuat orang bahagia
3. Nama hewan peliharaan yang populer
4. Hal yang biasa dibawa saat bepergian
5. Nama minuman yang menyegarkan
6. Hal yang dilakukan di pagi hari
7. Tempat wisata di Indonesia
8. Nama makanan Indonesia yang terkenal
9. Olahraga yang populer di Indonesia
10. Hal yang membuat stres

## 🤝 Contributing

1. Fork repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

MIT License - see LICENSE file for details.

---

Built with ❤️ using Next.js 15, React 19, and TailwindCSS
