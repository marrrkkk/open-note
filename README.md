<div align="center">

<img src="./public/favicon.svg" alt="Open Note Logo" align="center" height="64" />

# Open Note

*Write a note. Share the URL.*

[![TypeScript](https://img.shields.io/badge/TypeScript-blue?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![React](https://img.shields.io/badge/React-19-blue?style=flat-square&logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

⭐ If you like this project, star it on GitHub!

[Overview](#overview) • [Features](#features) • [Getting Started](#getting-started) • [Tech Stack](#tech-stack)

</div>

## Overview

Open Note is a minimal, serverless web application that allows you to write markdown notes and share them instantly via a single URL. There's no database, no backend, and no login required. The entire content of your note is compressed and stored directly within the URL hash using LZ-based compression.

This project uses a modern React stack built for speed and simplicity.

## Features

- **No Database:** Note content is securely encoded into the URL hash using `fflate` and `lz-string`.
- **Rich Text Editing:** Full markdown support powered by Tiptap, including headings, code blocks, lists, and links.
- **Dark Mode:** Automatic system preference detection with manual toggle options.
- **Instant Sharing:** Generate QR codes or copy the link directly from the floating action menu.
- **Export Options:** Download your notes as raw markdown or plain text.
- **Responsive:** Fluid typography and safe-area insets for an optimal mobile experience.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/en/) (v18 or newer recommended)
- `npm`

### Installation

Clone the repository and install the dependencies:

```bash
git clone https://github.com/marrrkkk/open-note.git
cd open-note
npm install
```

### Local Development

Start the Vite development server:

```bash
npm run dev
```

The application will be available at `http://localhost:5173/`.

> [!TIP]
> The app stores state in the URL hash. You can test sharing by typing something, copying the URL, and opening it in an incognito window.

### Building for Production

Create an optimized production build:

```bash
npm run build
```

You can preview the built files using:

```bash
npm run preview
```

## Tech Stack

- **Framework:** [React 19](https://react.dev/)
- **Bundler:** [Vite](https://vitejs.dev/)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) + Custom CSS variables
- **Editor:** [Tiptap](https://tiptap.dev/)
- **Compression:** [fflate](https://github.com/101arrowz/fflate) & [lz-string](https://github.com/pieroxy/lz-string)
- **UI Components:** [Radix UI primitives](https://www.radix-ui.com/) (via shadcn/ui base) & [Lucide Icons](https://lucide.dev/)
