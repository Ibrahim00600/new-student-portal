# Payment API Testing Guide

Quick reference for testing the Payment Module API routes.

## Prerequisites

1. **Start the development server**:
   ```bash
   npm run dev
   ```
   Server will run on: http://localhost:3001

2. **Login to get JWT token**:
   ```bash
   POST http://localhost:3001/api/auth/login
   Content-Type: application/json

   {
     "studentId": "25A-MED-NSC-0239",
     "password": "your-password"
   }
   ```
   Token will be stored in cookies automatically.

---

## API Endpoints

### 1. Payment History

**Endpoint**: `GET /api/payment/history`

**cURL**:
```bash
curl -X GET "http://localhost:3001/api/payment/history" \
  --cookie "accessToken=YOUR_JWT_TOKEN"
```

**With Filters**:
```bash
curl -X GET "http://localhost:3001/api/payment/history?semester=2025A&page=1&pageSize=10" \
  --cookie "accessToken=YOUR_JWT_TOKEN"
```

**Expected Response**:
```json
{
  "success": true,
  "payments": [...],
  "pagination": {
    "total": 15,
    "page": 1,
    "pageSize": 20,
    "totalPages": 1
  }
}
```

---

### 2. Payment Receipt

**Endpoint**: `GET /api/payment/receipt/[paymentId]`

**cURL**:
```bash
curl -X GET "http://localhost:3001/api/payment/receipt/PAY123456" \
  --cookie "accessToken=YOUR_JWT_TOKEN"
```

**Expected Response**:
```json
{
  "success": true,
  "receipt": {
    "receiptNumber": "RCP-PAY123456",
    "payment": {...},
    "lineItems": [...],
    "student": {...},
    "totalAmount": 5000.00
  }
}
```

---

### 3. Outstanding Balance

**Endpoint**: `GET /api/payment/outstanding`

**cURL**:
```bash
curl -X GET "http://localhost:3001/api/payment/outstanding" \
  --cookie "accessToken=YOUR_JWT_TOKEN"
```

**Expected Response**:
```json
{
  "success": true,
  "balance": {
    "outstanding": 3500.00,
    "totalFees": 7000.00,
    "totalPaid": 2500.00,
    "scholarships": 1000.00,
    "deadline": null,
    "isOverdue": false,
    "status": "Outstanding"
  }
}
```

---

### 4. Upload Payment Proof

**Endpoint**: `POST /api/payment/upload`

**cURL**:
```bash
curl -X POST "http://localhost:3001/api/payment/upload" \
  --cookie "accessToken=YOUR_JWT_TOKEN" \
  -F "amount=5000" \
  -F "paymentFor=Tuition Fee" \
  -F "semester=2025A" \
  -F "paymentDate=2025-10-01" \
  -F "paymentMethod=Bank Transfer" \
  -F "referenceNumber=REF123456" \
  -F "file=@/path/to/receipt.pdf"
```

**Postman/Thunder Client**:
- Method: POST
- URL: http://localhost:3001/api/payment/upload
- Body Type: form-data
- Fields:
  - amount: 5000 (number)
  - paymentFor: Tuition Fee
  - semester: 2025A
  - paymentDate: 2025-10-01
  - paymentMethod: Bank Transfer
  - referenceNumber: REF123456
  - file: [Select PDF/JPG/PNG file]

**Expected Response**:
```json
{
  "success": true,
  "message": "Payment proof uploaded successfully. Awaiting verification.",
  "paymentId": "1",
  "filePath": "/uploads/payment-proofs/550e8400-e29b-41d4-a716-446655440000.pdf"
}
```

---

### 5. List Uploaded Payments

**Endpoint**: `GET /api/payment/uploads`

**cURL**:
```bash
curl -X GET "http://localhost:3001/api/payment/uploads" \
  --cookie "accessToken=YOUR_JWT_TOKEN"
```

**Expected Response**:
```json
{
  "success": true,
  "uploads": [
    {
      "id": "1",
      "amount": 5000.00,
      "paymentFor": "Tuition Fee",
      "semester": "2025A",
      "status": "Pending",
      "dateUploaded": "2025-10-01T10:00:00.000Z",
      "adminRemarks": null,
      "filePath": "/uploads/payment-proofs/550e8400-e29b-41d4-a716-446655440000.pdf"
    }
  ]
}
```

---

### 6. Eligible Payments for Rollover

**Endpoint**: `GET /api/payment/rollover/eligible`

**cURL**:
```bash
curl -X GET "http://localhost:3001/api/payment/rollover/eligible" \
  --cookie "accessToken=YOUR_JWT_TOKEN"
```

**Expected Response**:
```json
{
  "success": true,
  "eligiblePayments": [
    {
      "id": "PAY123456",
      "date": "2025-08-15T10:00:00.000Z",
      "amount": 6000.00,
      "semester": "2025A",
      "purpose": "Tuition Overpayment",
      "canRollover": 1000.00
    }
  ]
}
```

---

### 7. Submit Rollover Request

**Endpoint**: `POST /api/payment/rollover/request`

**cURL**:
```bash
curl -X POST "http://localhost:3001/api/payment/rollover/request" \
  --cookie "accessToken=YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "paymentId": "PAY123456",
    "targetSemester": "2025B",
    "reason": "I overpaid in the previous semester and would like to apply the excess amount to my current semester fees."
  }'
```

**Postman/Thunder Client**:
- Method: POST
- URL: http://localhost:3001/api/payment/rollover/request
- Body Type: raw JSON
- Body:
```json
{
  "paymentId": "PAY123456",
  "targetSemester": "2025B",
  "reason": "I overpaid in the previous semester and would like to apply the excess amount to my current semester fees."
}
```

**Expected Response**:
```json
{
  "success": true,
  "message": "Rollover request submitted successfully. Awaiting admin approval.",
  "requestId": "1"
}
```

---

### 8. Rollover History

**Endpoint**: `GET /api/payment/rollover/history`

**cURL**:
```bash
curl -X GET "http://localhost:3001/api/payment/rollover/history" \
  --cookie "accessToken=YOUR_JWT_TOKEN"
```

**Expected Response**:
```json
{
  "success": true,
  "rollovers": [
    {
      "id": "1",
      "paymentAmount": 1000.00,
      "originalSemester": "2025A",
      "targetSemester": "2025B",
      "reason": "I overpaid in the previous semester...",
      "status": "Applied",
      "dateApplied": "2025-10-01T10:00:00.000Z",
      "adminRemarks": null,
      "dateProcessed": null
    }
  ]
}
```

---

## Testing with Postman/Thunder Client

### Import Collection

Create a new collection with the following requests:

1. **Login** (to get token)
2. **Payment History**
3. **Payment Receipt**
4. **Outstanding Balance**
5. **Upload Payment**
6. **List Uploads**
7. **Eligible Payments**
8. **Rollover Request**
9. **Rollover History**

### Environment Variables

Set up environment variables:
```
baseUrl: http://localhost:3001
accessToken: (will be set after login)
```

---

## Common Error Responses

### 401 Unauthorized
```json
{
  "success": false,
  "error": {
    "type": "AUTHENTICATION_ERROR",
    "message": "Authentication required"
  },
  "timestamp": "2025-10-14T10:00:00.000Z"
}
```

**Solution**: Login to get a valid JWT token

---

### 400 Bad Request
```json
{
  "success": false,
  "error": {
    "type": "VALIDATION_ERROR",
    "message": "Amount must be positive"
  },
  "timestamp": "2025-10-14T10:00:00.000Z"
}
```

**Solution**: Check your request data against validation rules

---

### 404 Not Found
```json
{
  "success": false,
  "error": {
    "type": "NOT_FOUND_ERROR",
    "message": "Payment receipt not found"
  },
  "timestamp": "2025-10-14T10:00:00.000Z"
}
```

**Solution**: Use a valid payment ID that belongs to your account

---

## Testing Checklist

- [ ] Login as 25A-MED-NSC-0239 user
- [ ] Fetch payment history (empty or with data)
- [ ] View payment receipt (if payment exists)
- [ ] Check outstanding balance
- [ ] Upload payment proof (PDF, JPG, or PNG)
- [ ] List uploaded payments
- [ ] Check eligible payments for rollover
- [ ] Submit rollover request (if eligible payment exists)
- [ ] View rollover history
- [ ] Test with invalid file type (should fail)
- [ ] Test with oversized file (should fail)
- [ ] Test with missing authentication (should return 401)
- [ ] Test pagination on payment history
- [ ] Test filters on payment history

---

## Sample Test Data

### Sample Payment Upload
```
amount: 5000.00
paymentFor: Tuition Fee
semester: 2025A
paymentDate: 2025-10-01
paymentMethod: Bank Transfer
referenceNumber: BTR123456789
file: receipt.pdf (< 5MB)
```

### Sample Rollover Request
```json
{
  "paymentId": "PAY123456",
  "targetSemester": "2025B",
  "reason": "I made an overpayment during the previous semester. I would like to request that the excess amount be rolled over to my current semester to offset my tuition fees. Thank you."
}
```

---

## Notes

1. **Authentication**: All endpoints require valid JWT token in cookies
2. **File Upload**: Maximum file size is 5MB
3. **Allowed File Types**: PDF, JPG, JPEG, PNG
4. **Pagination**: Default page size is 20, maximum is 100
5. **Date Format**: ISO 8601 format (YYYY-MM-DD or full ISO string)
6. **Rollover Reason**: Must be 20-500 characters

---

## Troubleshooting

### Token Not Working
- Clear browser cookies
- Login again to get fresh token
- Check token expiration

### File Upload Fails
- Check file size (must be < 5MB)
- Check file type (PDF, JPG, PNG only)
- Ensure uploads directory exists and has write permissions

### No Data Returned
- Check if 25A-MED-NSC-0239 user has payment data in database
- Verify student ID in token matches database records
- Check database connection

---

**Last Updated**: October 14, 2025
**Server**: http://localhost:3001
**Status**: Ready for Testing
