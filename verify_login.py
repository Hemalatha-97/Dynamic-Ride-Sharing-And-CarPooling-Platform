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

print("Testing Admin Login (pullemhemalatha@gmail.com):")
test_login("pullemhemalatha@gmail.com", "Saha@93470")

print("\nTesting Driver Login (pushpagolla1@gmail.com):")
test_login("pushpagolla1@gmail.com", "Saha@93470")

print("\nTesting User Login (pullemsahasthra@gmail.com):")
test_login("pullemsahasthra@gmail.com", "Saha@93470")
