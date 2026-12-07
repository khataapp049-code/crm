# Nastro Blu Webhook Order Simulator
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "Sending Simulated Website Order to CRM..." -ForegroundColor Cyan
Write-Host "========================================================" -ForegroundColor Cyan

$uniqueId = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds().ToString()

$orderData = @{
    idempotency_key = "cart_test_$uniqueId"
    storefront_order_id = "WB-" + (Get-Random -Minimum 1000 -Maximum 9999)
    customer_phone = "+919849012345"
    customer_name = "Dr. Srinivas Rao"
    customer_email = "srinivas.rao@gmail.com"
    channel = "ONLINE_WEB"
    payment_method = "UPI"
    items = @(
        @{ sku = "NB-GHEE-A2-1L"; quantity = 1; unit_price = 2200 },
        @{ sku = "NB-OIL-GN-1L"; quantity = 2; unit_price = 340 }
    )
    shipping_address = @{
        address = "Plot 42, DD Colony"
        city = "Hyderabad"
        pincode = "500013"
    }
} | ConvertTo-Json -Depth 5

try {
    $res = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/integrations/storefront/orders" -Method Post -Body $orderData -ContentType "application/json"
    
    Write-Host ""
    Write-Host "SUCCESS! Order received by CRM:" -ForegroundColor Green
    Write-Host ("Order Number: " + $res.order.order_number) -ForegroundColor White
    Write-Host ("Customer:     " + $res.order.customer_name) -ForegroundColor White
    Write-Host ("Total Amount: Rs. " + $res.order.total_amount) -ForegroundColor White
    Write-Host ("Status:       " + $res.order.status) -ForegroundColor White
    Write-Host ""
    Write-Host "Open http://localhost:3000/ in your browser and check the Orders screen!" -ForegroundColor Cyan
} catch {
    Write-Host ""
    Write-Host "Error: Make sure the server is running on http://localhost:3000 first (run .\start.bat)" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Yellow
}
