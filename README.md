# 💸 Expense Pilot – Personal Expense Tracker

<div align="center">
  <p><strong>A lightweight MERN dashboard for recording expenses and understanding everyday spending.</strong></p>

  ![MongoDB Atlas](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
  ![Express](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
  ![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
  ![Node.js](https://img.shields.io/badge/Node.js-20.19%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
  ![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)
</div>

---

## 📖 Project Overview

Keeping track of day-to-day spending manually can make it difficult to understand where money goes or compare current-month expenses. Expense Pilot provides a small, focused dashboard for recording expenses, assigning categories, finding transactions, and reviewing spending summaries.

Built with the MERN stack, the application is intended as a lightweight personal expense-management project and Software Developer Intern assessment submission for Frigga Cloud Labs.

> **Live Demo:** https://expense-flow-seven-snowy.vercel.app

---

## ✨ Key Features

- **Expense CRUD** – Create, view, edit, and delete expense records.
- **Categories** – Assign one of the supported categories to each expense.
- **Search and filtering** – Search titles without case sensitivity and filter by category.
- **Spending summaries** – Calculate total recorded spending and current-calendar-month spending.
- **Category visualization** – Display all-time category totals in a bar chart.
- **Recent activity** – Show the five most recent transactions.
- **Validation and feedback** – Validate expense form values and show request status or retry options.

Amounts are formatted in Indian rupees (INR). Category totals include all recorded expenses; they are not limited to the current month.

---

## 🎨 UI Features

- **Light finance dashboard** with a dark sidebar and clear content panels.
- **Sidebar navigation** for Overview, Transactions, and Categories.
- **Summary cards** for total spending, current-month spending, and categories with spending.
- **Category spending chart** built with Recharts.
- **Recent transactions panel** showing up to five expenses.
- **All Transactions section** with title search, category filter, edit, and delete actions.
- **Expense form** for adding and editing a title, amount, category, date, and optional description.
- **Responsive layout** with compact navigation and mobile-friendly form and transaction layouts at smaller widths.

---

## 🧠 Engineering Highlights

- **MERN architecture** separates the React client, Express API, Mongoose model, and MongoDB persistence.
- **REST API** exposes collection routes for listing/creating expenses and item routes for updating/deleting them.
- **Mongoose validation** enforces required fields, category options, amount constraints, and text-length limits.
- **React state and effects** (`useState`, `useEffect`, and `useMemo`) manage fetched expenses, loading/error feedback, forms, and derived dashboard totals.
- **Axios API module** centralizes the frontend requests for expense CRUD.
- **Centralized error handling** maps API, validation, casting, and not-found errors to JSON responses.
- **Reusable components** separate the expense form, transaction list, and category chart; the form is used for both create and edit flows.
- **Dashboard aggregation** derives total, current-month, and category totals from the fetched expense records in the browser.

---

## 🏗️ Architecture Diagram

```mermaid
flowchart TD
    U[User] -->|UI actions| R[React frontend - Vite]
    R -->|API calls| A[Axios client]
    A -->|HTTP request / JSON| E[Express REST API]
    E --> C[Expense controllers]
    C --> M[Mongoose Expense model]
    M -->|Queries and writes| D[(MongoDB Atlas)]
    D -->|Expense documents| M
    M --> C
    C --> E
    E -->|HTTP response / JSON| A
    A --> R
    R -->|Rendered dashboard and feedback| U
```

---

## 🔄 Sample Application Workflow

1. **The user opens SpendLite.** The React application loads in the browser.
2. **The dashboard requests expenses.** The frontend calls the Axios API module to fetch records.
3. **Express receives the request.** The request is routed to the expense controller.
4. **Mongoose retrieves records.** The controller queries the `Expense` collection in MongoDB.
5. **React renders the results.** The transaction list is displayed, while the dashboard calculates total spending, current-month spending, category totals, and the five most recent transactions.
6. **The user creates, edits, or deletes an expense.** The form or transaction actions send the corresponding API request.
7. **The frontend refreshes displayed data.** Updated records are loaded and the dashboard and transaction list are refreshed.

---

## 📂 Project Structure

The tree includes application files, environment templates, and the screenshot files referenced below. Installed dependencies, generated build output, local `.env` files, and Git internals are omitted.

```text
.
├── .gitignore
├── README.md
├── screenshots/
│   ├── .gitkeep
│   ├── 01-dashboard.png
│   ├── 02-add-expense.png
│   ├── 03-transactions.png
│   ├── 04-category-chart.png
│   ├── 05-filter.png
│   ├── 01-dashboard.png.png   # original supplied image; retained
│   ├── 02-add-expense.png.png # original supplied image; retained
│   ├── 03-transactions.png.png
│   ├── 04-category-chart.png.png
│   └── 05-filter.png.png
├── client/
│   ├── .env.example
│   ├── .gitignore
│   ├── README.md
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   ├── public/
│   │   ├── favicon.svg
│   │   └── icons.svg
│   └── src/
│       ├── api/
│       │   └── expenseApi.js
│       ├── assets/
│       │   ├── hero.png
│       │   ├── react.svg
│       │   └── vite.svg
│       ├── components/
│       │   ├── ExpenseCategoryChart.jsx
│       │   ├── ExpenseForm.jsx
│       │   └── ExpenseList.jsx
│       ├── App.css
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
└── server/
    ├── .env.example
    ├── package.json
    ├── package-lock.json
    ├── app.js
    ├── server.js
    ├── controllers/
    │   └── expenseController.js
    ├── middleware/
    │   └── errorHandler.js
    ├── models/
    │   └── Expense.js
    └── routes/
        └── expenseRoutes.js
```

The five `.png` files are byte-for-byte copies of the supplied `.png.png` images, created so the README can use the requested paths. The originals were retained.

| File or folder | Responsibility |
| --- | --- |
| `client/src/App.jsx` | Dashboard layout, navigation, API loading, summary calculations, and recent-transaction rendering. |
| `client/src/api/expenseApi.js` | Axios client and functions for listing, creating, updating, and deleting expenses. |
| `client/src/components/ExpenseForm.jsx` | Validated create/edit form and submission feedback. |
| `client/src/components/ExpenseList.jsx` | Transaction list, search, category filtering, and edit/delete actions. |
| `client/src/components/ExpenseCategoryChart.jsx` | Recharts category-spending bar chart. |
| `client/src/main.jsx` | React application entry point. |
| `client/vite.config.js`, `client/eslint.config.js` | Vite and ESLint configuration. |
| `server/models/Expense.js` | Mongoose schema, category enum, validation, and timestamps. |
| `server/controllers/expenseController.js` | Expense queries and CRUD controller logic. |
| `server/routes/expenseRoutes.js` | Expense REST route definitions. |
| `server/middleware/errorHandler.js` | Not-found handling and centralized JSON error responses. |
| `server/app.js` | Express middleware and API route setup. |
| `server/server.js` | Loads environment configuration, connects to MongoDB, and starts the server. |

---

## 🛠️ Technology Stack

| Layer | Technologies verified in the project |
| --- | --- |
| Database | MongoDB; configured for MongoDB Atlas through `MONGODB_URI` |
| Backend | Node.js, Express 5, Mongoose 9, dotenv, CORS |
| Frontend | React 19, React DOM, Vite 8, JavaScript |
| API client | Axios |
| Charts | Recharts |
| Styling and icons | CSS and inline SVG |
| Development and checks | Nodemon, ESLint |

**Lucide React is not installed or used.** The current interface uses inline SVG icons.

---

## 🗄️ Database Design

The `Expense` Mongoose model stores each transaction as a document. Mongoose adds `createdAt` and `updatedAt` because schema timestamps are enabled.

| Field | Type | Required | Validation and behavior |
| --- | --- | --- | --- |
| `title` | String | Yes | Trimmed; maximum 100 characters. |
| `amount` | Number | Yes | Must be finite and greater than zero. |
| `category` | String | Yes | Trimmed; restricted to the supported category enum. |
| `date` | Date | Yes | Must cast to a valid date. |
| `description` | String | No | Trimmed; maximum 300 characters. |
| `createdAt` | Date | Generated | Automatically set when a record is created. |
| `updatedAt` | Date | Generated | Automatically updated when a record is saved. |

Supported categories: `Food`, `Travel`, `Shopping`, `Bills`, `Entertainment`, `Healthcare`, `Education`, and `Other`. MongoDB also assigns each document an `_id` ObjectId. The schema does not include a user or account field.

---

## ⚙️ Installation & Usage

### Prerequisites

- Git.
- Node.js `20.19+` or `22.12+` and npm. These versions satisfy the installed Vite 8 and Mongoose 9 runtime requirements.
- A MongoDB Atlas cluster, database user, and network access rule that allows your development machine.

### 1. Clone the repository

```powershell
git clone https://github.com/rashmi2307/Expense_Pilot.git
Set-Location .\Expense_Pilot
```

### 2. Configure and install the backend

From the repository root:

```powershell
Set-Location .\server
npm ci
Copy-Item .env.example .env
```

Edit `server\.env` and replace the URI placeholders with your own Atlas connection details. Keep this file private and do not commit it.

### 3. Configure and install the frontend

Open a **second PowerShell terminal** at the repository root:

```powershell
Set-Location .\client
npm ci
Copy-Item .env.example .env
```

### 4. Configure MongoDB Atlas

1. Create or select an Atlas cluster and database.
2. Create a database user and allow your development IP address in Atlas Network Access.
3. Copy the application connection URI from Atlas.
4. Set `MONGODB_URI` in `server\.env`, replacing all placeholders. URL-encode special characters in the username or password when necessary.
5. Never add a real connection URI or credential to source control.

### 5. Start the backend

In the backend terminal, with the current directory set to `server`:

```powershell
npm run dev
```

The development server uses Nodemon. The default port is `5000`; `npm start` runs the server without Nodemon.

### 6. Start the frontend

In the second terminal, with the current directory set to `client`:

```powershell
npm run dev
```

Open the local URL printed by Vite. The frontend expects the backend to be available at the origin configured by `VITE_API_URL`. Restart Vite after changing `client\.env`.

---

## 🔐 Environment Variables

The repository includes separate templates: [`server/.env.example`](server/.env.example) and [`client/.env.example`](client/.env.example). Copy each template to `.env` in its own directory and provide local values.

### `server/.env`

| Variable | Required | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB connection URI read by Mongoose during server startup. |
| `PORT` | No | HTTP server port; defaults to `5000`. |

Example template (replace the placeholders locally):

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-host>/<database>?retryWrites=true&w=majority
```

### `client/.env`

| Variable | Required for local setup | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | Yes | Backend origin used by Axios, such as `http://localhost:5000`. The client appends `/api/expenses`; do not include that path here. |

```env
VITE_API_URL=http://localhost:5000
```

Vite publishes `VITE_`-prefixed values to browser code. Do not put secrets in client environment variables.

---

## 🔌 REST API Documentation

The API base path is `/api/expenses`. With the default local configuration, use `http://localhost:5000/api/expenses`.

| Method | Endpoint | Purpose | Request | Success response and status codes |
| --- | --- | --- | --- | --- |
| `GET` | `/api/expenses` | List expenses sorted by date descending. | Optional query parameters: `search` (case-insensitive title substring), `category` (exact category). | `200 OK`; JSON array of expense documents. `500` for unexpected server/database errors. |
| `POST` | `/api/expenses` | Create an expense. | JSON object with required `title`, `amount`, `category`, `date`; optional `description`. | `201 Created`; saved expense document. `400` for invalid body or expense data; `500` for unexpected errors. |
| `PUT` | `/api/expenses/:id` | Update an expense. | Valid MongoDB ObjectId and JSON body containing all required fields: `title`, `amount`, `category`, `date`. `description` is optional. | `200 OK`; updated expense document. `400` for invalid ID/body/data or missing required fields; `404` if the expense does not exist; `500` for unexpected errors. |
| `DELETE` | `/api/expenses/:id` | Delete an expense. | Valid MongoDB ObjectId; no request body. | `200 OK`; JSON confirmation message. `400` for invalid ID; `404` if the expense does not exist; `500` for unexpected errors. |

Updates require all four required fields; `PUT` does not support partial updates. Valid categories are `Food`, `Travel`, `Shopping`, `Bills`, `Entertainment`, `Healthcare`, `Education`, and `Other`.

### Create expense

```http
POST /api/expenses
Content-Type: application/json
```

```json
{
  "title": "Weekly groceries",
  "amount": 1250.5,
  "category": "Food",
  "date": "2026-08-14",
  "description": "Market shopping"
}
```

Example `201 Created` response:

```json
{
  "_id": "66c4a10e9a1b2c3d4e5f6789",
  "title": "Weekly groceries",
  "amount": 1250.5,
  "category": "Food",
  "date": "2026-08-14T00:00:00.000Z",
  "description": "Market shopping",
  "createdAt": "2026-08-14T10:30:00.000Z",
  "updatedAt": "2026-08-14T10:30:00.000Z",
  "__v": 0
}
```

The ID and timestamps are illustrative. Mongoose serializes dates as ISO strings in JSON.

### List and filter expenses

```http
GET /api/expenses?search=groceries&category=Food
```

Example `200 OK` response:

```json
[
  {
    "_id": "66c4a10e9a1b2c3d4e5f6789",
    "title": "Weekly groceries",
    "amount": 1250.5,
    "category": "Food",
    "date": "2026-08-14T00:00:00.000Z",
    "description": "Market shopping",
    "createdAt": "2026-08-14T10:30:00.000Z",
    "updatedAt": "2026-08-14T10:30:00.000Z",
    "__v": 0
  }
]
```

### Update expense

```http
PUT /api/expenses/66c4a10e9a1b2c3d4e5f6789
Content-Type: application/json
```

```json
{
  "title": "Weekly groceries",
  "amount": 1325,
  "category": "Food",
  "date": "2026-08-14",
  "description": "Updated total"
}
```

Example `200 OK` response: the updated expense document, with the same fields as the create response and an updated `updatedAt` value.

```json
{
  "_id": "66c4a10e9a1b2c3d4e5f6789",
  "title": "Weekly groceries",
  "amount": 1325,
  "category": "Food",
  "date": "2026-08-14T00:00:00.000Z",
  "description": "Updated total",
  "createdAt": "2026-08-14T10:30:00.000Z",
  "updatedAt": "2026-08-14T10:45:00.000Z",
  "__v": 1
}
```

### Delete expense

```http
DELETE /api/expenses/66c4a10e9a1b2c3d4e5f6789
```

Example `200 OK` response:

```json
{
  "message": "Expense deleted successfully"
}
```

### HTTP status codes

| Status | Meaning in this API |
| --- | --- |
| `200 OK` | Expense list, update, or delete request completed. |
| `201 Created` | Expense was created. |
| `400 Bad Request` | Invalid ID/body, missing required update fields, invalid JSON, or schema validation/casting failure. |
| `404 Not Found` | Expense or route was not found. |
| `500 Internal Server Error` | Unexpected server or database error. |

Error responses use a JSON `message` property, for example: `{ "message": "Invalid expense data" }`.

---

## 🖼️ Application Screenshots

The following supplied screenshots are included in the repository. The screenshots display sample transaction data; confirm it is synthetic and safe to publish before pushing the repository publicly.

### 01. Dashboard

Summary cards, category spending chart, and recent transactions.

![SpendLite dashboard](screenshots/01-dashboard.png)

### 02. Add Expense

Expense entry form with title, amount, category, date, and optional description.

![Add Expense form](screenshots/02-add-expense.png)

### 03. Transactions

All Transactions list with expense details and edit/delete controls.

![All Transactions page](screenshots/03-transactions.png)

### 04. Category Chart

Category-wise spending displayed as a bar chart.

![Category spending chart](screenshots/04-category-chart.png)

### 05. Category Filter

Transactions filtered by a selected expense category.

![Filtered transactions](screenshots/05-filter.png)


---

## 🤖 AI-Assisted Development with Code0

Code0 assisted with repository analysis and this documentation task. The README content was compared with the project source and package manifests. No application source code was generated or changed during this documentation work.

The available project files and development interactions do not establish Code0's historical role in implementing the application features. This table records only verifiable assistance and checks from the current documentation work.

| Development Activity | Code0 Assistance | Independent Verification | Outcome |
| --- | --- | --- | --- |
| Architecture and project analysis | Inspected the repository structure, frontend/backend code, schema, routes, and dependencies. | Compared the descriptions and tree with the files present in the workspace. | Current architecture and structure are documented; original implementation history is not established. |
| Database schema and backend API implementation | No backend implementation was performed as part of this README task. | Inspected the existing model, controllers, routes, and error handler; backend syntax checks passed. | Existing schema and endpoints are documented; authorship of the application code is unverified here. |
| Frontend dashboard development | No dashboard feature implementation was performed as part of this README task. | Inspected the React UI and dependencies; ESLint and production build checks passed. | Existing frontend behavior is documented; historical development activity is not verified here. |
| CRUD integration and debugging | Reviewed the existing Axios-to-API flow for documentation accuracy. | Source-level review only; browser CRUD and live API requests were not tested in this task. | Integration is described from code; end-to-end operation remains to be verified. |
| Code review and testing | Assisted with documentation review and execution of available static checks. | Confirmed lint, build, and backend syntax commands completed successfully; no automated test suite exists. | Static checks passed; API, database persistence, and browser tests are pending. |

---

## ⚠️ Demo Disclaimer

SpendLite is a public portfolio demonstration application. The current implementation has **no individual user accounts, authentication, or user-specific data separation**; records are shared demonstration data in the configured database.

**Do not enter actual personal, banking, or financial information.** Do not use production data when testing this application.

---

## 🔮 Future Improvements

- Add authentication and user-specific expense ownership.
- Add monthly budgets, limits, and alerts.
- Add spending trends and date-range comparisons.
- Support CSV export/import.
- Expand analytics and reporting.
- Add automated API, database, and browser tests.

These are proposed enhancements and are not implemented in the current application.

---

## 📄 License

This project is provided for educational and portfolio purposes. All rights are reserved by the author. No open-source license is currently specified in the repository.
