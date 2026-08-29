#!/usr/bin/env python3
"""
VectorCraft Digital Backend API Test Suite
Tests all endpoints for the Next.js catch-all route
"""

import requests
import json
import sys
from typing import Dict, Any, List

# Configuration
BASE_URL = "https://craft-toolkit-1.preview.emergentagent.com/api"
ADMIN_PASSWORD = "vectorcraft2825"
WRONG_PASSWORD = "wrongpassword123"

class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    END = '\033[0m'

def log_test(name: str):
    print(f"\n{Colors.BLUE}{'='*80}{Colors.END}")
    print(f"{Colors.BLUE}TEST: {name}{Colors.END}")
    print(f"{Colors.BLUE}{'='*80}{Colors.END}")

def log_success(message: str):
    print(f"{Colors.GREEN}✓ {message}{Colors.END}")

def log_error(message: str):
    print(f"{Colors.RED}✗ {message}{Colors.END}")

def log_info(message: str):
    print(f"{Colors.YELLOW}ℹ {message}{Colors.END}")

# Test results tracking
test_results = {
    "passed": 0,
    "failed": 0,
    "errors": []
}

def assert_status(response: requests.Response, expected: int, test_name: str):
    """Assert response status code"""
    if response.status_code == expected:
        log_success(f"Status code: {response.status_code} (expected {expected})")
        test_results["passed"] += 1
        return True
    else:
        error_msg = f"{test_name}: Expected status {expected}, got {response.status_code}"
        log_error(error_msg)
        log_error(f"Response: {response.text[:200]}")
        test_results["failed"] += 1
        test_results["errors"].append(error_msg)
        return False

def assert_field(data: Dict, field: str, test_name: str, expected_type=None, expected_value=None):
    """Assert field exists and optionally check type/value"""
    if field not in data:
        error_msg = f"{test_name}: Missing field '{field}'"
        log_error(error_msg)
        test_results["failed"] += 1
        test_results["errors"].append(error_msg)
        return False
    
    if expected_type and not isinstance(data[field], expected_type):
        error_msg = f"{test_name}: Field '{field}' has wrong type. Expected {expected_type}, got {type(data[field])}"
        log_error(error_msg)
        test_results["failed"] += 1
        test_results["errors"].append(error_msg)
        return False
    
    if expected_value is not None and data[field] != expected_value:
        error_msg = f"{test_name}: Field '{field}' has wrong value. Expected {expected_value}, got {data[field]}"
        log_error(error_msg)
        test_results["failed"] += 1
        test_results["errors"].append(error_msg)
        return False
    
    log_success(f"Field '{field}' present and valid")
    test_results["passed"] += 1
    return True

def test_1_get_products_autoseed():
    """Test 1: GET /api/products - Auto-seed and structure validation"""
    log_test("1. GET /api/products - Auto-seed and structure validation")
    
    try:
        response = requests.get(f"{BASE_URL}/products", timeout=10)
        
        if not assert_status(response, 200, "GET /products"):
            return None
        
        products = response.json()
        
        # Verify it's an array
        if not isinstance(products, list):
            log_error("Response is not an array")
            test_results["failed"] += 1
            test_results["errors"].append("GET /products: Response is not an array")
            return None
        
        log_success(f"Returned array with {len(products)} products")
        test_results["passed"] += 1
        
        # Verify 4 seeded products
        if len(products) != 4:
            log_error(f"Expected 4 products, got {len(products)}")
            test_results["failed"] += 1
            test_results["errors"].append(f"GET /products: Expected 4 products, got {len(products)}")
        else:
            log_success("4 products auto-seeded")
            test_results["passed"] += 1
        
        # Verify product names
        expected_names = ['PixelForge', 'FormatFlux', 'VaultKey', 'MetaScrub']
        actual_names = [p.get('name') for p in products]
        if actual_names == expected_names:
            log_success(f"Product names match: {expected_names}")
            test_results["passed"] += 1
        else:
            log_error(f"Product names mismatch. Expected {expected_names}, got {actual_names}")
            test_results["failed"] += 1
            test_results["errors"].append(f"GET /products: Product names mismatch")
        
        # Verify first product structure
        if products:
            product = products[0]
            log_info(f"Validating structure of first product: {product.get('name')}")
            
            # Check required fields
            assert_field(product, 'id', 'Product structure', str)
            assert_field(product, 'name', 'Product structure', str)
            assert_field(product, 'shortDescription', 'Product structure', str)
            assert_field(product, 'longOverview', 'Product structure', str)
            assert_field(product, 'pricingType', 'Product structure', str)
            assert_field(product, 'price', 'Product structure', (int, float))
            assert_field(product, 'thumbnail', 'Product structure', str)
            assert_field(product, 'checkoutLink', 'Product structure', str)
            assert_field(product, 'features', 'Product structure', list)
            assert_field(product, 'specs', 'Product structure', list)
            assert_field(product, 'screenshots', 'Product structure', list)
            assert_field(product, 'order', 'Product structure', int)
            
            # Verify pricingType is valid
            if product.get('pricingType') in ['one-time', 'subscription']:
                log_success(f"pricingType is valid: {product.get('pricingType')}")
                test_results["passed"] += 1
            else:
                log_error(f"Invalid pricingType: {product.get('pricingType')}")
                test_results["failed"] += 1
                test_results["errors"].append(f"Product structure: Invalid pricingType")
            
            # Verify UUID format (basic check)
            product_id = product.get('id', '')
            if len(product_id) == 36 and product_id.count('-') == 4:
                log_success(f"ID is UUID format: {product_id}")
                test_results["passed"] += 1
            else:
                log_error(f"ID is not UUID format: {product_id}")
                test_results["failed"] += 1
                test_results["errors"].append(f"Product structure: ID is not UUID format")
            
            # Verify no _id field (MongoDB field should be stripped)
            if '_id' in product:
                log_error("MongoDB _id field is present (should be stripped)")
                test_results["failed"] += 1
                test_results["errors"].append("Product structure: MongoDB _id field present")
            else:
                log_success("MongoDB _id field correctly stripped")
                test_results["passed"] += 1
            
            # Verify specs structure
            if product.get('specs') and len(product['specs']) > 0:
                spec = product['specs'][0]
                if 'label' in spec and 'value' in spec:
                    log_success(f"Specs have correct structure: {spec}")
                    test_results["passed"] += 1
                else:
                    log_error(f"Specs missing label/value: {spec}")
                    test_results["failed"] += 1
                    test_results["errors"].append("Product structure: Specs missing label/value")
        
        # Verify sorting by order
        orders = [p.get('order', -1) for p in products]
        if orders == sorted(orders):
            log_success(f"Products sorted by order ascending: {orders}")
            test_results["passed"] += 1
        else:
            log_error(f"Products not sorted by order. Got: {orders}, Expected: {sorted(orders)}")
            test_results["failed"] += 1
            test_results["errors"].append("GET /products: Not sorted by order")
        
        return products
        
    except Exception as e:
        log_error(f"Exception during test: {str(e)}")
        test_results["failed"] += 1
        test_results["errors"].append(f"GET /products: Exception - {str(e)}")
        return None

def test_2_admin_login_success():
    """Test 2: POST /api/admin/login - Correct password"""
    log_test("2. POST /api/admin/login - Correct password")
    
    try:
        response = requests.post(
            f"{BASE_URL}/admin/login",
            json={"password": ADMIN_PASSWORD},
            timeout=10
        )
        
        if not assert_status(response, 200, "Admin login (correct password)"):
            return None
        
        data = response.json()
        
        assert_field(data, 'success', 'Admin login', bool, True)
        assert_field(data, 'token', 'Admin login', str, ADMIN_PASSWORD)
        
        log_success(f"Login successful with token: {data.get('token')}")
        return data.get('token')
        
    except Exception as e:
        log_error(f"Exception during test: {str(e)}")
        test_results["failed"] += 1
        test_results["errors"].append(f"Admin login (correct): Exception - {str(e)}")
        return None

def test_3_admin_login_failure():
    """Test 3: POST /api/admin/login - Wrong password"""
    log_test("3. POST /api/admin/login - Wrong password")
    
    try:
        response = requests.post(
            f"{BASE_URL}/admin/login",
            json={"password": WRONG_PASSWORD},
            timeout=10
        )
        
        if not assert_status(response, 401, "Admin login (wrong password)"):
            return
        
        data = response.json()
        
        assert_field(data, 'success', 'Admin login failure', bool, False)
        
        log_success("Login correctly rejected with 401")
        
    except Exception as e:
        log_error(f"Exception during test: {str(e)}")
        test_results["failed"] += 1
        test_results["errors"].append(f"Admin login (wrong): Exception - {str(e)}")

def test_4_auth_enforcement_post():
    """Test 4: POST /api/products without auth - Should return 401"""
    log_test("4. POST /api/products without auth - Should return 401")
    
    try:
        # Test without header
        response = requests.post(
            f"{BASE_URL}/products",
            json={"name": "Test Product"},
            timeout=10
        )
        
        if not assert_status(response, 401, "POST /products without auth"):
            return
        
        log_success("POST /products correctly rejected without auth header")
        
        # Test with wrong token
        response = requests.post(
            f"{BASE_URL}/products",
            json={"name": "Test Product"},
            headers={"x-admin-token": WRONG_PASSWORD},
            timeout=10
        )
        
        if not assert_status(response, 401, "POST /products with wrong token"):
            return
        
        log_success("POST /products correctly rejected with wrong token")
        
    except Exception as e:
        log_error(f"Exception during test: {str(e)}")
        test_results["failed"] += 1
        test_results["errors"].append(f"Auth enforcement POST: Exception - {str(e)}")

def test_5_full_crud_lifecycle():
    """Test 5: Full CRUD lifecycle with auth"""
    log_test("5. Full CRUD lifecycle with auth")
    
    headers = {"x-admin-token": ADMIN_PASSWORD}
    created_id = None
    
    try:
        # CREATE - POST /api/products
        log_info("Step 1: CREATE - POST /api/products")
        new_product = {
            "name": "TestProduct",
            "shortDescription": "A test product for API validation",
            "longOverview": "This is a comprehensive test product created to validate the full CRUD lifecycle of the VectorCraft API.",
            "pricingType": "subscription",
            "price": 12,
            "thumbnail": "https://example.com/thumb.jpg",
            "checkoutLink": "https://buy.stripe.com/test_testproduct",
            "features": ["Feature 1", "Feature 2", "Feature 3"],
            "specs": [
                {"label": "Platform", "value": "All platforms"},
                {"label": "License", "value": "Monthly"}
            ],
            "screenshots": ["https://example.com/screen1.jpg", "https://example.com/screen2.jpg"]
        }
        
        response = requests.post(
            f"{BASE_URL}/products",
            json=new_product,
            headers=headers,
            timeout=10
        )
        
        if not assert_status(response, 200, "CREATE product"):
            return
        
        created = response.json()
        created_id = created.get('id')
        
        if not created_id:
            log_error("Created product has no ID")
            test_results["failed"] += 1
            test_results["errors"].append("CREATE: No ID returned")
            return
        
        log_success(f"Product created with ID: {created_id}")
        test_results["passed"] += 1
        
        # Verify created product fields
        assert_field(created, 'name', 'CREATE', str, "TestProduct")
        assert_field(created, 'pricingType', 'CREATE', str, "subscription")
        assert_field(created, 'price', 'CREATE', (int, float), 12)
        
        # READ - GET /api/products/:id
        log_info(f"Step 2: READ - GET /api/products/{created_id}")
        response = requests.get(f"{BASE_URL}/products/{created_id}", timeout=10)
        
        if not assert_status(response, 200, "READ product"):
            return
        
        fetched = response.json()
        
        if fetched.get('id') == created_id:
            log_success(f"Product fetched successfully: {fetched.get('name')}")
            test_results["passed"] += 1
        else:
            log_error(f"Fetched product ID mismatch: {fetched.get('id')} != {created_id}")
            test_results["failed"] += 1
            test_results["errors"].append("READ: ID mismatch")
        
        # UPDATE - PUT /api/products/:id
        log_info(f"Step 3: UPDATE - PUT /api/products/{created_id}")
        update_data = {
            "name": "TestProduct Updated",
            "price": 15
        }
        
        response = requests.put(
            f"{BASE_URL}/products/{created_id}",
            json=update_data,
            headers=headers,
            timeout=10
        )
        
        if not assert_status(response, 200, "UPDATE product"):
            return
        
        updated = response.json()
        
        if updated.get('name') == "TestProduct Updated" and updated.get('price') == 15:
            log_success(f"Product updated successfully: name={updated.get('name')}, price={updated.get('price')}")
            test_results["passed"] += 1
        else:
            log_error(f"Update failed: name={updated.get('name')}, price={updated.get('price')}")
            test_results["failed"] += 1
            test_results["errors"].append("UPDATE: Values not updated")
        
        # READ again to confirm persistence
        log_info(f"Step 4: READ again - GET /api/products/{created_id}")
        response = requests.get(f"{BASE_URL}/products/{created_id}", timeout=10)
        
        if not assert_status(response, 200, "READ after UPDATE"):
            return
        
        refetched = response.json()
        
        if refetched.get('name') == "TestProduct Updated" and refetched.get('price') == 15:
            log_success("Update persisted correctly")
            test_results["passed"] += 1
        else:
            log_error("Update not persisted")
            test_results["failed"] += 1
            test_results["errors"].append("UPDATE: Not persisted")
        
        # DELETE - DELETE /api/products/:id
        log_info(f"Step 5: DELETE - DELETE /api/products/{created_id}")
        response = requests.delete(
            f"{BASE_URL}/products/{created_id}",
            headers=headers,
            timeout=10
        )
        
        if not assert_status(response, 200, "DELETE product"):
            return
        
        delete_result = response.json()
        
        if delete_result.get('success') == True:
            log_success("Product deleted successfully")
            test_results["passed"] += 1
        else:
            log_error("Delete did not return success")
            test_results["failed"] += 1
            test_results["errors"].append("DELETE: No success flag")
        
        # Verify deletion - GET should return 404
        log_info(f"Step 6: Verify deletion - GET /api/products/{created_id}")
        response = requests.get(f"{BASE_URL}/products/{created_id}", timeout=10)
        
        if assert_status(response, 404, "GET deleted product"):
            log_success("Deleted product correctly returns 404")
        
    except Exception as e:
        log_error(f"Exception during test: {str(e)}")
        test_results["failed"] += 1
        test_results["errors"].append(f"CRUD lifecycle: Exception - {str(e)}")

def test_6_auth_enforcement_put_delete():
    """Test 6: PUT and DELETE without auth - Should return 401"""
    log_test("6. PUT and DELETE without auth - Should return 401")
    
    try:
        # Get a product ID first
        response = requests.get(f"{BASE_URL}/products", timeout=10)
        if response.status_code != 200:
            log_error("Cannot get products for auth test")
            test_results["failed"] += 1
            return
        
        products = response.json()
        if not products:
            log_error("No products available for auth test")
            test_results["failed"] += 1
            return
        
        test_id = products[0]['id']
        
        # Test PUT without auth
        response = requests.put(
            f"{BASE_URL}/products/{test_id}",
            json={"name": "Hacked"},
            timeout=10
        )
        
        if not assert_status(response, 401, "PUT without auth"):
            return
        
        log_success("PUT correctly rejected without auth")
        
        # Test PUT with wrong token
        response = requests.put(
            f"{BASE_URL}/products/{test_id}",
            json={"name": "Hacked"},
            headers={"x-admin-token": WRONG_PASSWORD},
            timeout=10
        )
        
        if not assert_status(response, 401, "PUT with wrong token"):
            return
        
        log_success("PUT correctly rejected with wrong token")
        
        # Test DELETE without auth
        response = requests.delete(
            f"{BASE_URL}/products/{test_id}",
            timeout=10
        )
        
        if not assert_status(response, 401, "DELETE without auth"):
            return
        
        log_success("DELETE correctly rejected without auth")
        
        # Test DELETE with wrong token
        response = requests.delete(
            f"{BASE_URL}/products/{test_id}",
            headers={"x-admin-token": WRONG_PASSWORD},
            timeout=10
        )
        
        if not assert_status(response, 401, "DELETE with wrong token"):
            return
        
        log_success("DELETE correctly rejected with wrong token")
        
    except Exception as e:
        log_error(f"Exception during test: {str(e)}")
        test_results["failed"] += 1
        test_results["errors"].append(f"Auth enforcement PUT/DELETE: Exception - {str(e)}")

def test_7_reorder():
    """Test 7: POST /api/products/reorder"""
    log_test("7. POST /api/products/reorder")
    
    headers = {"x-admin-token": ADMIN_PASSWORD}
    
    try:
        # Get current products
        response = requests.get(f"{BASE_URL}/products", timeout=10)
        if response.status_code != 200:
            log_error("Cannot get products for reorder test")
            test_results["failed"] += 1
            return
        
        products = response.json()
        if len(products) < 2:
            log_error("Not enough products for reorder test")
            test_results["failed"] += 1
            return
        
        original_ids = [p['id'] for p in products]
        original_order = [p['order'] for p in products]
        log_info(f"Original order: {original_order}")
        log_info(f"Original IDs: {[p['name'] for p in products]}")
        
        # Reverse the order
        reversed_ids = list(reversed(original_ids))
        
        # Test reorder without auth
        log_info("Testing reorder without auth (should fail)")
        response = requests.post(
            f"{BASE_URL}/products/reorder",
            json={"orderedIds": reversed_ids},
            timeout=10
        )
        
        if not assert_status(response, 401, "Reorder without auth"):
            return
        
        log_success("Reorder correctly rejected without auth")
        
        # Test reorder with auth
        log_info("Testing reorder with auth")
        response = requests.post(
            f"{BASE_URL}/products/reorder",
            json={"orderedIds": reversed_ids},
            headers=headers,
            timeout=10
        )
        
        if not assert_status(response, 200, "Reorder with auth"):
            return
        
        result = response.json()
        if result.get('success') == True:
            log_success("Reorder successful")
            test_results["passed"] += 1
        else:
            log_error("Reorder did not return success")
            test_results["failed"] += 1
            test_results["errors"].append("Reorder: No success flag")
        
        # Verify new order
        log_info("Verifying new order")
        response = requests.get(f"{BASE_URL}/products", timeout=10)
        if response.status_code != 200:
            log_error("Cannot verify reorder")
            test_results["failed"] += 1
            return
        
        reordered_products = response.json()
        new_ids = [p['id'] for p in reordered_products]
        new_order = [p['order'] for p in reordered_products]
        
        log_info(f"New order: {new_order}")
        log_info(f"New IDs: {[p['name'] for p in reordered_products]}")
        
        if new_ids == reversed_ids:
            log_success("Products reordered correctly")
            test_results["passed"] += 1
        else:
            log_error(f"Reorder failed. Expected {reversed_ids}, got {new_ids}")
            test_results["failed"] += 1
            test_results["errors"].append("Reorder: Order not changed")
        
        # Verify order field values are sequential
        if new_order == list(range(len(new_order))):
            log_success(f"Order field values are sequential: {new_order}")
            test_results["passed"] += 1
        else:
            log_error(f"Order field values not sequential: {new_order}")
            test_results["failed"] += 1
            test_results["errors"].append("Reorder: Order values not sequential")
        
    except Exception as e:
        log_error(f"Exception during test: {str(e)}")
        test_results["failed"] += 1
        test_results["errors"].append(f"Reorder: Exception - {str(e)}")

def test_8_edge_cases():
    """Test 8: Edge cases - Non-existent product"""
    log_test("8. Edge cases - Non-existent product")
    
    try:
        # GET non-existent product
        fake_id = "00000000-0000-0000-0000-000000000000"
        response = requests.get(f"{BASE_URL}/products/{fake_id}", timeout=10)
        
        if assert_status(response, 404, "GET non-existent product"):
            log_success("Non-existent product correctly returns 404")
        
    except Exception as e:
        log_error(f"Exception during test: {str(e)}")
        test_results["failed"] += 1
        test_results["errors"].append(f"Edge cases: Exception - {str(e)}")

def test_9_product_tags():
    """Test 9: Product tags field - create, update, and seed verification"""
    log_test("9. Product tags field - create, update, and seed verification")
    
    headers = {"x-admin-token": ADMIN_PASSWORD}
    created_id = None
    
    try:
        # Step 1: Verify seeded products include tags
        log_info("Step 1: Verify seeded products include tags array")
        response = requests.get(f"{BASE_URL}/products", timeout=10)
        
        if not assert_status(response, 200, "GET /products for tags"):
            return
        
        products = response.json()
        
        # Check expected tags for seeded products
        expected_tags = {
            'PixelForge': ['Images', 'Optimization'],
            'FormatFlux': ['Conversion', 'Files'],
            'VaultKey': ['Security', 'Privacy'],
            'MetaScrub': ['Privacy', 'Files']
        }
        
        all_tags_valid = True
        for product in products:
            name = product.get('name')
            if name in expected_tags:
                if 'tags' not in product:
                    log_error(f"Product {name} missing tags field")
                    test_results["failed"] += 1
                    test_results["errors"].append(f"Tags: {name} missing tags field")
                    all_tags_valid = False
                elif not isinstance(product['tags'], list):
                    log_error(f"Product {name} tags is not an array")
                    test_results["failed"] += 1
                    test_results["errors"].append(f"Tags: {name} tags not array")
                    all_tags_valid = False
                elif product['tags'] != expected_tags[name]:
                    log_error(f"Product {name} has wrong tags. Expected {expected_tags[name]}, got {product['tags']}")
                    test_results["failed"] += 1
                    test_results["errors"].append(f"Tags: {name} wrong tags")
                    all_tags_valid = False
                else:
                    log_success(f"Product {name} has correct tags: {product['tags']}")
                    test_results["passed"] += 1
        
        if all_tags_valid:
            log_success("All seeded products have correct tags arrays")
        
        # Step 2: Create product with tags
        log_info("Step 2: CREATE product with tags - POST /api/products")
        new_product = {
            "name": "TagTestProduct",
            "shortDescription": "Testing tags functionality",
            "longOverview": "This product tests the tags field",
            "pricingType": "one-time",
            "price": 10,
            "thumbnail": "https://example.com/thumb.jpg",
            "checkoutLink": "https://buy.stripe.com/test_tagtest",
            "features": ["Feature 1"],
            "specs": [{"label": "Test", "value": "Value"}],
            "screenshots": [],
            "tags": ["Alpha", "Beta"]
        }
        
        response = requests.post(
            f"{BASE_URL}/products",
            json=new_product,
            headers=headers,
            timeout=10
        )
        
        if not assert_status(response, 200, "CREATE product with tags"):
            return
        
        created = response.json()
        created_id = created.get('id')
        
        if not created_id:
            log_error("Created product has no ID")
            test_results["failed"] += 1
            test_results["errors"].append("Tags CREATE: No ID returned")
            return
        
        log_success(f"Product created with ID: {created_id}")
        test_results["passed"] += 1
        
        # Verify tags in response
        if 'tags' not in created:
            log_error("Created product response missing tags field")
            test_results["failed"] += 1
            test_results["errors"].append("Tags CREATE: Response missing tags")
        elif created['tags'] != ["Alpha", "Beta"]:
            log_error(f"Created product has wrong tags. Expected ['Alpha', 'Beta'], got {created['tags']}")
            test_results["failed"] += 1
            test_results["errors"].append("Tags CREATE: Wrong tags in response")
        else:
            log_success(f"Created product has correct tags: {created['tags']}")
            test_results["passed"] += 1
        
        # Step 3: Update tags - PUT /api/products/:id
        log_info(f"Step 3: UPDATE tags - PUT /api/products/{created_id}")
        update_data = {
            "tags": ["Gamma"]
        }
        
        response = requests.put(
            f"{BASE_URL}/products/{created_id}",
            json=update_data,
            headers=headers,
            timeout=10
        )
        
        if not assert_status(response, 200, "UPDATE product tags"):
            return
        
        updated = response.json()
        
        if 'tags' not in updated:
            log_error("Updated product response missing tags field")
            test_results["failed"] += 1
            test_results["errors"].append("Tags UPDATE: Response missing tags")
        elif updated['tags'] != ["Gamma"]:
            log_error(f"Updated product has wrong tags. Expected ['Gamma'], got {updated['tags']}")
            test_results["failed"] += 1
            test_results["errors"].append("Tags UPDATE: Wrong tags in response")
        else:
            log_success(f"Product tags updated successfully: {updated['tags']}")
            test_results["passed"] += 1
        
        # Step 4: Verify tags persist - GET /api/products/:id
        log_info(f"Step 4: Verify tags persist - GET /api/products/{created_id}")
        response = requests.get(f"{BASE_URL}/products/{created_id}", timeout=10)
        
        if not assert_status(response, 200, "GET product after tags update"):
            return
        
        fetched = response.json()
        
        if 'tags' not in fetched:
            log_error("Fetched product missing tags field")
            test_results["failed"] += 1
            test_results["errors"].append("Tags GET: Missing tags field")
        elif fetched['tags'] != ["Gamma"]:
            log_error(f"Tags not persisted. Expected ['Gamma'], got {fetched['tags']}")
            test_results["failed"] += 1
            test_results["errors"].append("Tags GET: Tags not persisted")
        else:
            log_success(f"Tags persisted correctly: {fetched['tags']}")
            test_results["passed"] += 1
        
        # Step 5: Clean up - DELETE test product
        log_info(f"Step 5: Clean up - DELETE /api/products/{created_id}")
        response = requests.delete(
            f"{BASE_URL}/products/{created_id}",
            headers=headers,
            timeout=10
        )
        
        if assert_status(response, 200, "DELETE test product"):
            log_success("Test product deleted successfully")
        
    except Exception as e:
        log_error(f"Exception during test: {str(e)}")
        test_results["failed"] += 1
        test_results["errors"].append(f"Product tags: Exception - {str(e)}")
        
        # Try to clean up if we created a product
        if created_id:
            try:
                requests.delete(f"{BASE_URL}/products/{created_id}", headers=headers, timeout=5)
            except:
                pass

def test_10_image_upload():
    """Test 10: Image upload and serve - POST /api/upload, GET /api/uploads/:id"""
    log_test("10. Image upload and serve - POST /api/upload, GET /api/uploads/:id")
    
    headers = {"x-admin-token": ADMIN_PASSWORD}
    
    # Valid 1x1 PNG base64 (tiny transparent PNG)
    valid_png_base64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
    
    try:
        # Step 1: POST /api/upload without auth - should return 401
        log_info("Step 1: POST /api/upload without auth - should return 401")
        response = requests.post(
            f"{BASE_URL}/upload",
            json={"data": valid_png_base64, "contentType": "image/png"},
            timeout=10
        )
        
        if assert_status(response, 401, "Upload without auth"):
            log_success("Upload correctly rejected without auth")
        
        # Step 2: POST /api/upload with missing data field - should return 400
        log_info("Step 2: POST /api/upload with missing data field - should return 400")
        response = requests.post(
            f"{BASE_URL}/upload",
            json={"contentType": "image/png"},
            headers=headers,
            timeout=10
        )
        
        if assert_status(response, 400, "Upload with missing data"):
            log_success("Upload correctly rejected with missing data field")
        
        # Step 3: POST /api/upload with valid auth and data - should return 200 with url
        log_info("Step 3: POST /api/upload with valid auth and data - should return 200")
        response = requests.post(
            f"{BASE_URL}/upload",
            json={"data": valid_png_base64, "contentType": "image/png"},
            headers=headers,
            timeout=10
        )
        
        if not assert_status(response, 200, "Upload with auth"):
            return
        
        upload_result = response.json()
        
        if 'url' not in upload_result:
            log_error("Upload response missing 'url' field")
            test_results["failed"] += 1
            test_results["errors"].append("Upload: Response missing url")
            return
        
        upload_url = upload_result['url']
        log_success(f"Upload successful, returned URL: {upload_url}")
        test_results["passed"] += 1
        
        # Verify URL format
        if not upload_url.startswith('/api/uploads/'):
            log_error(f"Upload URL has wrong format: {upload_url}")
            test_results["failed"] += 1
            test_results["errors"].append("Upload: Wrong URL format")
        else:
            log_success(f"Upload URL has correct format: {upload_url}")
            test_results["passed"] += 1
        
        # Extract UUID from URL
        upload_id = upload_url.split('/')[-1]
        if len(upload_id) == 36 and upload_id.count('-') == 4:
            log_success(f"Upload ID is UUID format: {upload_id}")
            test_results["passed"] += 1
        else:
            log_error(f"Upload ID is not UUID format: {upload_id}")
            test_results["failed"] += 1
            test_results["errors"].append("Upload: ID not UUID format")
        
        # Step 4: GET uploaded image - should return 200 with image bytes
        log_info(f"Step 4: GET {upload_url} - should return image with correct Content-Type")
        response = requests.get(f"{BASE_URL}{upload_url.replace('/api', '')}", timeout=10)
        
        if not assert_status(response, 200, "GET uploaded image"):
            return
        
        # Verify Content-Type header
        content_type = response.headers.get('Content-Type', '')
        if content_type == 'image/png':
            log_success(f"Content-Type header correct: {content_type}")
            test_results["passed"] += 1
        else:
            log_error(f"Content-Type header wrong. Expected 'image/png', got '{content_type}'")
            test_results["failed"] += 1
            test_results["errors"].append("Upload GET: Wrong Content-Type")
        
        # Verify response body is not empty
        if len(response.content) > 0:
            log_success(f"Image data returned (size: {len(response.content)} bytes)")
            test_results["passed"] += 1
        else:
            log_error("Image data is empty")
            test_results["failed"] += 1
            test_results["errors"].append("Upload GET: Empty response body")
        
        # Step 5: GET non-existent upload - should return 404
        log_info("Step 5: GET /api/uploads/nonexistent-id - should return 404")
        response = requests.get(f"{BASE_URL}/uploads/00000000-0000-0000-0000-000000000000", timeout=10)
        
        if assert_status(response, 404, "GET non-existent upload"):
            log_success("Non-existent upload correctly returns 404")
        
    except Exception as e:
        log_error(f"Exception during test: {str(e)}")
        test_results["failed"] += 1
        test_results["errors"].append(f"Image upload: Exception - {str(e)}")

def print_summary():
    """Print test summary"""
    print(f"\n{Colors.BLUE}{'='*80}{Colors.END}")
    print(f"{Colors.BLUE}TEST SUMMARY{Colors.END}")
    print(f"{Colors.BLUE}{'='*80}{Colors.END}")
    
    total = test_results["passed"] + test_results["failed"]
    pass_rate = (test_results["passed"] / total * 100) if total > 0 else 0
    
    print(f"\nTotal assertions: {total}")
    print(f"{Colors.GREEN}Passed: {test_results['passed']}{Colors.END}")
    print(f"{Colors.RED}Failed: {test_results['failed']}{Colors.END}")
    print(f"Pass rate: {pass_rate:.1f}%")
    
    if test_results["errors"]:
        print(f"\n{Colors.RED}ERRORS:{Colors.END}")
        for error in test_results["errors"]:
            print(f"  - {error}")
    
    print(f"\n{Colors.BLUE}{'='*80}{Colors.END}\n")
    
    return test_results["failed"] == 0

def main():
    """Run all tests"""
    print(f"\n{Colors.BLUE}{'='*80}{Colors.END}")
    print(f"{Colors.BLUE}VectorCraft Digital Backend API Test Suite{Colors.END}")
    print(f"{Colors.BLUE}Base URL: {BASE_URL}{Colors.END}")
    print(f"{Colors.BLUE}{'='*80}{Colors.END}\n")
    
    # Run all tests in sequence
    test_1_get_products_autoseed()
    test_2_admin_login_success()
    test_3_admin_login_failure()
    test_4_auth_enforcement_post()
    test_5_full_crud_lifecycle()
    test_6_auth_enforcement_put_delete()
    test_7_reorder()
    test_8_edge_cases()
    test_9_product_tags()
    test_10_image_upload()
    
    # Print summary
    success = print_summary()
    
    # Exit with appropriate code
    sys.exit(0 if success else 1)

if __name__ == "__main__":
    main()
