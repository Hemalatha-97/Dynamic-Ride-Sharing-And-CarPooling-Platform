import requests

def test_login(email, password):
    url = "http://localhost:9595/api/auth/login"
    payload = {
        "email": email,
        "password": password
    }
    try:
        response = requests.post(url, json=payload)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
    except Exception as e:
        print(f"Error: {e}")

print("Testing Admin Login:")
test_login("pullemhemalatha@gmail.com", "Saha@93470")

print("\nTesting Pending User Login (should show Forbidden/Account Disabled):")
test_login("admin@example.com", "password") # I don't know the password but let's see if it hits the handler
