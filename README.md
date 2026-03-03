# Shark Sample Database

A modern web application for scientists to share and manage shark specimen research data. Built with React, TypeScript, and Supabase.

## Features

- **Comprehensive Data Collection**: Forms for shark specimen data including biological measurements, tagging info, and environmental conditions
- **Species Database**: Browse and search shark species with taxonomy information
- **Interactive Maps**: GPS-based location input with Leaflet/OpenStreetMap
- **Internationalization**: Full i18n support (English, Spanish, Japanese)
- **Accessibility**: WCAG 2.1 AA compliant with keyboard navigation and screen reader support
- **Responsive Design**: Works on desktop and mobile devices
- **Static Hosting**: Can be compiled and hosted entirely on Supabase Storage

## Tech Stack

| Category | Technology |
|----------|------------|
| Framework | React 18 + TypeScript |
| Build Tool | Vite |
| Backend | Supabase (Auth, Database, Storage) |
| Styling | Tailwind CSS v4 |
| UI Components | Radix UI (accessible primitives) |
| Forms | React Hook Form + Zod |
| i18n | react-i18next |
| Maps | Leaflet + OpenStreetMap |
| Routing | React Router v6 |

## Getting Started

### Prerequisites

- Node.js 18+
- npm
- [Docker Engine](https://docs.docker.com/engine/install/) (for local Supabase)

### Installation

1. Clone the repository and install dependencies:

```bash
cd shark-samples
npm install
```

2. Create environment file:

```bash
cp .env.example .env
```

### Local Supabase Setup

The project uses the [Supabase CLI](https://supabase.com/docs/guides/local-development) (installed as a dev dependency) to run a full Supabase stack locally via Docker.

**Linux users:** if you get a "permission denied" error connecting to the Docker socket, add your user to the `docker` group and log out/back in:

```bash
sudo usermod -aG docker $USER
# then log out and back in (or reboot)
```

1. Make sure Docker is running, then start local Supabase:

```bash
npm run db:start
```

The first run pulls Docker images and may take a few minutes. When it finishes, it prints your local credentials. Look for the **Project URL** and the **Publishable** key under "Authentication Keys":

```
Project URL    │ http://127.0.0.1:54321
Publishable    │ sb_publishable_...
```

2. Copy those values into your `.env`:

```env
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=<the Publishable key printed above>
```

3. Apply the database migration and seed data:

```bash
npm run db:reset
```

This runs all migrations in `supabase/migrations/` and then `supabase/seed.sql`, giving you the full schema with 15 shark species pre-loaded.

4. Start the development server:

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

### Stopping and resetting

- `npm run db:stop` — shut down the local Supabase containers
- `npm run db:reset` — wipe and re-apply all migrations + seed data
- `npm run db:status` — print local URLs and keys

### Creating new migrations

When you need to change the database schema:

```bash
npm run db:migration:new <name>
# e.g. npm run db:migration:new add_photos_table
```

This creates a new timestamped SQL file in `supabase/migrations/`. Edit it, then run `npm run db:reset` to apply.

### Using a cloud Supabase project

If you prefer to develop against a hosted Supabase project instead of local Docker:

1. Create a project at [supabase.com](https://supabase.com) (free tier available)
2. Update `.env` with your cloud project credentials:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

3. Push the local migrations to your cloud project:

```bash
npx supabase db push
```

### Building for Production

```bash
npm run build
```

The built files will be in the `dist/` directory, ready for static hosting.

### Deploying to Supabase Storage

1. Build the project:
```bash
npm run build
```

2. Upload the `dist/` folder contents to Supabase Storage

3. Configure the storage bucket for static hosting

## Project Structure

```
src/
├── components/         # Reusable React components
│   ├── layout/        # Layout components (Header, Footer)
│   └── ui/            # UI primitives (Button, Input, Select, etc.)
├── hooks/             # Custom React hooks
├── i18n/              # Internationalization configuration
├── lib/               # Utility functions and clients
├── locales/           # Translation JSON files
├── pages/             # Page components
├── styles/            # Global CSS and Tailwind theme
└── types/             # TypeScript type definitions

supabase/
├── config.toml        # Local Supabase settings
├── migrations/        # SQL migrations (applied in order)
└── seed.sql           # Seed data (species reference table)
```

## Data Model

The application captures the following specimen data:

### Biological Data
- Species (from reference database)
- Sex (male/female)
- Maturity (young of year/immature/mature)

### Physical Measurements
- Pre-caudal length, fin length, tail length, standard length, girth (all in cm)

### Tagging Information
- Tag type (dart/PSAT/acoustic)
- GPS coordinates (lat/lng)

### Sample Collection
- Sample type (13 options including biopsies, blood samples, swabs)

### Capture Information
- Hook time, soak time (minutes)
- Release condition

### Environmental Conditions
- Depth (meters), salinity (ppt), temperature (Celsius), tide

## Accessibility

This application follows WCAG 2.1 AA guidelines:

- Skip to main content link for keyboard users
- Proper heading hierarchy
- ARIA labels and roles
- Visible focus indicators
- Screen reader announcements
- Reduced motion support
- Color contrast compliance

## Internationalization

The app supports multiple languages:

- English (en) - Complete
- Spanish (es) - Complete
- Japanese (ja) - Complete

Add new languages by creating a JSON file in `src/locales/` and updating `src/i18n/index.ts`.

## Development

### Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npm run db:start` | Start local Supabase (requires Docker) |
| `npm run db:stop` | Stop local Supabase containers |
| `npm run db:reset` | Wipe and re-apply migrations + seed |
| `npm run db:status` | Print local URLs and keys |
| `npm run db:migration:new` | Create a new migration file |

### Adding New Components

1. Create component in `src/components/`
2. Use Radix UI primitives for accessibility
3. Style with Tailwind CSS classes
4. Add translations to locale files

## License

MIT License
