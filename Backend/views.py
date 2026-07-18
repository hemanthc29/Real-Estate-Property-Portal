import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from db import get_connection

def cors_response(data, status=200):
    response = JsonResponse(data, status=status, safe=isinstance(data, dict))
    response["Access-Control-Allow-Origin"] = "*"
    response["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
    response["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
    return response

def handle_options():
    response = JsonResponse({"status": "ok"})
    response["Access-Control-Allow-Origin"] = "*"
    response["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
    response["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
    return response

# ==================== MODULE 1: CUSTOMER MANAGEMENT ====================

@csrf_exempt
def get_customers(request):
    if request.method == "OPTIONS":
        return handle_options()
    if request.method != "GET":
        return cors_response({"error": "Method not allowed"}, status=405)
    
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM customer")
    rows = cursor.fetchall()
    conn.close()
    
    customers = [dict(row) for row in rows]
    return cors_response(customers, status=200)

@csrf_exempt
def add_customer(request):
    if request.method == "OPTIONS":
        return handle_options()
    if request.method != "POST":
        return cors_response({"error": "Method not allowed"}, status=405)
    
    try:
        data = json.loads(request.body)
        conn = get_connection()
        cursor = conn.cursor()
        
        c_id = data.get("customer_id")
        if not c_id:
            cursor.execute("SELECT COALESCE(MAX(customer_id), 100) + 1 FROM customer")
            c_id = cursor.fetchone()[0]
            
        cursor.execute("""
            INSERT INTO customer (customer_id, full_name, email, phone, city, password)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (
            c_id,
            data.get("full_name", ""),
            data.get("email", ""),
            data.get("phone", ""),
            data.get("city", ""),
            data.get("password", "")
        ))
        conn.commit()
        conn.close()
        return cors_response({"message": "Customer added successfully", "customer_id": c_id}, status=201)
    except Exception as e:
        return cors_response({"error": str(e)}, status=400)

@csrf_exempt
def update_customer(request, id):
    if request.method == "OPTIONS":
        return handle_options()
    if request.method not in ["PUT", "POST"]:
        return cors_response({"error": "Method not allowed"}, status=405)
    
    try:
        data = json.loads(request.body)
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM customer WHERE customer_id = ?", (id,))
        if not cursor.fetchone():
            conn.close()
            return cors_response({"error": "Customer not found"}, status=404)
        
        cursor.execute("""
            UPDATE customer 
            SET full_name=?, email=?, phone=?, city=?, password=?
            WHERE customer_id=?
        """, (
            data.get("full_name", ""),
            data.get("email", ""),
            data.get("phone", ""),
            data.get("city", ""),
            data.get("password", ""),
            id
        ))
        conn.commit()
        conn.close()
        return cors_response({"message": f"Customer {id} updated successfully"}, status=200)
    except Exception as e:
        return cors_response({"error": str(e)}, status=400)

@csrf_exempt
def delete_customer(request, id):
    if request.method == "OPTIONS":
        return handle_options()
    if request.method not in ["DELETE", "POST"]:
        return cors_response({"error": "Method not allowed"}, status=405)
    
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM customer WHERE customer_id = ?", (id,))
        if not cursor.fetchone():
            conn.close()
            return cors_response({"error": "Customer not found"}, status=404)
        
        cursor.execute("DELETE FROM customer WHERE customer_id = ?", (id,))
        conn.commit()
        conn.close()
        return cors_response({"message": f"Customer {id} deleted successfully"}, status=200)
    except Exception as e:
        return cors_response({"error": str(e)}, status=400)


# ==================== MODULE 2: PROPERTY MANAGEMENT ====================

@csrf_exempt
def get_properties(request):
    if request.method == "OPTIONS":
        return handle_options()
    if request.method != "GET":
        return cors_response({"error": "Method not allowed"}, status=405)
    
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM property")
    rows = cursor.fetchall()
    conn.close()
    
    properties = [dict(row) for row in rows]
    return cors_response(properties, status=200)

@csrf_exempt
def add_property(request):
    if request.method == "OPTIONS":
        return handle_options()
    if request.method != "POST":
        return cors_response({"error": "Method not allowed"}, status=405)
    
    try:
        data = json.loads(request.body)
        conn = get_connection()
        cursor = conn.cursor()
        
        p_id = data.get("property_id")
        if not p_id:
            cursor.execute("SELECT COALESCE(MAX(property_id), 200) + 1 FROM property")
            p_id = cursor.fetchone()[0]
            
        cursor.execute("""
            INSERT INTO property (property_id, property_title, property_type, location, price, bedrooms, bathrooms, area_sqft, status, image_url)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            p_id,
            data.get("property_title", ""),
            data.get("property_type", "Apartment"),
            data.get("location", ""),
            float(data.get("price", 0)),
            int(data.get("bedrooms", 0)),
            int(data.get("bathrooms", 0)),
            int(data.get("area_sqft", 0)),
            data.get("status", "Available"),
            data.get("image_url", "")
        ))
        conn.commit()
        conn.close()
        return cors_response({"message": "Property added successfully", "property_id": p_id}, status=201)
    except Exception as e:
        return cors_response({"error": str(e)}, status=400)

@csrf_exempt
def update_property(request, id):
    if request.method == "OPTIONS":
        return handle_options()
    if request.method not in ["PUT", "POST"]:
        return cors_response({"error": "Method not allowed"}, status=405)
    
    try:
        data = json.loads(request.body)
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM property WHERE property_id = ?", (id,))
        if not cursor.fetchone():
            conn.close()
            return cors_response({"error": "Property not found"}, status=404)
        
        cursor.execute("""
            UPDATE property 
            SET property_title=?, property_type=?, location=?, price=?, bedrooms=?, bathrooms=?, area_sqft=?, status=?, image_url=?
            WHERE property_id=?
        """, (
            data.get("property_title", ""),
            data.get("property_type", "Apartment"),
            data.get("location", ""),
            float(data.get("price", 0)),
            int(data.get("bedrooms", 0)),
            int(data.get("bathrooms", 0)),
            int(data.get("area_sqft", 0)),
            data.get("status", "Available"),
            data.get("image_url", ""),
            id
        ))
        conn.commit()
        conn.close()
        return cors_response({"message": f"Property {id} updated successfully"}, status=200)
    except Exception as e:
        return cors_response({"error": str(e)}, status=400)

@csrf_exempt
def delete_property(request, id):
    if request.method == "OPTIONS":
        return handle_options()
    if request.method not in ["DELETE", "POST"]:
        return cors_response({"error": "Method not allowed"}, status=405)
    
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM property WHERE property_id = ?", (id,))
        if not cursor.fetchone():
            conn.close()
            return cors_response({"error": "Property not found"}, status=404)
        
        cursor.execute("DELETE FROM property WHERE property_id = ?", (id,))
        conn.commit()
        conn.close()
        return cors_response({"message": f"Property {id} deleted successfully"}, status=200)
    except Exception as e:
        return cors_response({"error": str(e)}, status=400)


# ==================== MODULE 3: PROPERTY AGENT MANAGEMENT ====================

@csrf_exempt
def get_agents(request):
    if request.method == "OPTIONS":
        return handle_options()
    if request.method != "GET":
        return cors_response({"error": "Method not allowed"}, status=405)
    
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM agent")
    rows = cursor.fetchall()
    conn.close()
    
    agents = [dict(row) for row in rows]
    return cors_response(agents, status=200)

@csrf_exempt
def add_agent(request):
    if request.method == "OPTIONS":
        return handle_options()
    if request.method != "POST":
        return cors_response({"error": "Method not allowed"}, status=405)
    
    try:
        data = json.loads(request.body)
        conn = get_connection()
        cursor = conn.cursor()
        
        a_id = data.get("agent_id")
        if not a_id:
            cursor.execute("SELECT COALESCE(MAX(agent_id), 300) + 1 FROM agent")
            a_id = cursor.fetchone()[0]
            
        cursor.execute("""
            INSERT INTO agent (agent_id, agent_name, phone, email, experience, specialization)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (
            a_id,
            data.get("agent_name", ""),
            data.get("phone", ""),
            data.get("email", ""),
            int(data.get("experience", 0)),
            data.get("specialization", "")
        ))
        conn.commit()
        conn.close()
        return cors_response({"message": "Agent added successfully", "agent_id": a_id}, status=201)
    except Exception as e:
        return cors_response({"error": str(e)}, status=400)

@csrf_exempt
def update_agent(request, id):
    if request.method == "OPTIONS":
        return handle_options()
    if request.method not in ["PUT", "POST"]:
        return cors_response({"error": "Method not allowed"}, status=405)
    
    try:
        data = json.loads(request.body)
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM agent WHERE agent_id = ?", (id,))
        if not cursor.fetchone():
            conn.close()
            return cors_response({"error": "Agent not found"}, status=404)
        
        cursor.execute("""
            UPDATE agent 
            SET agent_name=?, phone=?, email=?, experience=?, specialization=?
            WHERE agent_id=?
        """, (
            data.get("agent_name", ""),
            data.get("phone", ""),
            data.get("email", ""),
            int(data.get("experience", 0)),
            data.get("specialization", ""),
            id
        ))
        conn.commit()
        conn.close()
        return cors_response({"message": f"Agent {id} updated successfully"}, status=200)
    except Exception as e:
        return cors_response({"error": str(e)}, status=400)

@csrf_exempt
def delete_agent(request, id):
    if request.method == "OPTIONS":
        return handle_options()
    if request.method not in ["DELETE", "POST"]:
        return cors_response({"error": "Method not allowed"}, status=405)
    
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM agent WHERE agent_id = ?", (id,))
        if not cursor.fetchone():
            conn.close()
            return cors_response({"error": "Agent not found"}, status=404)
        
        cursor.execute("DELETE FROM agent WHERE agent_id = ?", (id,))
        conn.commit()
        conn.close()
        return cors_response({"message": f"Agent {id} deleted successfully"}, status=200)
    except Exception as e:
        return cors_response({"error": str(e)}, status=400)


# ==================== MODULE 4: PROPERTY VISIT BOOKING ====================

@csrf_exempt
def get_bookings(request):
    if request.method == "OPTIONS":
        return handle_options()
    if request.method != "GET":
        return cors_response({"error": "Method not allowed"}, status=405)
    
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM booking")
    rows = cursor.fetchall()
    conn.close()
    
    bookings = [dict(row) for row in rows]
    return cors_response(bookings, status=200)

@csrf_exempt
def add_booking(request):
    if request.method == "OPTIONS":
        return handle_options()
    if request.method != "POST":
        return cors_response({"error": "Method not allowed"}, status=405)
    
    try:
        data = json.loads(request.body)
        conn = get_connection()
        cursor = conn.cursor()
        
        b_id = data.get("booking_id")
        if not b_id:
            cursor.execute("SELECT COALESCE(MAX(booking_id), 400) + 1 FROM booking")
            b_id = cursor.fetchone()[0]
            
        cursor.execute("""
            INSERT INTO booking (booking_id, customer_name, property_title, visit_date, visit_time, agent_name, booking_status)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (
            b_id,
            data.get("customer_name", ""),
            data.get("property_title", ""),
            data.get("visit_date", ""),
            data.get("visit_time", ""),
            data.get("agent_name", ""),
            data.get("booking_status", "Scheduled")
        ))
        conn.commit()
        conn.close()
        return cors_response({"message": "Booking scheduled successfully", "booking_id": b_id}, status=201)
    except Exception as e:
        return cors_response({"error": str(e)}, status=400)

@csrf_exempt
def update_booking(request, id):
    if request.method == "OPTIONS":
        return handle_options()
    if request.method not in ["PUT", "POST"]:
        return cors_response({"error": "Method not allowed"}, status=405)
    
    try:
        data = json.loads(request.body)
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM booking WHERE booking_id = ?", (id,))
        if not cursor.fetchone():
            conn.close()
            return cors_response({"error": "Booking not found"}, status=404)
        
        cursor.execute("""
            UPDATE booking 
            SET customer_name=?, property_title=?, visit_date=?, visit_time=?, agent_name=?, booking_status=?
            WHERE booking_id=?
        """, (
            data.get("customer_name", ""),
            data.get("property_title", ""),
            data.get("visit_date", ""),
            data.get("visit_time", ""),
            data.get("agent_name", ""),
            data.get("booking_status", "Scheduled"),
            id
        ))
        conn.commit()
        conn.close()
        return cors_response({"message": f"Booking {id} updated successfully"}, status=200)
    except Exception as e:
        return cors_response({"error": str(e)}, status=400)

@csrf_exempt
def delete_booking(request, id):
    if request.method == "OPTIONS":
        return handle_options()
    if request.method not in ["DELETE", "POST"]:
        return cors_response({"error": "Method not allowed"}, status=405)
    
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM booking WHERE booking_id = ?", (id,))
        if not cursor.fetchone():
            conn.close()
            return cors_response({"error": "Booking not found"}, status=404)
        
        cursor.execute("DELETE FROM booking WHERE booking_id = ?", (id,))
        conn.commit()
        conn.close()
        return cors_response({"message": f"Booking {id} deleted successfully"}, status=200)
    except Exception as e:
        return cors_response({"error": str(e)}, status=400)


# ==================== MODULE 5: INQUIRY MANAGEMENT ====================

@csrf_exempt
def get_inquiries(request):
    if request.method == "OPTIONS":
        return handle_options()
    if request.method != "GET":
        return cors_response({"error": "Method not allowed"}, status=405)
    
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM inquiry")
    rows = cursor.fetchall()
    conn.close()
    
    inquiries = [dict(row) for row in rows]
    return cors_response(inquiries, status=200)

@csrf_exempt
def add_inquiry(request):
    if request.method == "OPTIONS":
        return handle_options()
    if request.method != "POST":
        return cors_response({"error": "Method not allowed"}, status=405)
    
    try:
        data = json.loads(request.body)
        conn = get_connection()
        cursor = conn.cursor()
        
        i_id = data.get("inquiry_id")
        if not i_id:
            cursor.execute("SELECT COALESCE(MAX(inquiry_id), 500) + 1 FROM inquiry")
            i_id = cursor.fetchone()[0]
            
        cursor.execute("""
            INSERT INTO inquiry (inquiry_id, customer_name, property_title, message, inquiry_date, response_status)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (
            i_id,
            data.get("customer_name", ""),
            data.get("property_title", ""),
            data.get("message", ""),
            data.get("inquiry_date", ""),
            data.get("response_status", "Pending")
        ))
        conn.commit()
        conn.close()
        return cors_response({"message": "Inquiry submitted successfully", "inquiry_id": i_id}, status=201)
    except Exception as e:
        return cors_response({"error": str(e)}, status=400)

@csrf_exempt
def update_inquiry(request, id):
    if request.method == "OPTIONS":
        return handle_options()
    if request.method not in ["PUT", "POST"]:
        return cors_response({"error": "Method not allowed"}, status=405)
    
    try:
        data = json.loads(request.body)
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM inquiry WHERE inquiry_id = ?", (id,))
        if not cursor.fetchone():
            conn.close()
            return cors_response({"error": "Inquiry not found"}, status=404)
        
        cursor.execute("""
            UPDATE inquiry 
            SET customer_name=?, property_title=?, message=?, inquiry_date=?, response_status=?
            WHERE inquiry_id=?
        """, (
            data.get("customer_name", ""),
            data.get("property_title", ""),
            data.get("message", ""),
            data.get("inquiry_date", ""),
            data.get("response_status", "Pending"),
            id
        ))
        conn.commit()
        conn.close()
        return cors_response({"message": f"Inquiry {id} updated successfully"}, status=200)
    except Exception as e:
        return cors_response({"error": str(e)}, status=400)

@csrf_exempt
def delete_inquiry(request, id):
    if request.method == "OPTIONS":
        return handle_options()
    if request.method not in ["DELETE", "POST"]:
        return cors_response({"error": "Method not allowed"}, status=405)
    
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM inquiry WHERE inquiry_id = ?", (id,))
        if not cursor.fetchone():
            conn.close()
            return cors_response({"error": "Inquiry not found"}, status=404)
        
        cursor.execute("DELETE FROM inquiry WHERE inquiry_id = ?", (id,))
        conn.commit()
        conn.close()
        return cors_response({"message": f"Inquiry {id} deleted successfully"}, status=200)
    except Exception as e:
        return cors_response({"error": str(e)}, status=400)
