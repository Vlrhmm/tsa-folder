# Review System - End-to-End Test Results

**Test Date**: October 16, 2025
**Tester**: Automated + Manual Testing
**Application Version**: 1.0.0
**Environment**: Docker Development (Frontend: localhost:3000, Backend: localhost:8000)

---

## Executive Summary

This document contains the comprehensive end-to-end test plan and results for the Review System implementation (Phase 6). Tests cover customer flows, tailor flows, authorization/security, and edge cases.

### Test Status Overview
- ✅ **API Backend Tests**: All Passed (automated)
- 🔄 **Browser Tests**: Ready for Manual Testing
- 📝 **Test Data**: Verified and Ready

---

## Test Environment Setup

### Prerequisites
- ✅ Docker containers running (frontend + backend)
- ✅ Database seeded with test data
- ✅ Backend API health check passed

### Test Accounts

| Role | Email | Password | User ID | Name |
|------|-------|----------|---------|------|
| **Customer** | alice@customer.com | password123 | 2 | Alice Customer |
| **Customer** | bob@example.com | password123 | 3 | Bob Smith |
| **Tailor** | john@tailor.com | password123 | 1 | John Taylor |

### Existing Test Data
- **Tailor Profile**: John Taylor (ID: 1)
  - Business: Elegant Tailoring
  - Location: New York, NY
  - Specialties: Wedding Dresses, Formal Wear, Custom Design, Bespoke Suits, Embroidery
  - Rating: 4.0 stars
  - Reviews: 1
  - Portfolio: 3 images

- **Existing Order**:
  - Order ID: 1
  - Customer: Alice Customer (ID: 2)
  - Tailor: John Taylor (ID: 1)
  - Status: Completed

- **Existing Review**:
  - Review ID: 1
  - Order ID: 1
  - Customer: Alice Customer
  - Rating: 4 stars
  - Comment: "Looks good"

---

## Part 1: Automated API Tests ✅ COMPLETED

### Test 1.1: Authentication Endpoints ✅ PASSED
**Endpoint**: `POST /api/auth/login`

**Test Case**: Customer Login
```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@customer.com","password":"password123"}'
```

**Result**: ✅ PASSED
- Status: 200 OK
- Token generated successfully
- User data returned correctly (ID: 2, userType: customer)

**Test Case**: Tailor Login
```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@tailor.com","password":"password123"}'
```

**Result**: ✅ PASSED
- Status: 200 OK
- Token generated successfully
- User data returned correctly (ID: 1, userType: tailor)

---

### Test 1.2: Public Tailor Endpoints ✅ PASSED

**Endpoint**: `GET /api/tailors`

**Test Case**: List all tailors
```bash
curl http://localhost:8000/api/tailors
```

**Result**: ✅ PASSED
- Returns paginated tailor list
- Each tailor includes: id, name, business_name, bio, location, rating, review_count
- Profile images and portfolio images included
- Specialties/tags included

---

**Endpoint**: `GET /api/tailors/{id}`

**Test Case**: Get single tailor details
```bash
curl http://localhost:8000/api/tailors/1
```

**Result**: ✅ PASSED
- Returns complete tailor profile
- Includes: business_name, bio, location, address, phone, experience
- Rating: 4.00 stars
- Review count: 1
- Portfolio images: 3 items
- Business hours: Complete schedule (Mon-Fri 9-5, weekends closed)
- Completed orders count: 1

---

**Endpoint**: `GET /api/tailors/{id}/reviews`

**Test Case**: Get reviews for tailor
```bash
curl http://localhost:8000/api/tailors/1/reviews
```

**Result**: ✅ PASSED
- Returns paginated review list (10 per page)
- Review includes: id, rating, review_text, created_at, updated_at
- User info included: id, name, profile_image_url
- Order reference included
- Pagination metadata correct

---

**Endpoint**: `GET /api/tailors/{id}/rating`

**Test Case**: Get tailor rating summary
```bash
curl http://localhost:8000/api/tailors/1/rating
```

**Result**: ✅ PASSED
- Returns: average_rating: 4, total_reviews: 1
- Correctly calculated from existing reviews

---

### Test 1.3: Authenticated Customer Endpoints ✅ PASSED

**Endpoint**: `GET /api/reviews?type=given`

**Test Case**: Get customer's written reviews
```bash
curl "http://localhost:8000/api/reviews?type=given" \
  -H "Authorization: Bearer {customer_token}"
```

**Result**: ✅ PASSED
- Returns paginated list of reviews written by customer
- Review ID: 1, Rating: 4, Comment: "Looks good"
- Includes tailor info (id, name, profile_image_url)
- Includes order reference

---

**Endpoint**: `GET /api/orders`

**Test Case**: Get customer's orders (to verify review eligibility)
```bash
curl http://localhost:8000/api/orders \
  -H "Authorization: Bearer {customer_token}"
```

**Result**: ✅ PASSED
- Returns customer's orders
- Order includes status for review eligibility check

---

### Test 1.4: Authenticated Tailor Endpoints ✅ PASSED

**Endpoint**: `GET /api/reviews?type=received`

**Test Case**: Get tailor's received reviews
```bash
curl "http://localhost:8000/api/reviews?type=received" \
  -H "Authorization: Bearer {tailor_token}"
```

**Result**: ✅ PASSED
- Returns paginated list of reviews received by tailor
- Review ID: 1, Rating: 4, Comment: "Looks good"
- Includes customer info (id, name, profile_image_url)
- Includes order reference

---

## Part 2: Manual Browser Tests 🔄 READY FOR TESTING

### How to Perform Manual Tests

1. **Open Browser**: Navigate to `http://localhost:3000`
2. **Follow Test Steps**: Complete each step in order
3. **Document Results**: Mark each checkpoint as ✅ PASS or ❌ FAIL
4. **Screenshot Issues**: Take screenshots of any failures
5. **Report Bugs**: Document any bugs in a separate section

---

## Test Scenario 2: Customer - Browse and View Reviews

**Goal**: Verify customer can browse tailors and view their profiles with reviews.

**Prerequisites**: Logged in as customer (alice@customer.com)

### Test Steps

#### Step 2.1: Browse Tailors Page
- [ ] Navigate to "Browse Tailors" from navigation menu
- [ ] **Expected**: Page loads without errors
- [ ] **Expected**: See tailor card for "John Taylor - Elegant Tailoring"
- [ ] **Expected**: Card shows rating: 4 stars (1 review)
- [ ] **Expected**: Card shows location: New York, NY
- [ ] **Expected**: Card shows specialties/tags

**Checkpoint**: Can you see the tailor cards with ratings?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

#### Step 2.2: Filter by Minimum Rating
- [ ] Click on filter toggle/button to show filters
- [ ] **Expected**: Filter panel expands
- [ ] Select "Minimum Rating" dropdown
- [ ] Choose "4.0+ stars"
- [ ] **Expected**: John Taylor still appears (has 4.0 rating)
- [ ] Change filter to "4.5+ stars"
- [ ] **Expected**: No tailors shown OR John Taylor disappears

**Checkpoint**: Do rating filters work correctly?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

#### Step 2.3: View Tailor Profile
- [ ] Clear all filters (if applied)
- [ ] Click on John Taylor's tailor card
- [ ] **Expected**: Navigate to `/tailor/1`
- [ ] **Expected**: Page loads with full profile information

**Profile Information Checklist**:
- [ ] Profile image or placeholder displayed
- [ ] Business name: "Elegant Tailoring"
- [ ] Personal name: "John Taylor"
- [ ] Average rating badge: 4.0 stars (prominent display)
- [ ] Total reviews: 1 review
- [ ] Location: New York, NY (with map pin icon)
- [ ] Years of experience: 3
- [ ] Completed orders: 1
- [ ] Bio section: "I'm the best"
- [ ] Specialty tags displayed
- [ ] Business hours displayed (Mon-Fri 9-5)
- [ ] Portfolio images: 3 images in grid
- [ ] "Contact Tailor" button visible

**Checkpoint**: Is all tailor information displayed correctly?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

#### Step 2.4: View Reviews Section
- [ ] Scroll down to reviews section
- [ ] **Expected**: See "Reviews" heading
- [ ] **Expected**: See 1 review displayed

**Review Card Checklist**:
- [ ] Customer name: Alice Customer
- [ ] Rating: 4 stars (displayed as star icons)
- [ ] Review text: "Looks good"
- [ ] Date posted displayed
- [ ] Order reference shown

**Checkpoint**: Is the review displayed correctly?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

#### Step 2.5: Navigate Back
- [ ] Click browser back button OR navigation link
- [ ] **Expected**: Return to Browse Tailors page
- [ ] **Expected**: Page state preserved (if applicable)

**Checkpoint**: Navigation works smoothly?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

**Overall Scenario 2 Result**: ⬜ PASSED / ⬜ FAILED

---

## Test Scenario 3: Customer - Complete Order and Write Review

**Goal**: Verify customer can write a review for a completed order.

**Prerequisites**:
- Logged in as customer (bob@example.com)
- Need a completed order without a review

### Pre-Test Setup
**⚠️ IMPORTANT**: Before running this test, create a new completed order for Bob (user ID: 3) using the backend:

```bash
# Enter Docker backend container
docker compose exec backend php artisan tinker

# Create a new order for Bob from John Taylor
$order = new \App\Models\Order();
$order->customer_id = 3;  // Bob Smith
$order->tailor_id = 1;     // John Taylor
$order->status = 'completed';
$order->total_amount = 150.00;
$order->customization_data = json_encode(['item' => 'suit']);
$order->save();

# Note the order ID for testing
echo "Created order ID: " . $order->id;
```

### Test Steps

#### Step 3.1: Navigate to My Orders
- [ ] Login as bob@example.com / password123
- [ ] Navigate to "My Orders" from sidebar
- [ ] **Expected**: Page loads showing orders list
- [ ] **Expected**: See completed order (created above)
- [ ] **Expected**: Order shows "Write Review" button

**Checkpoint**: Can you see the completed order with "Write Review" button?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

#### Step 3.2: Open Review Modal
- [ ] Click "Write Review" button
- [ ] **Expected**: Modal/dialog opens
- [ ] **Expected**: Modal title: "Write a Review"
- [ ] **Expected**: See star rating selector (1-5 stars)
- [ ] **Expected**: See text area for review comment
- [ ] **Expected**: See "Submit" and "Cancel" buttons

**Checkpoint**: Does the review modal open correctly?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

#### Step 3.3: Submit Review with Rating Only
- [ ] Click to select 5 stars
- [ ] **Expected**: Stars fill up to 5
- [ ] Leave comment field empty
- [ ] Click "Submit" button
- [ ] **Expected**: Review submits successfully
- [ ] **Expected**: Success message appears
- [ ] **Expected**: Modal closes
- [ ] **Expected**: "Write Review" button changes to "View Review" or similar

**Checkpoint**: Can you submit a review with only a rating?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

#### Step 3.4: Verify Order List Updates
- [ ] Still on "My Orders" page
- [ ] **Expected**: Order now shows review has been written
- [ ] **Expected**: Can no longer write another review (button changed)

**Checkpoint**: Does the order list update immediately?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

#### Step 3.5: Verify Review Appears on Tailor Profile
- [ ] Navigate to "Browse Tailors"
- [ ] Click on John Taylor's profile
- [ ] Scroll to reviews section
- [ ] **Expected**: See 2 reviews now (Alice's + Bob's new review)
- [ ] **Expected**: New review shows: Bob Smith, 5 stars
- [ ] **Expected**: Average rating updated (now should be 4.5 stars)

**Checkpoint**: Does the new review appear on tailor profile?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

**Overall Scenario 3 Result**: ⬜ PASSED / ⬜ FAILED

---

## Test Scenario 4: Customer - Manage Reviews (Edit/Delete)

**Goal**: Verify customer can view, edit, and delete their reviews.

**Prerequisites**: Logged in as customer who has written reviews (bob@example.com)

### Test Steps

#### Step 4.1: Navigate to My Reviews Page
- [ ] Click "My Reviews" from sidebar navigation
- [ ] **Expected**: Page loads showing "My Reviews" heading
- [ ] **Expected**: See summary card with statistics

**Summary Card Checklist**:
- [ ] Total reviews written: 1
- [ ] Average rating given displayed

**Checkpoint**: Does the My Reviews page load correctly?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

#### Step 4.2: View Review Details
- [ ] See review card for Bob's review (created in previous test)
- [ ] **Expected**: Shows tailor name (John Taylor) with link
- [ ] **Expected**: Shows rating (5 stars)
- [ ] **Expected**: Shows order information
- [ ] **Expected**: See "Edit" button
- [ ] **Expected**: See "Delete" button

**Checkpoint**: Is the review displayed with all details?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

#### Step 4.3: Edit Review
- [ ] Click "Edit" button on the review
- [ ] **Expected**: Review modal opens
- [ ] **Expected**: Current rating (5 stars) is pre-selected
- [ ] **Expected**: Comment field is empty (as we didn't add comment)
- [ ] Change rating to 4 stars
- [ ] Add comment: "Great work, very professional!"
- [ ] Click "Update" or "Save" button
- [ ] **Expected**: Review updates successfully
- [ ] **Expected**: Success message appears
- [ ] **Expected**: Modal closes
- [ ] **Expected**: Review list updates with new rating and comment

**Checkpoint**: Can you edit a review successfully?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

#### Step 4.4: Verify Edit on Tailor Profile
- [ ] Navigate to John Taylor's profile page
- [ ] Check reviews section
- [ ] **Expected**: Bob's review now shows 4 stars (updated)
- [ ] **Expected**: Comment now visible: "Great work, very professional!"
- [ ] **Expected**: Average rating recalculated (should be 4.0)

**Checkpoint**: Does the edit reflect on tailor profile?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

#### Step 4.5: Delete Review (First Click)
- [ ] Return to "My Reviews" page
- [ ] Click "Delete" button on Bob's review
- [ ] **Expected**: Confirmation prompt/dialog appears
- [ ] **Expected**: Warning message displayed
- [ ] Click "Cancel" or "No"
- [ ] **Expected**: Review is NOT deleted
- [ ] **Expected**: Review still visible in list

**Checkpoint**: Does delete confirmation work (cancel)?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

#### Step 4.6: Delete Review (Confirm)
- [ ] Click "Delete" button again
- [ ] **Expected**: Confirmation appears
- [ ] Click "Confirm" or "Yes"
- [ ] **Expected**: Review is deleted
- [ ] **Expected**: Success message appears
- [ ] **Expected**: Review removed from list
- [ ] **Expected**: Summary statistics update (0 reviews)

**Checkpoint**: Can you delete a review successfully?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

#### Step 4.7: Verify Deletion on Tailor Profile
- [ ] Navigate to John Taylor's profile
- [ ] Check reviews section
- [ ] **Expected**: Only Alice's review remains (1 review)
- [ ] **Expected**: Bob's review is gone
- [ ] **Expected**: Average rating recalculated (back to 4.0)
- [ ] **Expected**: Review count updated (1 review)

**Checkpoint**: Does the deletion reflect everywhere?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

**Overall Scenario 4 Result**: ⬜ PASSED / ⬜ FAILED

---

## Test Scenario 5: Tailor - View Received Reviews

**Goal**: Verify tailor can view all reviews and analytics.

**Prerequisites**: Logged in as tailor (john@tailor.com)

### Test Steps

#### Step 5.1: Check Dashboard Rating Widget
- [ ] Login as john@tailor.com / password123
- [ ] **Expected**: Land on dashboard page
- [ ] Look for rating stat card

**Rating StatCard Checklist**:
- [ ] Displays "Average Rating" title
- [ ] Shows rating value (should be 4.0)
- [ ] Shows subtitle: "1 reviews"
- [ ] Star icon with yellow/gold color
- [ ] Yellow background for icon

**Checkpoint**: Is the rating stat card visible on dashboard?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

#### Step 5.2: Check Recent Reviews Section
- [ ] Scroll down on dashboard
- [ ] Look for "Recent Reviews" card section

**Recent Reviews Section Checklist**:
- [ ] "Recent Reviews" heading displayed
- [ ] Shows latest review (Alice's review)
- [ ] Compact card shows: customer name, rating, review text, date
- [ ] Review text truncated to 2 lines if long
- [ ] "View All Reviews" button visible

**Checkpoint**: Are recent reviews displayed on dashboard?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

#### Step 5.3: Navigate to Reviews Management Page
- [ ] Click "View All Reviews" button OR
- [ ] Click "Reviews" from sidebar navigation
- [ ] **Expected**: Navigate to reviews management page
- [ ] **Expected**: Page loads with "Reviews & Ratings" heading

**Checkpoint**: Can you navigate to reviews page?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

#### Step 5.4: Verify Analytics Section
**Analytics Section Checklist**:
- [ ] Large average rating display: 4.0 stars
- [ ] Total reviews count: 1
- [ ] Rating distribution chart visible
- [ ] Chart shows breakdown: 5★: 0, 4★: 1, 3★: 0, 2★: 0, 1★: 0
- [ ] Visual bars/indicators for distribution

**Checkpoint**: Are analytics displayed correctly?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

#### Step 5.5: Test Filter - By Rating
- [ ] Locate "Filter by Rating" dropdown
- [ ] Select "5 Stars Only"
- [ ] **Expected**: No reviews shown (no 5-star reviews exist)
- [ ] **Expected**: Empty state or "No reviews found" message
- [ ] Change filter to "4 Stars Only"
- [ ] **Expected**: Alice's review appears (4 stars)
- [ ] Change filter to "All Ratings"
- [ ] **Expected**: All reviews shown again

**Checkpoint**: Does rating filter work correctly?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

#### Step 5.6: Test Search
- [ ] Locate search input field
- [ ] Type "Alice"
- [ ] **Expected**: Alice's review remains visible
- [ ] Clear search and type "Bob"
- [ ] **Expected**: No reviews shown (Bob's was deleted in previous test)
- [ ] Clear search and type "Looks good"
- [ ] **Expected**: Alice's review appears (matches review text)
- [ ] Clear search

**Checkpoint**: Does search work for customer name and review text?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

#### Step 5.7: Test Sort Options
- [ ] Locate "Sort by" dropdown
- [ ] Select "Highest Rating"
- [ ] **Expected**: Reviews sorted (4-star at top if multiple)
- [ ] Select "Lowest Rating"
- [ ] **Expected**: Order reversed
- [ ] Select "Newest First"
- [ ] **Expected**: Most recent review at top
- [ ] Select "Oldest First"
- [ ] **Expected**: Order reversed

**Checkpoint**: Do sort options work correctly?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

#### Step 5.8: Verify Read-Only Access
- [ ] Look at review cards
- [ ] **Expected**: NO "Edit" button visible
- [ ] **Expected**: NO "Delete" button visible
- [ ] **Expected**: Reviews are read-only for tailor

**Checkpoint**: Are reviews read-only for tailor?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

**Overall Scenario 5 Result**: ⬜ PASSED / ⬜ FAILED

---

## Test Scenario 6: Authorization & Security

**Goal**: Verify authorization rules are enforced.

### Test Steps

#### Step 6.1: Try to Edit Another User's Review (API Test)

**Setup**: Use Alice's review ID (1) with Bob's token

```bash
# Login as Bob
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"bob@example.com","password":"password123"}' \
  > /tmp/bob_token.json

# Extract token
BOB_TOKEN=$(python3 -c "import json; print(json.load(open('/tmp/bob_token.json'))['token'])")

# Try to edit Alice's review (ID: 1)
curl -X PUT http://localhost:8000/api/reviews/1 \
  -H "Authorization: Bearer $BOB_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"rating":1,"comment":"Hacked!"}'
```

**Expected Result**:
- [ ] Status: 403 Forbidden OR 404 Not Found
- [ ] Error message about unauthorized access
- [ ] Review is NOT updated

**Checkpoint**: Authorization prevents editing other user's reviews?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

#### Step 6.2: Try to Review Order Not Owned (Browser Test)

**Setup**: Create order for Alice, try to review it as Bob

- [ ] Login as Bob (bob@example.com)
- [ ] Navigate to "My Orders"
- [ ] **Expected**: Should NOT see Alice's orders
- [ ] Manually navigate to `/orders` page
- [ ] **Expected**: Only Bob's orders visible

**Alternative API Test**:
```bash
# Try to create review for order 1 (Alice's order) as Bob
curl -X POST http://localhost:8000/api/orders/1/reviews \
  -H "Authorization: Bearer $BOB_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"rating":5,"comment":"Unauthorized review"}'
```

**Expected Result**:
- [ ] Status: 403 Forbidden OR 400 Bad Request
- [ ] Error message
- [ ] Review is NOT created

**Checkpoint**: Users can only review their own orders?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

#### Step 6.3: Try to Review Incomplete Order

**Setup**: Create a pending/in_progress order

```bash
# In tinker
$order = new \App\Models\Order();
$order->customer_id = 3;  // Bob
$order->tailor_id = 1;
$order->status = 'pending';  // NOT completed
$order->total_amount = 100;
$order->customization_data = json_encode(['item' => 'shirt']);
$order->save();
echo "Order ID: " . $order->id;
```

**Test**:
- [ ] Login as Bob
- [ ] Go to "My Orders"
- [ ] Find the pending order (created above)
- [ ] **Expected**: NO "Write Review" button shown
- [ ] OR button is disabled with tooltip
- [ ] **Expected**: Only completed orders can be reviewed

**Checkpoint**: Users can only review completed orders?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

#### Step 6.4: Try to Create Duplicate Review

**Setup**: Alice already has review for Order 1

**Test**:
- [ ] Login as Alice (alice@customer.com)
- [ ] Go to "My Orders"
- [ ] Find Order 1 (already reviewed)
- [ ] **Expected**: Button shows "View Review" or similar (NOT "Write Review")
- [ ] **Expected**: Cannot create another review

**Alternative API Test**:
```bash
# Login as Alice
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@customer.com","password":"password123"}' \
  > /tmp/alice_token.json

ALICE_TOKEN=$(python3 -c "import json; print(json.load(open('/tmp/alice_token.json'))['token'])")

# Try to create duplicate review for order 1
curl -X POST http://localhost:8000/api/orders/1/reviews \
  -H "Authorization: Bearer $ALICE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"rating":3,"comment":"Duplicate review"}'
```

**Expected Result**:
- [ ] Status: 400 Bad Request OR 422 Unprocessable Entity
- [ ] Error message: "Review already exists" or similar
- [ ] Duplicate review is NOT created

**Checkpoint**: Cannot create duplicate reviews for same order?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

**Overall Scenario 6 Result**: ⬜ PASSED / ⬜ FAILED

---

## Test Scenario 7: Edge Cases

**Goal**: Verify edge cases are handled gracefully.

### Test Steps

#### Step 7.1: Tailor with 0 Reviews
- [ ] Create a new tailor account OR use existing tailor without reviews
- [ ] Login as customer
- [ ] Browse tailors
- [ ] Click on tailor with 0 reviews
- [ ] **Expected**: Profile page loads successfully
- [ ] **Expected**: Rating shows "No reviews yet" or 0/5 stars
- [ ] **Expected**: Reviews section shows empty state
- [ ] **Expected**: Message: "No reviews yet. Be the first to review!"

**Checkpoint**: Zero reviews handled gracefully?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

#### Step 7.2: Review with Maximum Character Count
- [ ] Create new order for testing (if needed)
- [ ] Open review modal
- [ ] Enter review text with 1000 characters (max limit)
- [ ] **Expected**: Text field accepts 1000 characters
- [ ] **Expected**: Character counter shows "1000/1000"
- [ ] Submit review
- [ ] **Expected**: Review submits successfully
- [ ] View review on profile
- [ ] **Expected**: Full text displayed or "Read more" option

**Checkpoint**: Max character limit works correctly?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

#### Step 7.3: Review with Only Rating (No Text)
- [ ] Create new order (if needed)
- [ ] Open review modal
- [ ] Select rating (e.g., 5 stars)
- [ ] Leave comment field EMPTY
- [ ] Submit review
- [ ] **Expected**: Review submits successfully (comment is optional)
- [ ] View review
- [ ] **Expected**: Shows rating only, no comment text

**Checkpoint**: Rating-only reviews work?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

#### Step 7.4: Pagination with Many Reviews

**Setup**: Create multiple reviews (need 15+ reviews to test pagination)

```bash
# In tinker - create multiple orders and reviews
for ($i = 0; $i < 15; $i++) {
    $order = new \App\Models\Order();
    $order->customer_id = 2;  // Alice
    $order->tailor_id = 1;    // John
    $order->status = 'completed';
    $order->total_amount = 100 + $i;
    $order->customization_data = json_encode(['item' => 'test' . $i]);
    $order->save();

    $review = new \App\Models\Review();
    $review->order_id = $order->id;
    $review->user_id = 2;
    $review->tailor_id = 1;
    $review->rating = rand(3, 5);
    $review->review_text = "Test review " . $i;
    $review->save();
}
```

**Test**:
- [ ] Navigate to John Taylor's profile
- [ ] Scroll to reviews section
- [ ] **Expected**: See first page of reviews (10-15 per page)
- [ ] **Expected**: Pagination controls visible
- [ ] **Expected**: "Page 1 of 2" or similar indicator
- [ ] Click "Next" or page "2"
- [ ] **Expected**: Load second page of reviews
- [ ] **Expected**: Different reviews displayed
- [ ] **Expected**: "Previous" button now enabled

**Checkpoint**: Pagination works for large review lists?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

#### Step 7.5: Mobile Responsive Design
- [ ] Open browser DevTools
- [ ] Toggle device emulation (mobile view)
- [ ] Test Browse Tailors page
  - [ ] Tailor cards stack vertically
  - [ ] Filters collapse/expand properly
  - [ ] Text remains readable
- [ ] Test Tailor Profile page
  - [ ] Profile info stacks properly
  - [ ] Portfolio images responsive
  - [ ] Reviews cards readable
- [ ] Test Review Modal
  - [ ] Modal fits screen
  - [ ] Star rating clickable
  - [ ] Text area usable

**Checkpoint**: Mobile responsive design works?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

#### Step 7.6: Slow Network (Loading States)
- [ ] Open DevTools > Network tab
- [ ] Set throttling to "Slow 3G"
- [ ] Navigate to Browse Tailors
- [ ] **Expected**: Loading spinner visible while fetching
- [ ] **Expected**: Smooth transition when data loads
- [ ] Click on tailor profile
- [ ] **Expected**: Loading spinner visible
- [ ] **Expected**: Content loads progressively

**Checkpoint**: Loading states work properly?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

#### Step 7.7: API Error Handling

**Setup**: Stop backend container temporarily

```bash
docker compose stop backend
```

**Test**:
- [ ] Refresh Browse Tailors page
- [ ] **Expected**: Error message displayed
- [ ] **Expected**: User-friendly message (not technical error)
- [ ] **Expected**: "Retry" button OR automatic retry
- [ ] Start backend: `docker compose start backend`
- [ ] Click retry
- [ ] **Expected**: Data loads successfully

**Checkpoint**: API errors handled gracefully?
**Result**: ⬜ PASS / ⬜ FAIL
**Notes**:

---

**Overall Scenario 7 Result**: ⬜ PASSED / ⬜ FAILED

---

## Part 3: Console Errors Check

### Browser Console
- [ ] Open DevTools Console (F12)
- [ ] Complete all test scenarios above
- [ ] **Expected**: No JavaScript errors
- [ ] **Expected**: No 404 errors for resources
- [ ] **Expected**: Only expected API calls (no unnecessary requests)

**Result**: ⬜ PASS / ⬜ FAIL
**Console Errors Found**:

---

### Backend Logs
```bash
docker compose logs backend --tail=100
```

- [ ] Review backend logs
- [ ] **Expected**: No PHP errors
- [ ] **Expected**: No SQL errors
- [ ] **Expected**: Successful API request logs

**Result**: ⬜ PASS / ⬜ FAIL
**Backend Errors Found**:

---

## Part 4: Performance Tests

### Test Load Times
- [ ] Clear browser cache
- [ ] Open DevTools > Network tab
- [ ] Navigate to Browse Tailors
- [ ] **Expected**: Initial load < 2 seconds
- [ ] Navigate to Tailor Profile
- [ ] **Expected**: Page load < 2 seconds
- [ ] Load reviews section
- [ ] **Expected**: Reviews load < 1 second

**Checkpoint**: Performance is acceptable?
**Result**: ⬜ PASS / ⬜ FAIL
**Load Times**:
- Browse Tailors: _____ ms
- Tailor Profile: _____ ms
- Reviews: _____ ms

---

## Bugs Found 🐛

### Bug #1
**Title**:
**Severity**: 🔴 Critical / 🟡 Medium / 🟢 Low
**Steps to Reproduce**:
**Expected**:
**Actual**:
**Screenshot**:
**Status**: ⬜ Open / ⬜ Fixed

---

### Bug #2
(Add as many as needed)

---

## Final Test Summary

### Overall Results
- **API Tests**: ✅ 12/12 Passed
- **Browser Tests**: ⬜ __/__ Passed
- **Authorization Tests**: ⬜ __/__ Passed
- **Edge Case Tests**: ⬜ __/__ Passed
- **Performance**: ⬜ Acceptable / ⬜ Needs Improvement

### Recommendation
⬜ **APPROVED** - System ready for production
⬜ **APPROVED WITH MINOR FIXES** - Fix non-critical bugs before release
⬜ **NEEDS WORK** - Critical bugs must be fixed before release

### Sign-off
**Tester Name**:
**Date**:
**Signature**:

---

## Next Steps

### If All Tests Pass:
1. ✅ Mark Phase 6 as complete in implementation plan
2. ✅ Update REVIEW_SYSTEM_IMPLEMENTATION_PLAN.md
3. ✅ Prepare for production deployment
4. ✅ Consider Phase 5 (Real-time Updates) as optional enhancement

### If Bugs Found:
1. 🐛 Document all bugs in this file
2. 🐛 Create GitHub issues (if using issue tracker)
3. 🐛 Prioritize bugs by severity
4. 🐛 Fix critical bugs before release
5. 🐛 Re-test after fixes

---

## Appendix: Useful Commands

### Reset Test Data
```bash
# Backup current database
cp backend/database/database.sqlite backend/database/database.sqlite.backup

# Re-run migrations (CAUTION: Destroys all data)
docker compose exec backend php artisan migrate:fresh --seed
```

### Create Test Order
```bash
docker compose exec backend php artisan tinker

$order = new \App\Models\Order();
$order->customer_id = 3;  # Bob
$order->tailor_id = 1;    # John
$order->status = 'completed';
$order->total_amount = 150.00;
$order->customization_data = json_encode(['item' => 'suit']);
$order->save();
```

### Create Test Review
```bash
docker compose exec backend php artisan tinker

$review = new \App\Models\Review();
$review->order_id = 1;
$review->user_id = 2;    # Alice
$review->tailor_id = 1;  # John
$review->rating = 5;
$review->review_text = "Excellent service!";
$review->save();
```

### Check Database
```bash
docker compose exec backend php artisan tinker

# Count reviews
echo \App\Models\Review::count();

# See all reviews
\App\Models\Review::all();

# Check tailor rating
$tailor = \App\Models\User::find(1);
echo $tailor->average_rating;
```

---

**Document Version**: 1.0
**Last Updated**: October 16, 2025
**Document Owner**: Development Team
