import urllib.request
import urllib.parse
import json
import ssl

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

BASE_URL = "http://localhost:9090/api"

def run():
    # Login
    print("STEP 1: LOGIN")
    try:
        req = urllib.request.Request(f"{BASE_URL}/auth/login", 
            data=json.dumps({"email": "admin@example.com", "password": "admin123"}).encode('utf-8'),
            headers={'Content-Type': 'application/json'})
        with urllib.request.urlopen(req, context=ctx) as r:
            token = json.loads(r.read().decode('utf-8')).get("token")
            print(f"LOGIN_STATUS: {r.status}")
    except Exception as e:
        print(f"LOGIN_FAILED: {e}")
        return

    # Test
    print("STEP 2: TEST CONTROLLER")
    try:
        req = urllib.request.Request(f"{BASE_URL}/admin/test", method="POST",
            headers={"Authorization": f"Bearer {token}"})
        with urllib.request.urlopen(req, context=ctx) as r:
            print(f"TEST_STATUS: {r.status}")
            print(f"TEST_BODY: {r.read().decode('utf-8')}")
    except Exception as e:
        print(f"TEST_FAILED: {e}")
        # If test fails, reset will likely fail too, but let's try
    
    # Reset
    print("STEP 3: RESET DATA")
    try:
        req = urllib.request.Request(f"{BASE_URL}/admin/reset-data", method="POST",
            headers={"Authorization": f"Bearer {token}"})
        with urllib.request.urlopen(req, context=ctx) as r:
            print(f"RESET_STATUS: {r.status}")
            print(f"RESET_BODY: {r.read().decode('utf-8')}")
    except urllib.error.HTTPError as e:
        print(f"RESET_HTTP_ERROR: {e.code}")
        print(f"RESET_ERROR_BODY: {e.read().decode('utf-8')}")
    except Exception as e:
        print(f"RESET_FAILED_EXCEPTION: {e}")

if __name__ == "__main__":
    run()
