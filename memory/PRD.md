# StyleForge - Fashion Marketplace PRD

## Problem Statement
Build a full-stack creator-driven fashion marketplace where users can design clothing using a canvas-based editor, publish designs, and purchase designs created by others. Includes wallet system, manufacturer flow, and admin dashboard.

## Architecture
- **Frontend**: React + Tailwind CSS + Fabric.js v7 + Shadcn/UI
- **Backend**: FastAPI (Python)
- **Database**: MongoDB
- **Auth**: JWT (httpOnly cookies)

## User Personas
1. **Designer/Customer (user)**: Creates designs in the studio, publishes with selling price, buys other designs
2. **Manufacturer**: Reviews designs in production, marks as completed to make them available in store
3. **Admin**: Platform oversight — views users, products, orders, earns 20% platform fee

## Core Requirements
- Canvas-based design studio (Fabric.js) with text, images, color customization
- Wallet system (₹10,000 initial balance)
- Payment flow: Designer pays ₹500/item manufacturing → manufacturer, Customer payment split 80% designer / 20% admin
- Products only visible in marketplace after manufacturer marks "Completed"
- Min selling price: ₹800

## What's Been Implemented (March 29, 2026)
- [x] JWT authentication (register, login, logout, refresh, me)
- [x] Pre-seeded admin + manufacturer accounts
- [x] Design Studio with Fabric.js v7 (text, images, colors, categories, drag/drop)
- [x] Product publishing with min price validation
- [x] Manufacturer dashboard with production queue + mark complete
- [x] Marketplace with only "Completed" products
- [x] Product detail with size selection, quantity, purchase
- [x] Full wallet transaction system with history page
- [x] Order creation with proper wallet splits
- [x] Admin dashboard with users/products/orders tabs
- [x] Consistent navigation header across all pages
- [x] Landing page with hero section

## Prioritized Backlog
### P0 (Critical)
- All core features implemented ✓

### P1 (High)
- Add to cart / multi-item checkout
- Designer cancel remaining stock + refund
- Search & filter in marketplace
- Profile page / edit account

### P2 (Medium)
- Real image upload (object storage) instead of base64
- Email notifications on order/status change
- Advanced design studio (layers panel, undo/redo, shapes)
- Mobile responsive polish

### P3 (Nice to have)
- Social sharing of designs
- Reviews & ratings
- Real payment gateway integration
- Analytics dashboard for designers

## Next Tasks
1. Add cart functionality for multi-item purchases
2. Implement search/filter in marketplace
3. Add designer cancel stock + refund feature
4. Improve mobile responsiveness
5. Add image upload via object storage
