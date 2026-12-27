# 🐟 Fish Navigation Station

A full-stack community navigation platform for Minecraft players, built with Next.js, React, TypeScript, Drizzle ORM, and Supabase.

**Production Website:** [https://nekoshark.cc.cd](https://nekoshark.cc.cd)

The platform allows users to discover content, create and join settlements, interact through comments, and manage their virtual currency.

The project currently has **200+ registered users** and is continuously maintained with new features and improvements.

## ✨ Features

### 🔐 Authentication & User Management

- User registration and login with Supabase Auth
- User profile management
- Protected pages and API routes
- Access control for user-specific operations
- User avatars and profile information

### 🗂 Content Navigation

- Card-based content navigation
- Dynamic card detail pages
- Categorized content sections
- Reusable content card components
- Advertising posts and user feedback
- Responsive interface for browsing content

### 🏘 Settlement System

A community system where users can create and manage their own settlements.

- Create and search for settlements
- Join existing settlements
- Submit membership requests
- Accept or reject membership requests
- Manage settlement members
- Leave settlements
- Automatically delete a settlement when its owner leaves

### 💬 Comment System

A reusable commenting system for different parts of the platform.

- Comments on cards, profiles, and settlements
- Cursor-based pagination
- Create and delete comments
- Users can delete their own comments
- Display user avatars and profile information

### 🪙 Virtual Wallet

A virtual currency system with transaction records and balance management.

- Individual user wallets
- Virtual currency balance management
- Daily mining at `/dashboard/mining` with pause and resume
- Transaction history
- Database transaction locking to prevent concurrent balance update issues

## 🛠 Tech Stack

### Frontend

- Next.js 16
- React
- TypeScript
- Tailwind CSS
- Material UI Icons

### Backend

- Next.js Route Handlers
- Drizzle ORM
- PostgreSQL

### Database & Authentication

- Supabase PostgreSQL
- Supabase Auth
- Supabase Storage

### Deployment

- Vercel

## 🔧 Technical Details

- **Full-stack development:** Built the frontend and server-side API routes with Next.js.
- **Database operations:** Used Drizzle ORM to manage PostgreSQL queries and database schemas.
- **Comment pagination:** Implemented cursor-based pagination to load comments incrementally.
- **Wallet consistency:** Used database transaction locking to help prevent concurrent balance update issues.
- **Community management:** Implemented membership requests, approval workflows, member management, and settlement ownership rules.

## 📊 Project Stats

- 200+ registered users
- 100+ Git commits
- Ongoing development and maintenance

## 🗺 Roadmap

The following features are planned for future development:

- **Community Posting:** Add a community post system where users can publish content, share experiences, and interact with other members.
- **Mobile Application:** Develop a mobile app using React Native and related technologies, bringing the platform's main features to mobile devices.
- **Further Improvements:** Continue improving existing features and the overall user experience based on feedback.

## 🚀 Deployment

The web application is deployed on Vercel.

## 📌 About the Project

Fish Navigation Station started as a Minecraft content navigation platform and has gradually grown into a community platform with user accounts, settlements, comments, and a virtual wallet.

Development is ongoing, with a focus on adding more community features and eventually supporting mobile users.
