#!/usr/bin/env python3
"""
Quick sanity check for VectorCraft Digital after git tracking changes.
Verifies env variables are still being read correctly.
"""

import requests
import json

BASE_URL = "https://craft-toolkit-1.preview.emergentagent.com/api"

def test_products_endpoint():
    """Test GET /api/products - should return 200 with 2 seeded products"""
    print("\n" + "="*80)
    print("TEST 1: GET /api/products")
    print("="*80)
    
    try:
        response = requests.get(f"{BASE_URL}/products", timeout=10)
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ PASS - Status 200 received")
            print(f"Number of products: {len(data)}")
            
            # Check for the 2 expected products
            product_names = [p.get('name') for p in data]
            print(f"Product names: {product_names}")
            
            expected_products = ["Wisdom and Word", "Print Fade Studio"]
            for expected in expected_products:
                if expected in product_names:
                    print(f"✅ PASS - Found expected product: {expected}")
                else:
                    print(f"❌ FAIL - Missing expected product: {expected}")
            
            # Verify MongoDB connection is working (data is being returned)
            if len(data) > 0:
                print(f"✅ PASS - MongoDB connection via MONGO_URL working (data returned)")
                print(f"✅ PASS - DB_NAME env variable working (database accessible)")
            else:
                print(f"❌ FAIL - No products returned, possible DB connection issue")
                
            return response.status_code == 200 and len(data) == 2
        else:
            print(f"❌ FAIL - Expected 200, got {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ FAIL - Exception occurred: {str(e)}")
        return False

def test_admin_login():
    """Test POST /api/admin/login - correct password should return 200, wrong should return 401"""
    print("\n" + "="*80)
    print("TEST 2: POST /api/admin/login")
    print("="*80)
    
    # Test with correct password
    print("\n--- Test 2a: Correct password ---")
    try:
        response = requests.post(
            f"{BASE_URL}/admin/login",
            json={"password": "vectorcraft2825"},
            timeout=10
        )
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"Response: {json.dumps(data, indent=2)}")
            if data.get('success') == True:
                print(f"✅ PASS - Correct password returns 200 with success:true")
                print(f"✅ PASS - ADMIN_PASSWORD env variable is being read correctly")
            else:
                print(f"❌ FAIL - Expected success:true in response")
                return False
        else:
            print(f"❌ FAIL - Expected 200, got {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ FAIL - Exception occurred: {str(e)}")
        return False
    
    # Test with wrong password
    print("\n--- Test 2b: Wrong password ---")
    try:
        response = requests.post(
            f"{BASE_URL}/admin/login",
            json={"password": "wrongpassword123"},
            timeout=10
        )
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 401:
            print(f"✅ PASS - Wrong password correctly returns 401")
            return True
        else:
            print(f"❌ FAIL - Expected 401, got {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ FAIL - Exception occurred: {str(e)}")
        return False

def main():
    print("\n" + "="*80)
    print("VECTORCRAFT DIGITAL - POST-GIT-CHANGE SANITY CHECK")
    print("Verifying environment variables are still being read correctly")
    print("="*80)
    
    results = []
    
    # Test 1: Products endpoint
    results.append(("GET /api/products", test_products_endpoint()))
    
    # Test 2: Admin login
    results.append(("POST /api/admin/login", test_admin_login()))
    
    # Summary
    print("\n" + "="*80)
    print("SUMMARY")
    print("="*80)
    
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    for test_name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status} - {test_name}")
    
    print(f"\nTotal: {passed}/{total} tests passed")
    
    if passed == total:
        print("\n✅ ALL TESTS PASSED - App is healthy, env variables working correctly")
        return 0
    else:
        print(f"\n❌ {total - passed} TEST(S) FAILED - Issues detected")
        return 1

if __name__ == "__main__":
    exit(main())
