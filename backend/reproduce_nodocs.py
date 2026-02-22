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
    print("Registering without documents...")
    email = f"nodoc_{random.randint(10000,99999)}@example.com"
    
    payload = {
        "firstName": "No",
        "lastName": "Doc",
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
        "licenseNumber": "DL12345",
        "vehicleDetails": "Toyota Camry",
        "documents": [] 
    }
    
    code, resp = post("http://localhost:9090/api/auth/register/driver", payload)
    print(f"Register Status: {code}")
    print(f"Register Response: {resp}")

if __name__ == "__main__":
    verify()
