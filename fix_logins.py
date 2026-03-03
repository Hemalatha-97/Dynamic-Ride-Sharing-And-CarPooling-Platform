import mysql.connector

def reset_passwords():
    # Saha@93470 hash (standard BCrypt)
    # This hash corresponds to 'Saha@93470'
    hashed_pass = "$2a$10$u.fgIb/AsB8661v0hSC7g.wzcbxspksHpJECukAdnJ00j8DW4iFfK"
    
    emails = [
        "pullemhemalatha@gmail.com",
        "pushpagolla1@gmail.com",
        "test.passenger@example.com"
    ]
    
    try:
        conn = mysql.connector.connect(
            host="localhost",
            user="root",
            password="Saha@93470",
            database="ride_sharing_db"
        )
        cursor = conn.cursor()
        
        for email in emails:
            # Update password and set is_first_login to 0
            cursor.execute(
                "UPDATE login_credentials SET password_hash = %s, is_first_login = 0 WHERE email = %s",
                (hashed_pass, email)
            )
            print(f"Updated {email}: {cursor.rowcount} row(s) affected")
            
            # Ensure status is approved in profile tables
            if "passenger" in email or "user" in email:
                cursor.execute(
                    "UPDATE users SET status = 'APPROVED' WHERE id IN (SELECT id FROM login_credentials WHERE email = %s)",
                    (email,)
                )
            elif "pushpagolla1" in email:
                cursor.execute(
                    "UPDATE driver_profiles SET status = 'APPROVED' WHERE credential_id IN (SELECT id FROM login_credentials WHERE email = %s)",
                    (email,)
                )
        
        conn.commit()
        print("Changes committed successfully.")
        
        # Verify the hash for one account
        cursor.execute("SELECT email, password_hash FROM login_credentials WHERE email = %s", (emails[0],))
        row = cursor.fetchone()
        if row:
            print(f"Verification - {row[0]}: {row[1]}")
            
        cursor.close()
        conn.close()
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    reset_passwords()
