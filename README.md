# Production Dashboard

A full-stack production dashboard for ERP systems, built with React (frontend) and Node.js/Express (backend). This application provides real-time production data, advanced filtering, custom user grid preferences, authentication, and data updatability.

---

## Table of Contents

- [Features](#features)
- [Demo](#demo)
- [Getting Started](#getting-started)
- [Configuration](#configuration)
- [Usage](#usage)
- [Project Structure](#project-structure)
- [Contributing](#contributing)
- [License](#license)

---

## Features

- **Secure Login**: RSA-encrypted password authentication, session-based login.
- **Production Dashboard Grid**:
  - Sort, filter, and search on any column.
  - Editable cells with instant feedback.
  - Column resizing, reordering, show/hide, and persistent user settings.
  - Expandable rows for detailed material (MtlGrid) view.
- **Side Panel**:
  - Displays additional info for the selected row.
- **Auto-Refresh Timer**:
  - Data refreshes automatically, with pause/resume controls.
- **Responsive UI**:
  - Built with Material UI and custom CSS.
- **ERP Integration**:
  - All data fetched securely from ERP system via backend proxy.

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)
- [npm](https://www.npmjs.com/)

### Setup

1. **Clone the repository:**
   ```sh
   git clone 'repo link'
   cd production-dashboard
   ```

2. **Install dependencies for both frontend and backend:**
   ```sh
   cd server
   npm install
   cd ../client
   npm install
   ```

3. **Configure environment variables:**  
   Copy `.env.example` to `.env` in both `server` and `client` directories and update the values as needed. Not needed for demo.

4. **Start the backend server:**
   ```sh
   cd ../server
   npm start
   ```

5. **Start the frontend app:**
   ```sh
   cd ../client
   npm start
   ```

6. **Access the app:**  
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Configuration

- **Backend:**  
  Configure ERP connection, authentication secrets, and other settings in `server/.env`. Again, not need for demo.

---

## Usage

- Log in with your credentials. Any will work for this demo.
- Use the dashboard to view, filter, and edit production data.
- Expand rows for detailed material information.
- Adjust columns and settings as needed; preferences are saved.
- Data auto-refreshes; use the timer controls to pause/resume.

---

## Project Structure

```
production-dashboard/
├── client/      # React frontend
├── server/      # Node.js/Express backend
├── README.md
└── ...
```

---

## Contributing

Contributions are welcome! Please open issues or submit pull requests for improvements and bug fixes.

---

## License

This project is licensed under the MIT License.
