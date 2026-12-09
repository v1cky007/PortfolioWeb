# Personal Portfolio Website

🔗 **Live Website:** https://portfolio-mauve-two-21.vercel.app/

---

## 📌 Introduction

This repository contains the source code for my personal portfolio website.  
The portfolio showcases my **projects**, **technical skills**, and **professional interests** in software development and cybersecurity. It is intended for recruiters, collaborators, and peers to explore my work and understand my technical expertise.

---

## ✨ Site Features

- **Home** — hero, about, experience, skills, and projects sections with smooth scrolling and dark/light theme toggle
- **Blog** (`/blog`) — articles built into the site (see [Adding a blog post](#-adding-a-blog-post))
- **Contact form** — powered by EmailJS, sends messages directly to your inbox
- **Fast & secure** — lazy-loaded pages, optimized images, strict security headers (CSP, HSTS)
- **SEO & PWA** ready

**Built with:** React 19, Vite 8, Tailwind CSS, Motion, Lenis (smooth scrolling), deployed on Vercel.

---

## 🛠️ Skills & Technologies

### Core Skills
- Full Stack Web Development  
- Backend API Development  
- Database Design & Management  
- Real-Time Applications  
- Secure Application Design  

### Technologies Used
- **Frontend:** React, HTML5, CSS3, JavaScript (ES6+)
- **Backend:** Spring Boot, Node.js
- **Databases:** MySQL, MongoDB
- **Real-Time:** WebSockets
- **Payments:** Stripe
- **Version Control:** Git & GitHub
- **Deployment:** Vercel

---

## 💼 Featured Projects

### 🏠 EstateFlow
**Tech Stack:** React, Spring Boot, MySQL, AI  

A comprehensive house brokerage platform featuring:
- AI-based property recommendations  
- Advanced search and filtering  
- Interactive dashboards  
- Secure and scalable backend  

---

### 🎮 Vortex Play
**Tech Stack:** HTML, CSS, JavaScript, WebSockets  

A cloud-based gaming platform with:
- Real-time multiplayer support  
- WebSocket-based communication  
- Optimized performance  
- Interactive leaderboards  

---

### 🛒 Grocery Store Website
**Tech Stack:** React, Node.js, MongoDB, Stripe  

An e-commerce grocery platform offering:
- Secure Stripe payments  
- Real-time order tracking  
- Responsive UI/UX  
- Scalable backend architecture  

👉 More details are available on the portfolio website:  
https://portfolio-mauve-two-21.vercel.app/

---

## 🚀 How to Clone & Run This Project Locally

### Prerequisites
- Node.js (v20.19+ or v22.12+)
- npm or yarn
- Git

### Step-by-Step Instructions (Real & Practical)

1. **Open this repository on GitHub**

2. Click the **green “Code”** button

3. Select **HTTPS** and **copy the repository URL**

4. Open a terminal and run:
```bash
git clone <copied-repository-url>
```

5. Navigate into the project folder:
```bash
cd repository-folder-name
```

6. Install dependencies:
```bash
npm install
```
or
```bash
yarn install
```

7. Create a `.env` file in the project root by copying `.env.example`, then fill in your own EmailJS keys (only needed for the contact form; everything else works without it):
```bash
cp .env.example .env
```

8. Start the development server:
```bash
npm run dev
```

9. Open your browser and visit:
```
http://localhost:5173
```
*(Port may vary depending on setup)*

---

## 📝 Adding a Blog Post

Blog posts live in [`src/Component/blogData.js`](src/Component/blogData.js). To add one, copy an existing entry in that file, give it a new unique `id` (this becomes the URL, e.g. `/blog/my-new-post`), update the title, date, content and other fields, then commit and push. Vercel redeploys the site automatically.

---

## 📬 Contact & Social Links

- **Portfolio:** https://portfolio-mauve-two-21.vercel.app/
- **GitHub:** https://github.com/v1cky007
- **LinkedIn:** https://www.linkedin.com/in/m-vigneash-5aa770299
- **Email:** Available on portfolio contact section

---

## 📝 Additional Notes & Acknowledgments

- Designed with a modern dark UI for clarity and aesthetics  
- Project cards inspired by real-world product layouts  
- Built for academic, professional, and recruiter evaluation  
- Deployed using **Vercel**  

---

⭐ *If you find this portfolio useful, feel free to star the repository!*
