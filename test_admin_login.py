
import requests

def test_admin_login():
    url = "http://localhost:9090/api/auth/login"
    payload = {
        "email": "pullemhemalatha@gmail.com",
        "password": "admin123"
    }
    try:
        response = requests.post(url, json=payload)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        if response.status_code == 200:
            print("SUCCESS: Admin login successful")
        else:
            print("FAILURE: Admin login failed")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_admin_login()
