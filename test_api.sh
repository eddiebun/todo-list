#!/bin/bash

# Load environment variables from backend/.env
if [ -f "backend/.env" ]; then
    export $(grep -v '^#' backend/.env | xargs)
fi

API_URL="http://localhost:3000/api"
USER1_EMAIL="${SEED_ADMIN_EMAIL:-admin@example.com}"
USER2_EMAIL="${TEST_SECONDARY_EMAIL:-secondary@test.com}"
PASSWORD="${SEED_ADMIN_PASSWORD:-password123}"

echo "=== Starting API Tests ==="

# 1. Register User 1
echo "Testing Registration..."
RESP1=$(curl -s -X POST "$API_URL/register" -H "Content-Type: application/json" -d "{\"username\": \"user1\", \"email\": \"$USER1_EMAIL\", \"password\": \"$PASSWORD\"}")
TOKEN1=$(echo $RESP1 | jq -r '.accessToken')
REFRESH1=$(echo $RESP1 | jq -r '.refreshToken')

if [ "$TOKEN1" != "null" ]; then
    echo "[PASS] User 1 Registered"
else
    echo "[FAIL] User 1 Registration: $RESP1"
fi

# 2. Register same user again
RESP=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$API_URL/register" -H "Content-Type: application/json" -d "{\"username\": \"user1\", \"email\": \"$USER1_EMAIL\", \"password\": \"$PASSWORD\"}")
if [ "$RESP" == "400" ]; then
    echo "[PASS] Duplicate Registration Blocked"
else
    echo "[FAIL] Duplicate Registration allowed or wrong status: $RESP"
fi

# 3. Login User 1
echo "Testing Login..."
RESP=$(curl -s -X POST "$API_URL/login" -H "Content-Type: application/json" -d "{\"email\": \"$USER1_EMAIL\", \"password\": \"$PASSWORD\"}")
L_TOKEN1=$(echo $RESP | jq -r '.accessToken')
if [ "$L_TOKEN1" != "null" ]; then
    echo "[PASS] User 1 Logged in"
else
    echo "[FAIL] User 1 Login: $RESP"
fi

# 4. Create Todo
echo "Testing Create Todo..."
RESP=$(curl -s -X POST "$API_URL/todos" -H "Content-Type: application/json" -H "Authorization: Bearer $TOKEN1" -d '{"title": "User 1 Todo", "description": "Description 1"}')
TODO1_ID=$(echo $RESP | jq -r '.id')
if [ "$TODO1_ID" != "null" ]; then
    echo "[PASS] Todo created for User 1 (ID: $TODO1_ID)"
else
    echo "[FAIL] Create Todo: $RESP"
fi

# 5. Create Todo without token
RESP=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$API_URL/todos" -H "Content-Type: application/json" -d '{"title": "Fail Todo"}')
if [ "$RESP" == "401" ]; then
    echo "[PASS] Unauthorized Create Blocked"
else
    echo "[FAIL] Unauthorized Create allowed or wrong status: $RESP"
fi

# 6. Register User 2
RESP2=$(curl -s -X POST "$API_URL/register" -H "Content-Type: application/json" -d "{\"username\": \"user2\", \"email\": \"$USER2_EMAIL\", \"password\": \"$PASSWORD\"}")
TOKEN2=$(echo $RESP2 | jq -r '.accessToken')
echo "[INFO] User 2 Registered"

# 7. Try to update User 1's todo with User 2's token
echo "Testing Authorization (403)..."
RESP=$(curl -s -o /dev/null -w "%{http_code}" -X PUT "$API_URL/todos/$TODO1_ID" -H "Content-Type: application/json" -H "Authorization: Bearer $TOKEN2" -d '{"title": "Hacked Title"}')
if [ "$RESP" == "403" ]; then
    echo "[PASS] Wrong User Update Blocked"
else
    echo "[FAIL] Wrong User Update allowed or wrong status: $RESP"
fi

# 8. Refresh Token
echo "Testing Refresh Token..."
RESP=$(curl -s -X POST "$API_URL/refresh" -H "Content-Type: application/json" -d "{\"refreshToken\": \"$REFRESH1\"}")
NEW_TOKEN=$(echo $RESP | jq -r '.accessToken')
if [ "$NEW_TOKEN" != "null" ] && [ "$NEW_TOKEN" != "$TOKEN1" ]; then
    echo "[PASS] Token Refreshed"
else
    echo "[FAIL] Token Refresh: $RESP"
fi

# 9. Get Todos with Pagination
echo "Testing Pagination..."
# Create a few more todos
curl -s -X POST "$API_URL/todos" -H "Content-Type: application/json" -H "Authorization: Bearer $TOKEN1" -d '{"title": "Todo 2"}' > /dev/null
curl -s -X POST "$API_URL/todos" -H "Content-Type: application/json" -H "Authorization: Bearer $TOKEN1" -d '{"title": "Todo 3"}' > /dev/null
RESP=$(curl -s -X GET "$API_URL/todos?page=1&limit=2" -H "Authorization: Bearer $TOKEN1")
COUNT=$(echo $RESP | jq '.todos | length')
TOTAL=$(echo $RESP | jq '.pagination.total')
if [ "$COUNT" == "2" ] && [ "$TOTAL" -ge "3" ]; then
    echo "[PASS] Pagination Works (Count: $COUNT, Total: $TOTAL)"
else
    echo "[FAIL] Pagination: $RESP"
fi

echo "=== API Tests Completed ==="
