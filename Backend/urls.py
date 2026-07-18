from django.urls import path
from views import (
    get_customers, add_customer, update_customer, delete_customer,
    get_properties, add_property, update_property, delete_property,
    get_agents, add_agent, update_agent, delete_agent,
    get_bookings, add_booking, update_booking, delete_booking,
    get_inquiries, add_inquiry, update_inquiry, delete_inquiry
)

urlpatterns = [
    # Customer Module APIs
    path('customers/', get_customers, name='get_customers'),
    path('customers/add/', add_customer, name='add_customer'),
    path('customers/update/<int:id>/', update_customer, name='update_customer'),
    path('customers/delete/<int:id>/', delete_customer, name='delete_customer'),

    # Property Module APIs
    path('properties/', get_properties, name='get_properties'),
    path('properties/add/', add_property, name='add_property'),
    path('properties/update/<int:id>/', update_property, name='update_property'),
    path('properties/delete/<int:id>/', delete_property, name='delete_property'),

    # Property Agent Module APIs
    path('agents/', get_agents, name='get_agents'),
    path('agents/add/', add_agent, name='add_agent'),
    path('agents/update/<int:id>/', update_agent, name='update_agent'),
    path('agents/delete/<int:id>/', delete_agent, name='delete_agent'),

    # Property Visit Booking Module APIs
    path('bookings/', get_bookings, name='get_bookings'),
    path('bookings/add/', add_booking, name='add_booking'),
    path('bookings/update/<int:id>/', update_booking, name='update_booking'),
    path('bookings/delete/<int:id>/', delete_booking, name='delete_booking'),

    # Inquiry Module APIs
    path('inquiries/', get_inquiries, name='get_inquiries'),
    path('inquiries/add/', add_inquiry, name='add_inquiry'),
    path('inquiries/update/<int:id>/', update_inquiry, name='update_inquiry'),
    path('inquiries/delete/<int:id>/', delete_inquiry, name='delete_inquiry'),
]
