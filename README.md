# Stockroom – Real-Time Inventory Management System

## 1. Project Description

Stockroom is a web-based inventory management application developed to help businesses manage their products and stock efficiently.

The application allows users to register and log in, add and manage products, update stock quantities, search for products, and monitor low-stock items. It also provides activity updates so users can stay informed about inventory changes.

The application uses MongoDB to store inventory data and Socket.IO to communicate updates to connected clients.

## 2. Features and Functionality

- **User Registration and Login:** Users can create an account and securely log in.
- **Role-Based Access:** The first registered user is assigned the administrator role.
- **Product Management:** Add, view, and manage inventory products.
- **Stock Management:** Increase or decrease product stock quantities.
- **Product Search:** Search for products in the inventory.
- **Low-Stock Alerts:** Identify products whose stock is running low.
- **Activity Updates:** View recent inventory-related activities.
- **Real-Time Communication:** Socket.IO notifies connected clients when inventory changes occur.
- **Responsive Interface:** Access the application through a web browser.

## 3. Technologies Used

| Technology | Purpose |
|---|---|
| React | Frontend user interface |
| Vite | Frontend development server and build tool |
| Node.js | Backend runtime |
| Express.js | Backend API development |
| MongoDB | Database |
| Mongoose | MongoDB object modelling |
| Socket.IO | Real-time communication |
| JWT | User authentication |
| bcrypt | Password hashing |
| HTML, CSS, JavaScript | Web application development |
| Git and GitHub | Version control and project hosting |

## 4. Application Architecture

Stockroom follows a client-server architecture.

### Frontend
The React application provides the user interface for registration, login, product management, stock updates, and inventory monitoring.

### Backend
The Node.js and Express.js server handles API requests, authentication, product operations, and inventory-related functionality.

### Database
MongoDB stores user and inventory information.

### Real-Time Communication
Socket.IO communicates inventory updates to connected clients.

### Architecture Flow

```text
             User
               |
               v
       React Frontend
               |
               v
       Express.js API
               |
        +------+------+
        |             |
        v             v
     MongoDB       Socket.IO
        |             |
        v             v
  Stored Data    Connected Clients
```

## 5. Project Folder Structure

```text
inventory/
│
├── client/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── server/
│   ├── src/
│   ├── package.json
│   ├── .env.example
│   └── ...
│
├── .gitignore
├── README.md
└── ...
```

The exact files and folders may vary depending on the implementation.

## 6. Prerequisites

Before running the application, install:

- Node.js and npm
- Visual Studio Code
- MongoDB Atlas account or a local MongoDB installation
- Git

## 7. Setup and Installation

### Step 1: Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Move into the project directory:

```bash
cd inventory
```

### Step 2: Configure the Backend

Open a terminal and navigate to the server folder:

```bash
cd server
```

Install the backend dependencies:

```bash
npm install
```

Create a `.env` file inside the `server` folder.

Add the following configuration:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Replace the example values with your own MongoDB connection string and a secure JWT secret.

**Important:** Never upload the `.env` file or expose your database credentials publicly.

### Step 3: Start the Backend

From the `server` folder, run:

```bash
npm run dev
```

Keep this terminal running.

### Step 4: Configure the Frontend

Open a second terminal and navigate to the client folder:

```bash
cd client
```

Install the frontend dependencies:

```bash
npm install
```

### Step 5: Start the Frontend

Run:

```bash
npm run dev
```

### Step 6: Open the Application

Open the local URL displayed in the terminal. With the default Vite configuration, it is usually:

```text
http://localhost:5173
```

Register an account and log in to start using the application.

## 8. How to Use the Application

1. Open the application in your browser.
2. Register a new account or log in.
3. Access the inventory interface.
4. Add products to the inventory.
5. Update stock quantities when products are added or removed.
6. Search for products.
7. Check low-stock items.
8. Review recent inventory activity.

## 9. Testing

The backend includes a test command, if configured in the server package:

```bash
cd server
npm test
```

Run the application and manually verify:

- User registration and login.
- Product creation and management.
- Stock quantity updates.
- Product search.
- Low-stock identification.
- Activity updates.
- Real-time updates across connected browser sessions.

## 10. Screenshots and Demonstration

Screenshots of the application can be added to a `screenshots` folder in the repository.

Suggested screenshots:

1. Login and Registration Page
2. Main Dashboard
3. Product Management Page
4. Stock Management Page
5. Activity History Page

Add screenshots using Markdown:


![Dashboard](screenshots/overview.png)

![Product Management](screenshots/product.png)

![Sales Management](screenshots/Sales_management.png)


**Live Demonstration:** [Add your demonstration video link here]

<p align="center" width="100%">
<video src="https://github.com/hithalokesh123-cpu/stockroom-inventory-management/blob/main/screenshots/stockroom-live-demonstration_LdT7q0tN.mp4" width="80%" controls></video>
</p>

## 11. AI Development Experience – Code0

Code0, the AI development extension for Visual Studio Code, was used as a development assistant during the project.

It helped with understanding the existing codebase, planning implementation steps, improving the user interface, and identifying and resolving development issues.

### Specific Development Tasks

The following are the tasks to document. Keep only the tasks that you actually completed with Code0:

1. **Code Understanding:** Used Code0 to understand the existing React frontend, Express backend, and project structure.
2. **UI Development:** Used Code0 to assist with developing or improving the inventory dashboard and its user interface.
3. **Navigation:** Used Code0 to assist with implementing the sidebar and navigation between application sections.
4. **Debugging:** Used Code0 to investigate errors and understand possible solutions during development.
5. **Code Explanation:** Used Code0 to understand code changes and review how different components work together.

### Learning from AI-Assisted Development

Code0 was used as a supporting tool rather than a replacement for development and testing. The generated suggestions were reviewed, tested, and understood before being included in the application.

The development process helped improve my understanding of React components, API communication, database connectivity, authentication, and debugging.

## 12. Future Enhancements

- Advanced inventory analytics.
- Product category filters.
- Improved reporting.
- Export inventory data.
- Enhanced user and role management.
- Additional dashboard visualizations.

## 13. Author

**Project:** Stockroom – Real-Time Inventory Management System

**Developed as part of:** Frigga Cloud Labs Assignment

**GitHub Repository:** [https://github.com/hithalokesh123-cpu/stockroom-inventory-management]

---

*This project was developed for learning and demonstrating full-stack web development skills.*
