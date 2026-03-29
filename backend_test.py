import requests
import sys
import json
from datetime import datetime

class FashionMarketplaceAPITester:
    def __init__(self, base_url="https://style-forge-46.preview.emergentagent.com"):
        self.base_url = base_url
        self.session = requests.Session()
        self.tests_run = 0
        self.tests_passed = 0
        self.user_token = None
        self.admin_token = None
        self.manufacturer_token = None
        self.test_user_id = None
        self.test_product_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, cookies=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = self.session.get(url, headers=headers)
            elif method == 'POST':
                response = self.session.post(url, json=data, headers=headers)
            elif method == 'PATCH':
                response = self.session.patch(url, json=data, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_user_registration(self):
        """Test user registration"""
        timestamp = datetime.now().strftime('%H%M%S')
        test_data = {
            "name": f"Test User {timestamp}",
            "email": f"testuser{timestamp}@example.com",
            "password": "TestPass123!"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=test_data
        )
        
        if success and 'id' in response:
            self.test_user_id = response['id']
            print(f"   User ID: {self.test_user_id}")
            print(f"   Wallet Balance: ₹{response.get('walletBalance', 0)}")
            return True
        return False

    def test_admin_login(self):
        """Test admin login"""
        success, response = self.run_test(
            "Admin Login",
            "POST",
            "auth/login",
            200,
            data={"email": "admin@fashionapp.com", "password": "admin123"}
        )
        
        if success:
            print(f"   Admin logged in: {response.get('name')}")
            print(f"   Role: {response.get('role')}")
            return True
        return False

    def test_manufacturer_login(self):
        """Test manufacturer login"""
        success, response = self.run_test(
            "Manufacturer Login",
            "POST",
            "auth/login",
            200,
            data={"email": "manufacturer@fashionapp.com", "password": "manufacturer123"}
        )
        
        if success:
            print(f"   Manufacturer logged in: {response.get('name')}")
            print(f"   Role: {response.get('role')}")
            return True
        return False

    def test_user_login(self):
        """Test user login with registered user"""
        # Use the same timestamp as registration
        timestamp = datetime.now().strftime('%H%M%S')
        # Create a new user for login test
        test_data = {
            "name": f"Login Test User {timestamp}",
            "email": f"logintest{timestamp}@example.com",
            "password": "TestPass123!"
        }
        
        # First register the user
        reg_success, reg_response = self.run_test(
            "Register User for Login Test",
            "POST",
            "auth/register",
            200,
            data=test_data
        )
        
        if not reg_success:
            return False
            
        # Then try to login
        success, response = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data={"email": f"logintest{timestamp}@example.com", "password": "TestPass123!"}
        )
        
        if success:
            print(f"   User logged in: {response.get('name')}")
            print(f"   Wallet Balance: ₹{response.get('walletBalance', 0)}")
            return True
        return False

    def test_get_current_user(self):
        """Test getting current user info"""
        success, response = self.run_test(
            "Get Current User",
            "GET",
            "auth/me",
            200
        )
        
        if success:
            print(f"   Current user: {response.get('name')}")
            print(f"   Email: {response.get('email')}")
            print(f"   Role: {response.get('role')}")
            return True
        return False

    def test_create_product(self):
        """Test creating a product/design"""
        product_data = {
            "category": "T-Shirt",
            "designData": {
                "canvas": {
                    "objects": [
                        {"type": "text", "text": "Test Design", "left": 100, "top": 100}
                    ]
                }
            },
            "images": ["https://images.unsplash.com/photo-1620799139507-2a76f79a2f4d"],
            "sellingPrice": 1200.0
        }
        
        success, response = self.run_test(
            "Create Product",
            "POST",
            "products",
            200,
            data=product_data
        )
        
        if success and 'id' in response:
            self.test_product_id = response['id']
            print(f"   Product ID: {self.test_product_id}")
            print(f"   Status: {response.get('status')}")
            print(f"   Selling Price: ₹{response.get('sellingPrice')}")
            return True
        return False

    def test_get_products(self):
        """Test getting all products"""
        success, response = self.run_test(
            "Get All Products",
            "GET",
            "products",
            200
        )
        
        if success:
            print(f"   Found {len(response)} products")
            return True
        return False

    def test_get_products_by_status(self):
        """Test getting products by status"""
        success, response = self.run_test(
            "Get Products by Status (In Production)",
            "GET",
            "products?status=In Production",
            200
        )
        
        if success:
            print(f"   Found {len(response)} products in production")
            return True
        return False

    def test_manufacturer_update_status(self):
        """Test manufacturer updating product status"""
        if not self.test_product_id:
            print("❌ No product ID available for status update test")
            return False
            
        # First login as manufacturer
        self.test_manufacturer_login()
        
        success, response = self.run_test(
            "Update Product Status to Completed",
            "PATCH",
            f"products/{self.test_product_id}/status",
            200,
            data={"status": "Completed"}
        )
        
        return success

    def test_get_my_designs(self):
        """Test getting user's own designs"""
        success, response = self.run_test(
            "Get My Designs",
            "GET",
            "products/my/designs",
            200
        )
        
        if success:
            print(f"   Found {len(response)} user designs")
            return True
        return False

    def test_create_order(self):
        """Test creating an order"""
        if not self.test_product_id:
            print("❌ No product ID available for order test")
            return False
        
        # Create a new buyer user (different from the designer)
        timestamp = datetime.now().strftime('%H%M%S')
        buyer_data = {
            "name": f"Buyer User {timestamp}",
            "email": f"buyer{timestamp}@example.com",
            "password": "BuyerPass123!"
        }
        
        # Register buyer
        buyer_success, buyer_response = self.run_test(
            "Register Buyer for Order Test",
            "POST",
            "auth/register",
            200,
            data=buyer_data
        )
        
        if not buyer_success:
            return False
        
        # Login as buyer
        login_success, login_response = self.run_test(
            "Login Buyer for Order Test",
            "POST",
            "auth/login",
            200,
            data={"email": f"buyer{timestamp}@example.com", "password": "BuyerPass123!"}
        )
        
        if not login_success:
            return False
            
        order_data = {
            "productId": self.test_product_id,
            "size": "M",
            "quantity": 1
        }
        
        success, response = self.run_test(
            "Create Order",
            "POST",
            "orders",
            200,
            data=order_data
        )
        
        if success:
            print(f"   Order ID: {response.get('id')}")
            print(f"   Total Price: ₹{response.get('totalPrice')}")
            print(f"   Status: {response.get('status')}")
            return True
        return False

    def test_get_orders(self):
        """Test getting orders"""
        success, response = self.run_test(
            "Get Orders",
            "GET",
            "orders",
            200
        )
        
        if success:
            print(f"   Found {len(response)} orders")
            return True
        return False

    def test_get_transactions(self):
        """Test getting transactions"""
        success, response = self.run_test(
            "Get Transactions",
            "GET",
            "transactions",
            200
        )
        
        if success:
            print(f"   Found {len(response)} transactions")
            return True
        return False

    def test_admin_get_users(self):
        """Test admin getting all users"""
        # First login as admin
        self.test_admin_login()
        
        success, response = self.run_test(
            "Admin Get All Users",
            "GET",
            "admin/users",
            200
        )
        
        if success:
            print(f"   Found {len(response)} users")
            return True
        return False

    def test_logout(self):
        """Test user logout"""
        success, response = self.run_test(
            "User Logout",
            "POST",
            "auth/logout",
            200
        )
        
        if success:
            print(f"   Logout message: {response.get('message')}")
            return True
        return False

def main():
    print("🚀 Starting Fashion Marketplace API Tests")
    print("=" * 50)
    
    tester = FashionMarketplaceAPITester()
    
    # Test sequence
    test_sequence = [
        ("User Registration", tester.test_user_registration),
        ("Admin Login", tester.test_admin_login),
        ("Manufacturer Login", tester.test_manufacturer_login),
        ("User Login", tester.test_user_login),
        ("Get Current User", tester.test_get_current_user),
        ("Create Product", tester.test_create_product),
        ("Get All Products", tester.test_get_products),
        ("Get Products by Status", tester.test_get_products_by_status),
        ("Get My Designs", tester.test_get_my_designs),
        ("Manufacturer Update Status", tester.test_manufacturer_update_status),
        ("Create Order", tester.test_create_order),
        ("Get Orders", tester.test_get_orders),
        ("Get Transactions", tester.test_get_transactions),
        ("Admin Get Users", tester.test_admin_get_users),
        ("User Logout", tester.test_logout),
    ]
    
    failed_tests = []
    
    for test_name, test_func in test_sequence:
        try:
            if not test_func():
                failed_tests.append(test_name)
        except Exception as e:
            print(f"❌ {test_name} failed with exception: {str(e)}")
            failed_tests.append(test_name)
    
    # Print results
    print("\n" + "=" * 50)
    print("📊 TEST RESULTS")
    print("=" * 50)
    print(f"Tests passed: {tester.tests_passed}/{tester.tests_run}")
    print(f"Success rate: {(tester.tests_passed/tester.tests_run)*100:.1f}%")
    
    if failed_tests:
        print(f"\n❌ Failed tests:")
        for test in failed_tests:
            print(f"   - {test}")
    else:
        print("\n✅ All tests passed!")
    
    return 0 if len(failed_tests) == 0 else 1

if __name__ == "__main__":
    sys.exit(main())