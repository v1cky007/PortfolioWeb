---
title: Building Three Full-Stack Projects — From EstateFlow to Vortex Play
excerpt: "A deep dive into the design decisions, technical challenges, and lessons learned while building three full-stack projects: an AI-powered real estate platform, a cloud gaming service, and an e-commerce grocery store."
date: 2026-07-10
category: Projects
categoryColor: "#00D4AA"
tags: ["Full-Stack","React","Projects","Architecture"]
image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&h=400&fit=crop"
featured: false
author: {"name":"M. Vigneash","avatar":"/Profile.jpeg"}
---

Projects are where you learn the most. Over the past year, I built three full-stack applications that each taught me something different about software architecture, user experience, and real-world problem solving. Here's the story behind each one.

## EstateFlow — AI-Powered House Brokerage Platform

### The Idea
EstateFlow started as a question: **What if house hunting was as smart as the technology we use every day?** Real estate platforms show you listings, but they don't truly understand what you're looking for. I wanted to build a platform where AI recommends properties based on your preferences, lifestyle, and budget — not just keyword matching.

### Tech Stack
- **Frontend:** React with React Router, Tailwind CSS
- **Backend:** Spring Boot with JPA
- **Database:** MySQL
- **AI:** Custom recommendation engine

### Architecture Decisions
The biggest decision was how to structure the recommendation system. I went with a hybrid approach — combining collaborative filtering (what similar users liked) with content-based filtering (property features that match your stated preferences). This meant the AI could recommend a property even if no one else had viewed it yet.

### Key Challenges
- **Search Performance:** With thousands of property listings, search needed to be fast. I implemented database indexing on location, price range, and property type, then added Redis caching for frequently accessed queries.
- **Real-Time Updates:** When a property's status changes (sold, rented, price drop), every user viewing that listing needs to see it instantly. I used WebSockets for this.
- **AI Model Integration:** The recommendation engine needed to run efficiently without blocking API responses. I offloaded heavy computation to background jobs and cached results.

### What I Learned
- **Machine Learning in Production** is different from tutorials. The model needs to handle edge cases, stale data, and users with very different preferences.
- **Database Design Matters.** A well-normalized schema saved me from performance headaches later.
- **User Experience is King.** The smartest algorithm means nothing if the interface is confusing.

---

## Vortex Play — Cloud-Based Gaming Platform

### The Idea
Vortex Play was born from my love of gaming and curiosity about real-time systems. I wanted to build a platform where multiple players could interact in the same virtual space — not through a game engine, but through the browser using web technologies.

### Tech Stack
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Backend:** Node.js with Socket.io
- **Real-Time Communication:** WebSockets
- **Database:** MongoDB for session management

### Architecture Decisions
The core challenge was real-time synchronization. When Player A moves, Player B needs to see it immediately. I chose **Socket.io** for its fallback mechanisms and room-based architecture. Each game session is a "room" with its own state, and all players in that room receive updates in real-time.

### Key Challenges
- **Latency Management:** Even 100ms of delay feels sluggish in a game. I implemented client-side prediction — the player's movement is rendered immediately, and the server corrects any discrepancies.
- **State Synchronization:** Keeping game state consistent across all connected clients required a careful protocol. I used a timestamp-based conflict resolution system.
- **Performance Optimization:** With multiple players sending updates every frame, the server needed to be efficient. I implemented delta compression — only sending changes, not full state.

### What I Learned
- **WebSockets are powerful but tricky.** Connection drops, reconnection handling, and message ordering all need explicit management.
- **Client-side prediction is essential.** Waiting for server confirmation before rendering makes games feel unresponsive.
- **Testing real-time systems** requires different strategies than traditional web apps. I built custom load testing tools to simulate hundreds of concurrent players.

---

## Grocery Store Website — E-Commerce Platform

### The Idea
The grocery store project was about solving a practical problem: **online grocery shopping should be as simple as picking items off a shelf.** No complicated checkout flows, no confusing navigation — just browse, add to cart, pay, and track your order.

### Tech Stack
- **Frontend:** React with Context API for state management
- **Backend:** Node.js with Express
- **Database:** MongoDB
- **Payments:** Stripe integration

### Architecture Decisions
For the payment system, I chose **Stripe** because of its excellent documentation and developer experience. The integration was straightforward, but I spent extra time on the security side — ensuring PCI compliance, handling webhooks for payment confirmations, and implementing proper error handling for failed transactions.

### Key Challenges
- **Real-Time Order Tracking:** Customers want to know exactly where their order is. I implemented a status tracking system with WebSocket updates — when the order status changes, the frontend updates instantly.
- **Cart Persistence:** Users might add items, leave, and come back hours later. I stored cart state in both localStorage (for instant access) and the database (for cross-device sync).
- **Responsive Design:** Grocery shopping happens on phones. Every component needed to work perfectly on mobile — the product grid, the cart, the checkout flow.

### What I Learned
- **Payment Integration** is more than just calling an API. You need to handle edge cases: network failures during payment, webhook delivery delays, and refund flows.
- **State Management** in React gets complex with shopping carts. Context API worked for this scale, but I can see why larger projects use Redux or Zustand.
- **Mobile-First Design** isn't optional for e-commerce. Most grocery orders come from phones.

---

## Common Lessons Across All Three

### 1. Start with Architecture, Not Code
Every project that went smoothly started with a clear architecture diagram. The ones that got messy were the ones where I jumped straight into coding.

### 2. Database Design is the Foundation
A poorly designed database will haunt you forever. Spend time on it upfront — it pays off later.

### 3. Security is Not Optional
Even in personal projects, I implemented proper authentication, input validation, and secure API design. These habits matter.

### 4. Documentation Helps You Think
Writing a README or a quick architecture doc forces you to clarify your thinking. It's worth the 30 minutes.

### 5. Deploy and Get Feedback
A project that lives only on your laptop teaches you less than one that's deployed and used by real people. I deployed all three projects and gathered feedback from users.

## Conclusion

These three projects taught me more than any course could. EstateFlow showed me how AI can enhance user experiences. Vortex Play taught me the complexities of real-time systems. The Grocery Store website grounded me in the fundamentals of e-commerce. Together, they gave me a full-stack perspective that I carry into every new project.

---

*All projects are open to collaboration. If you're interested in the code, check out my GitHub profile.*
