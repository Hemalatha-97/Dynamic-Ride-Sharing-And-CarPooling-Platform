import urllib.request
import json
import urllib.error
import random

def post(url, data):
    req = urllib.request.Request(url)
    req.add_header('Content-Type', 'application/json')
    jsondata = json.dumps(data).encode('utf-8')
    req.add_header('Content-Length', len(jsondata))
    try:
        response = urllib.request.urlopen(req, jsondata)
        return response.getcode(), response.read().decode('utf-8')
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode('utf-8')
    except Exception as e:
        return 0, str(e)

def verify():
    print("Registering to trigger error...")
    # Use a fixed email to ensure duplicate error
    email = "test_duplicate@example.com"
    
    payload = {
        "firstName": "Test",
        "lastName": "User",
        "email": email,
        "password": "password123",
        "phone": "9999999999",
        "dob": "1990-01-01",
        "gender": "Male",
        "houseNumber": "123",
        "street": "Main St",
        "city": "Metropolis",
        "state": "NY",
        "country": "USA",
        "pincode": "10001",
        "documents": [] 
    }
    
    # First attempt - might succeed
    print("Attempt 1:")
    code1, resp1 = post("http://localhost:9090/api/auth/register/user", payload)
    print(f"Status: {code1}, Response: {resp1}")

    # Second attempt - SHOULD fail with specific message
    print("\nAttempt 2 (Expected Duplicate):")
    code2, resp2 = post("http://localhost:9090/api/auth/register/user", payload)
    try:
        data = json.loads(resp2)
        print(f"Status: {code2}, Message: {data.get('message', 'No message')}")
    except:
        print(f"Status: {code2}, Response: {resp2}")

if __name__ == "__main__":
    verify()
