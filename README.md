# PhotoSnap MVP

A minimal Instagram-style photo sharing application built with Next.js 16, featuring user authentication, photo uploads, a global feed, and like functionality.

## Overview

PhotoSnap is a lean MVP that validates the core loop of: **Login → Browse → Upload → Like**

### Features

- **Authentication**: Email/password signup & login with Auth.js (NextAuth v5)
- **Photo Upload**: Upload images with optional captions via Uploadthing
- **Global Feed**: Browse all photos, newest first, with simple pagination
- **Likes**: Toggle like/unlike on posts (one like per user per post)
- **My Posts**: View your own uploads in a dedicated section
- **Responsive Design**: Mobile-first layout with bottom navigation

## Tech Stack

### Frontend
- **Framework**: Next.js 16 (App Router, Server Components, Server Actions)
- **Styling**: Tailwind CSS + shadcn/ui
- **State Management**: React hooks
- **Routing**: App Router with protected routes

### Backend
- **Runtime**: Next.js server actions + route handlers
- **Database**: SQLite (local) / Turso (production)
- **ORM**: Drizzle ORM
- **Auth**: Auth.js (NextAuth v5) with Credentials provider
- **File Upload**: Uploadthing

## Getting Started

### Prerequisites

- Node.js 18+
- npm or pnpm
- Uploadthing account (for image uploads)

### Quick Setup

```bash
# Make the setup script executable (if not already)
chmod +x init.sh

# Run the setup script
./init.sh

# Start the development server
npm run dev
# or
pnpm dev
```

### Manual Setup

1. **Install dependencies**
   ```bash
   npm install
   # or
   pnpm install
   ```

2. **Configure environment variables**

   Create a `.env` file with:
   ```env
   NEXTAUTH_SECRET=your-secret-key
   NEXTAUTH_URL=http://localhost:3000
   DATABASE_URL=file:./local.db
   UPLOADTHING_SECRET=your-uploadthing-secret
   UPLOADTHING_APP_ID=your-uploadthing-app-id
   ```

3. **Initialize shadcn/ui**
   ```bash
   npx shadcn@latest init
   npx shadcn@latest add button card input avatar skeleton
   ```

4. **Set up the database**
   ```bash
   npx drizzle-kit push
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open the app**

   Visit [http://localhost:3000](http://localhost:3000)

## Project Structure

```
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── (auth)/            # Auth pages (login, signup)
│   │   ├── feed/              # Main feed page
│   │   ├── upload/            # Photo upload page
│   │   ├── my-posts/          # User's posts page
│   │   ├── api/               # API routes
│   │   └── layout.tsx         # Root layout
│   ├── components/            # React components
│   │   ├── ui/               # shadcn/ui components
│   │   ├── PostCard.tsx      # Post display component
│   │   ├── LikeButton.tsx    # Like toggle component
│   │   └── Navbar.tsx        # Bottom navigation
│   ├── db/                    # Database configuration
│   │   ├── index.ts          # Drizzle client
│   │   └── schema.ts         # Database schema
│   ├── lib/                   # Utility functions
│   │   ├── auth.ts           # Auth.js configuration
│   │   └── utils.ts          # Helper functions
│   └── actions/              # Server Actions
│       ├── posts.ts          # Post-related actions
│       └── likes.ts          # Like-related actions
├── drizzle/                   # Drizzle migrations
├── public/                    # Static assets
├── feature_list.json         # Test cases for features
├── init.sh                   # Setup script
└── README.md
```

## Database Schema

### Users
| Column     | Type      | Description           |
|------------|-----------|----------------------|
| id         | text (pk) | Unique identifier    |
| email      | text      | Unique, required     |
| name       | text      | Optional display name|
| password   | text      | Hashed password      |
| image      | text      | Optional avatar URL  |
| created_at | timestamp | Creation timestamp   |

### Posts
| Column     | Type      | Description              |
|------------|-----------|-------------------------|
| id         | text (pk) | UUID                    |
| user_id    | text (fk) | Reference to users.id   |
| image_url  | text      | Uploaded image URL      |
| caption    | text      | Optional caption        |
| created_at | timestamp | Creation timestamp      |

### Likes
| Column     | Type      | Description              |
|------------|-----------|-------------------------|
| id         | text (pk) | UUID                    |
| post_id    | text (fk) | Reference to posts.id   |
| user_id    | text (fk) | Reference to users.id   |
| created_at | timestamp | Creation timestamp      |

## API Endpoints

| Endpoint                   | Method | Description              |
|---------------------------|--------|--------------------------|
| `/api/auth/[...nextauth]` | POST   | Auth.js authentication   |
| Server Action: `createPost` | -    | Create new post          |
| Server Action: `toggleLike` | -    | Toggle like on post      |

## Development

### Testing Features

The `feature_list.json` file contains 43 comprehensive test cases covering:
- Authentication flows
- Photo upload functionality
- Feed display and pagination
- Like/unlike functionality
- My Posts filtering
- Responsive design
- UI component consistency

### Running Tests

Test cases are designed for manual or automated E2E testing. Each test includes:
- Detailed step-by-step instructions
- Expected outcomes
- Pass/fail status tracking

## Out of Scope (MVP)

The following features are intentionally excluded from this MVP:
- Follows/following
- Comments
- Stories
- Direct messages
- Hashtags/search
- Photo filters
- Profile editing/avatar upload
- Notifications
- Infinite scroll

## Success Criteria

### Functionality
- Users can sign up/login, upload photos, see them in feed, like/unlike posts
- Likes enforce single like per user per post
- Feed shows newest-first ordering with pagination

### User Experience
- Mobile-first UI with bottom navigation
- Consistent shadcn/ui components
- Fast upload/like interactions

## License

This project is part of the Claude Quickstarts autonomous coding demo.

---

Built with Next.js, Tailwind CSS, and shadcn/ui
