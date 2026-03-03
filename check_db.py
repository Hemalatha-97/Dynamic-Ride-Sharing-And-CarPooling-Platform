import mysql.connector

try:
    conn = mysql.connector.connect(
        host="localhost",
        user="root",
        password="Saha@93470"
    )
    cursor = conn.cursor()
    cursor.execute("SHOW DATABASES")
    databases = cursor.fetchall()
    print("Databases:")
    for db in databases:
        print(f" - {db[0]}")
    
    cursor.execute("USE ridedb_main")
    cursor.execute("SELECT email, password_hash, role_id FROM login_credentials")
    users = cursor.fetchall()
    print("\nUsers in ridedb_main:")
    for user in users:
        print(f" - {user[0]} | Hash: {user[1]} | Role: {user[2]}")
    
    conn.close()
except Exception as e:
    print(f"Error: {e}")
