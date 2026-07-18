import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'db.sqlite3')

def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_connection()
    cursor = conn.cursor()
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS customer (
            customer_id INTEGER PRIMARY KEY,
            full_name TEXT NOT NULL,
            email TEXT NOT NULL,
            phone TEXT NOT NULL,
            city TEXT NOT NULL,
            password TEXT NOT NULL
        )
    ''')
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS property (
            property_id INTEGER PRIMARY KEY,
            property_title TEXT NOT NULL,
            property_type TEXT NOT NULL,
            location TEXT NOT NULL,
            price REAL NOT NULL,
            bedrooms INTEGER NOT NULL,
            bathrooms INTEGER NOT NULL,
            area_sqft INTEGER NOT NULL,
            status TEXT NOT NULL,
            image_url TEXT NOT NULL
        )
    ''')
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS agent (
            agent_id INTEGER PRIMARY KEY,
            agent_name TEXT NOT NULL,
            phone TEXT NOT NULL,
            email TEXT NOT NULL,
            experience INTEGER NOT NULL,
            specialization TEXT NOT NULL
        )
    ''')
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS booking (
            booking_id INTEGER PRIMARY KEY,
            customer_name TEXT NOT NULL,
            property_title TEXT NOT NULL,
            visit_date TEXT NOT NULL,
            visit_time TEXT NOT NULL,
            agent_name TEXT NOT NULL,
            booking_status TEXT NOT NULL
        )
    ''')
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS inquiry (
            inquiry_id INTEGER PRIMARY KEY,
            customer_name TEXT NOT NULL,
            property_title TEXT NOT NULL,
            message TEXT NOT NULL,
            inquiry_date TEXT NOT NULL,
            response_status TEXT NOT NULL
        )
    ''')
    
    conn.commit()
    seed_initial_data(conn)
    conn.close()

def seed_initial_data(conn):
    cursor = conn.cursor()
    
    # Check if customers exist
    cursor.execute('SELECT COUNT(*) FROM customer')
    if cursor.fetchone()[0] == 0:
        cursor.executemany('''
            INSERT INTO customer (customer_id, full_name, email, phone, city, password)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', [
            (101, "Rahul Sharma", "rahul@gmail.com", "9876543210", "Hyderabad", "rahul123"),
            (102, "Priya Patel", "priya@gmail.com", "9812345678", "Bangalore", "priya123"),
            (103, "Amit Roy", "amit@gmail.com", "9988776655", "Mumbai", "amit123")
        ])

    # Check if properties exist
    cursor.execute('SELECT COUNT(*) FROM property')
    if cursor.fetchone()[0] == 0:
        cursor.executemany('''
            INSERT INTO property (property_id, property_title, property_type, location, price, bedrooms, bathrooms, area_sqft, status, image_url)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', [
            (201, "Luxury 3BHK Apartment", "Apartment", "Bangalore", 8500000, 3, 2, 1650, "Available", "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80"),
            (202, "Skyline View Penthouse", "Apartment", "Mumbai", 24500000, 4, 4, 3200, "Available", "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80"),
            (203, "Greenwood Luxury Villa", "Villa", "Hyderabad", 17500000, 4, 5, 2900, "Available", "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&q=80"),
            (204, "Heritage Independent House", "Independent House", "Chennai", 12000000, 3, 3, 2100, "Rented", "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80"),
            (205, "Prime Tech Hub Office Space", "Commercial", "Bangalore", 45000000, 0, 4, 5500, "Available", "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80"),
            (206, "Sunrise Gated Plot", "Plot", "Pune", 6500000, 0, 0, 2400, "Sold", "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80")
        ])

    # Check if agents exist
    cursor.execute('SELECT COUNT(*) FROM agent')
    if cursor.fetchone()[0] == 0:
        cursor.executemany('''
            INSERT INTO agent (agent_id, agent_name, phone, email, experience, specialization)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', [
            (301, "Anil Kumar", "9876541230", "anil@realestate.com", 8, "Residential Properties"),
            (302, "Sneha Reddy", "9765432109", "sneha@realestate.com", 6, "Luxury Apartments"),
            (303, "Vikram Malhotra", "9654321098", "vikram@realestate.com", 12, "Commercial Real Estate")
        ])

    # Check if bookings exist
    cursor.execute('SELECT COUNT(*) FROM booking')
    if cursor.fetchone()[0] == 0:
        cursor.executemany('''
            INSERT INTO booking (booking_id, customer_name, property_title, visit_date, visit_time, agent_name, booking_status)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', [
            (401, "Rahul Sharma", "Luxury 3BHK Apartment", "2026-08-20", "11:00", "Anil Kumar", "Scheduled"),
            (402, "Priya Patel", "Skyline View Penthouse", "2026-08-22", "15:30", "Sneha Reddy", "Scheduled"),
            (403, "Amit Roy", "Greenwood Luxury Villa", "2026-08-15", "10:00", "Anil Kumar", "Completed")
        ])

    # Check if inquiries exist
    cursor.execute('SELECT COUNT(*) FROM inquiry')
    if cursor.fetchone()[0] == 0:
        cursor.executemany('''
            INSERT INTO inquiry (inquiry_id, customer_name, property_title, message, inquiry_date, response_status)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', [
            (501, "Rahul Sharma", "Luxury 3BHK Apartment", "Is home loan assistance available?", "2026-08-10", "Pending"),
            (502, "Priya Patel", "Skyline View Penthouse", "What are the maintenance charges per month?", "2026-08-12", "Responded"),
            (503, "Amit Roy", "Prime Tech Hub Office Space", "Can we arrange a multi-year commercial lease?", "2026-08-05", "Closed")
        ])

    conn.commit()

if __name__ == '__main__':
    init_db()
    print("Database initialized successfully!")
