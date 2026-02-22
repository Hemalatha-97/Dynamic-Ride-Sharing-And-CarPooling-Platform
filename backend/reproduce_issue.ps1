Start-Transcript -Path "reproduce_output.txt" -Force

# Config
$baseUrl = "http://localhost:9090/api"
$adminEmail = "pullemhemalatha@gmail.com"
$adminPass = "admin123"
$driverEmail = "driver" + (Get-Random) + "@test.com"
$driverPass = "driver123"

# 1. Register Driver
Write-Host "Registering Driver: $driverEmail"
$driverData = @{
    fullName = "Test Driver"
    email = $driverEmail
    password = $driverPass
    phone = "1234567890"
    address = "123 Driver St"
    city = "Driver City"
    state = "DS"
    country = "Country"
    pincode = "123456"
    licenseNumber = "LIC12345"
    vehicleDetails = "Test Car"
}
$regResponse = Invoke-RestMethod -Method Post -Uri "$baseUrl/auth/register/driver" -ContentType "application/json" -Body ($driverData | ConvertTo-Json)
Write-Host "Registration Response: $($regResponse | ConvertTo-Json -Depth 2)"

# 2. Login Admin
Write-Host "Logging in Admin..."
$adminLogin = @{ email = $adminEmail; password = $adminPass }
$adminAuth = Invoke-RestMethod -Method Post -Uri "$baseUrl/auth/login" -ContentType "application/json" -Body ($adminLogin | ConvertTo-Json)
$adminToken = $adminAuth.token
Write-Host "Admin Token received."

# 3. Get Pending Approvals
Write-Host "Fetching Pending Approvals..."
$pending = Invoke-RestMethod -Method Get -Uri "$baseUrl/admin/approvals/pending" -Headers @{ Authorization = "Bearer $adminToken" }
$targetRequest = $pending | Where-Object { $_.email -eq $driverEmail }

if ($targetRequest) {
    Write-Host "Found Request ID: $($targetRequest.requestId)"
    
    # 4. Approve Driver
    Write-Host "Approving Driver..."
    $approvalData = @{ action = "APPROVE"; adminRemark = "Auto approved" }
    Invoke-RestMethod -Method Post -Uri "$baseUrl/admin/approve/$($targetRequest.requestId)" -Headers @{ Authorization = "Bearer $adminToken" } -ContentType "application/json" -Body ($approvalData | ConvertTo-Json)
    Write-Host "Driver Approved."
} else {
    Write-Host "Error: Pending request not found for $driverEmail"
    # Proceeding anyway just in case auto-approval is on or something (unlikely)
}

# 5. Get Temp Password from Log
Write-Host "Waiting for email log..."
Start-Sleep -Seconds 5
$logContent = Get-Content "app.log" -Tail 1000
$emailLog = $logContent | Select-String -Pattern "Your temporary password is: (.*)" -Context 0,5
if ($emailLog) {
    $tempPass = $emailLog.Matches.Groups[1].Value.Trim()
    Write-Host "Found Temp Password: $tempPass"

    # 6. Login Driver
    Write-Host "Logging in Driver with Temp Password..."
    $driverLogin = @{ email = $driverEmail; password = $tempPass }
    try {
        $driverAuth = Invoke-RestMethod -Method Post -Uri "$baseUrl/auth/login" -ContentType "application/json" -Body ($driverLogin | ConvertTo-Json)
        $driverToken = $driverAuth.token
        Write-Host "Driver Token received."

        # 7. Post Ride
        Write-Host "Posting a Ride..."
        $rideData = @{
            source = "Test City A"
            destination = "Test City B"
            departureTime = (Get-Date).AddDays(1).ToString("yyyy-MM-ddTHH:mm:ss")
            price = 500.0
            seats = 3
            pickupLocations = @("Loc A1", "Loc A2")
            dropLocations = @("Loc B1", "Loc B2")
        }
        $rideResponse = Invoke-RestMethod -Method Post -Uri "$baseUrl/rides" -Headers @{ Authorization = "Bearer $driverToken" } -ContentType "application/json" -Body ($rideData | ConvertTo-Json)
        Write-Host "Ride Posted: ID $($rideResponse.id)"

        # 8. Get Driver Rides
        Write-Host "Fetching Driver Rides..."
        $myRides = Invoke-RestMethod -Method Get -Uri "$baseUrl/rides/driver" -Headers @{ Authorization = "Bearer $driverToken" }
        
        if ($myRides.Count -gt 0) {
            Write-Host "SUCCESS: Found $($myRides.Count) rides."
            $myRides | ForEach-Object { Write-Host " - Ride ID: $($_.id), Source: $($_.source), Dest: $($_.destination)" }
        } else {
            Write-Host "FAILURE: My Rides list is empty!"
        }

    } catch {
        Write-Host "Error during driver actions: $_"
        if ($_.Exception.Response) {
             $reader = New-Object System.IO.StreamReader $_.Exception.Response.GetResponseStream()
             $responseBody = $reader.ReadToEnd()
             Write-Host "Response Body: $responseBody"
        }
    }

} else {
    Write-Host "Error: Could not find temp password in logs."
}

Stop-Transcript
