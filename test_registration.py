
import urllib.request
import json
import ssl
import time

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

BASE_URL = "http://localhost:9090/api/auth/register/driver"

def register_user():
    email = f"driver_{int(time.time())}@example.com"
    
    # Create small base64 data for testing
    file_data = "U29tZSBkdW1teSBjb250ZW50IGZvciB0ZXN0aW5nLg==" # Base64 for "Some dummy content for testing."

    payload = {
        "firstName": "Test",
        "lastName": "Driver",
        "email": email,
        "password": "password123",
        "phone": "9876543210",
        "gender": "Male",
        "dob": "1990-01-01",
        "houseNumber": "1",
        "street": "Test Street",
        "city": "Test City",
        "state": "Test State",
        "country": "Test Country",
        "pincode": "123456",
        # Education
        "school10th": "School A",
        "year10th": "2006",
        "percentage10th": "90",
        "college12th": "College B",
        "year12th": "2008",
        "percentage12th": "85",
        "gradDegree": "B.Tech",
        "gradCollege": "Uni C",
        "gradYear": "2012",
        "gradPercentage": "80",
        # No license/vehicle details needed as per new requirements
        "documents": [
            {
                "docType": "AADHAAR",
                "fileName": "test_aadhaar.txt",
                "base64Content": file_data
            }
        ]
    }

    print(f"Attempting registration for {email}...")
    
    try:
        data = json.dumps(payload).encode('utf-8')
        req = urllib.request.Request(BASE_URL, data=data, headers={'Content-Type': 'application/json'})
        
        with urllib.request.urlopen(req, context=ctx) as response:
            print(f"Status: {response.status}")
            print(f"Response: {response.read().decode('utf-8')}")
            
    except urllib.error.HTTPError as e:
        print(f"HTTP Error: {e.code}")
        try:
            print(f"Error Body: {e.read().decode('utf-8')}")
        except:
            print("Could not read error body")
    except Exception as e:
        print(f"Exception: {e}")

if __name__ == "__main__":
    register_user()
