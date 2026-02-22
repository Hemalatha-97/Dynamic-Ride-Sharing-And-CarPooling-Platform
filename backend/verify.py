import urllib.request
import json
import urllib.error
import random
import time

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
    print("Registering...")
    email = f"testuser_{random.randint(10000,99999)}@example.com"
    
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
        
        "school10th": "Public School",
        "year10th": "2006",
        "percentage10th": "85",
        "college12th": "City College",
        "year12th": "2008",
        "percentage12th": "90",
        
        "documents": [
            {
                "docType": "AADHAAR",
                "base64Content": "SGVsbG8=", 
                "fileName": "test.txt"
            }
        ]
    }
    
    code, resp = post("http://localhost:9090/api/auth/register/user", payload)
    print(f"Register Status: {code}")
    
    if code == 200:
        print("Register Success.")
        print("Logging in...")
        code, resp = post("http://localhost:9090/api/auth/login", {
            "email": email,
            "password": "password123"
        })
        print(f"Login Status: {code}")
        print(f"Login Response: {resp}")
        
        if code == 500 and "Account pending approval" in resp:
             print("VERIFICATION PASSED: Login blocked for pending account.")
        else:
             print("VERIFICATION FAILED: Unexpected login response.")
    else:
        print(f"Register Failed: {resp}")

if __name__ == "__main__":
    verify()
