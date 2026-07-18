# Real Estate Property Portal (EstateVista)

A full-stack web application designed for property owners, buyers, tenants, agents, and administrators to search, manage, and inspect real estate properties.

Built as part of the **PFSD Real Estate Property Portal** project evaluation.

---

## 🛠️ Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6), Fetch API
- **Backend**: Django 5.0, Function-Based Views (FBV), REST APIs
- **Database**: SQLite 3 (`db.sqlite3` auto-initialized with seed data)

---

## 📁 Project Directory Structure

```
RealEstatePropertyPortal/
│
├── Backend/
│   ├── db.py               # SQLite Database schema definition & auto-seeding
│   ├── models.py           # Data definitions
│   ├── views.py            # 20 Function-Based REST API endpoints
│   ├── urls.py             # URL routing mapping for 5 modules
│   ├── settings.py         # Django settings with CORS headers
│   ├── manage.py           # Django command line utility
│   └── db.sqlite3          # SQLite Database file
│
└── Frontend/
    ├── index.html          # Home page with search bar & featured listings
    ├── login.html          # Customer login page
    ├── register.html       # Customer registration page
    ├── properties.html     # Property catalog with advanced filtering & compare
    ├── property_details.html# Detailed view with photo gallery, agent details & map
    ├── bookings.html       # Visit booking page & scheduled visit list
    ├── inquiries.html      # Inquiry submission & status tracker
    ├── customer_dashboard.html # Customer portal (Saved wishlist, visits, inquiries)
    ├── admin_dashboard.html# Full Admin CRUD management for 5 modules
    ├── style.css           # Custom modern glassmorphism & responsive CSS design
    └── script.js            # Fetch API integration & interactive client logic
```

---

## 🚀 How to Run Locally

### 1. Start Django Backend Server

Open a terminal in the project directory:

```bash
python Backend/manage.py runserver 8000
```

The server will automatically create `db.sqlite3` and seed initial sample testing data on startup.

Backend base URL: `http://127.0.0.1:8000/`

### 2. Launch the Frontend

Open `Frontend/index.html` directly in any web browser or serve via Live Server.

---

## 📡 REST API Documentation (20 Endpoints)

| Module | Method | Endpoint | Description |
| :--- | :--- | :--- | :--- |
| **Customer** | `POST` | `/customers/add/` | Add a new customer |
| | `GET` | `/customers/` | Fetch all customers |
| | `PUT` | `/customers/update/<id>/` | Update customer by ID |
| | `DELETE` | `/customers/delete/<id>/` | Delete customer by ID |
| **Property** | `POST` | `/properties/add/` | Add a new property |
| | `GET` | `/properties/` | Fetch all properties |
| | `PUT` | `/properties/update/<id>/` | Update property by ID |
| | `DELETE` | `/properties/delete/<id>/` | Delete property by ID |
| **Agent** | `POST` | `/agents/add/` | Add a new property agent |
| | `GET` | `/agents/` | Fetch all agents |
| | `PUT` | `/agents/update/<id>/` | Update agent by ID |
| | `DELETE` | `/agents/delete/<id>/` | Delete agent by ID |
| **Booking** | `POST` | `/bookings/add/` | Schedule a visit booking |
| | `GET` | `/bookings/` | Fetch all visit bookings |
| | `PUT` | `/bookings/update/<id>/` | Update visit booking by ID |
| | `DELETE` | `/bookings/delete/<id>/` | Delete visit booking by ID |
| **Inquiry** | `POST` | `/inquiries/add/` | Submit a property inquiry |
| | `GET` | `/inquiries/` | Fetch all inquiries |
| | `PUT` | `/inquiries/update/<id>/` | Update inquiry status by ID |
| | `DELETE` | `/inquiries/delete/<id>/` | Delete inquiry by ID |

---

## ⭐ Bonus Features Implemented (+20 Marks)

1. **Advanced Property Search & Filter**: Filter by Location, Property Type (Apartment, Villa, Independent House, Commercial, Plot), and Max Budget.
2. **Property Gallery & Media Details**: Dedicated detail page with high-resolution image showcase and key specs.
3. **Favorite / Wishlist**: Heart icon on property cards allowing instant saving to customer dashboard.
4. **Google Maps Integration**: Location map embedded on property details pages.
5. **Property Comparison**: Floating bar allowing side-by-side comparison of up to 3 properties simultaneously.
