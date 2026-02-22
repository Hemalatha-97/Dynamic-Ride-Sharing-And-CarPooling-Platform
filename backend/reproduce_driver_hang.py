import urllib.request
import json
import urllib.error
import random
import time
import base64

def post(url, data):
    req = urllib.request.Request(url)
    req.add_header('Content-Type', 'application/json')
    jsondata = json.dumps(data).encode('utf-8')
    req.add_header('Content-Length', len(jsondata))
    try:
        response = urllib.request.urlopen(req, jsondata, timeout=30) # 30s timeout
        return response.getcode(), response.read().decode('utf-8')
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode('utf-8')
    except Exception as e:
        return 0, str(e)

def verify():
    print("Registering Driver with LARGE payload...")
    email = f"driver_{random.randint(10000,99999)}@example.com"
    
    # Create a 6MB dummy base64 string
    # 6MB = 6 * 1024 * 1024 bytes
    large_data = "A" * (6 * 1024 * 1024)
    
    payload = {
        "firstName": "Test",
        "lastName": "Driver",
        "email": email,
        "password": "password123",
        "phone": "9876543210",
        "dob": "1985-01-01",
        "gender": "Male",
        
        "houseNumber": "456",
        "street": "Driver St",
        "city": "Autoville",
        "state": "CA",
        "country": "USA",
        "pincode": "90001",
        
        "school10th": "High School",
        "year10th": "2000",
        "percentage10th": "80",
        "college12th": "Junior College",
        "year12th": "2002",
        "percentage12th": "85",
        
        "licenseNumber": "DL1234567890",
        "vehicleDetails": "Toyota Camry - ABC 1234",
        
        "documents": [
            {
                "docType": "AADHAAR",
                "base64Content": large_data, 
                "fileName": "large_aadhaar.txt"
            }
        ]
    }
    
    print(f"Sending request for {email} with {len(json.dumps(payload))/1024/1024:.2f} MB body...")
    start_time = time.time()
    code, resp = post("http://localhost:9090/api/auth/register/driver", payload)
    end_time = time.time()
    
    print(f"Time taken: {end_time - start_time:.2f}s")
    print(f"Register Status: {code}")
    # print(f"Register Response: {resp}") # Don't print huge response if any

if __name__ == "__main__":
    verify()
