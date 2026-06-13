#!/usr/bin/env python3
"""
Timer Run Backend API Testing Script
Tests the deployment readiness of the Timer Run backend API
"""

import requests
import json
import sys
from datetime import datetime
import time

# Get backend URL from environment
BACKEND_URL = "https://timer-racer.preview.emergentagent.com"
API_BASE = f"{BACKEND_URL}/api"

def print_test_header(test_name):
    print(f"\n{'='*60}")
    print(f"Testing: {test_name}")
    print(f"{'='*60}")

def print_result(endpoint, status_code, response_data, expected_status=200):
    success = status_code == expected_status
    status_icon = "✅" if success else "❌"
    print(f"{status_icon} {endpoint}")
    print(f"   Status: {status_code} (expected: {expected_status})")
    if isinstance(response_data, dict):
        print(f"   Response: {json.dumps(response_data, indent=2)}")
    else:
        print(f"   Response: {response_data}")
    return success

def test_health_check():
    """Test GET /api/health endpoint"""
    print_test_header("Health Check")
    
    try:
        response = requests.get(f"{API_BASE}/health", timeout=10)
        data = response.json()
        
        success = print_result("/api/health", response.status_code, data)
        
        # Check expected fields
        if success:
            required_fields = ["status", "services"]
            missing_fields = [field for field in required_fields if field not in data]
            if missing_fields:
                print(f"❌ Missing required fields: {missing_fields}")
                return False
            
            # Check MongoDB status
            mongodb_status = data.get("services", {}).get("mongodb", "")
            if mongodb_status != "connected":
                print(f"❌ MongoDB not connected: {mongodb_status}")
                return False
                
            print("✅ Health check passed - all services healthy")
            return True
        
        return False
        
    except requests.exceptions.RequestException as e:
        print(f"❌ Request failed: {str(e)}")
        return False
    except json.JSONDecodeError as e:
        print(f"❌ Invalid JSON response: {str(e)}")
        return False

def test_stripe_subscription_status():
    """Test GET /api/stripe/subscription-status/{device_id}"""
    print_test_header("Stripe Subscription Status")
    
    device_id = "test-device-123"
    
    try:
        response = requests.get(f"{API_BASE}/stripe/subscription-status/{device_id}", timeout=10)
        data = response.json()
        
        success = print_result(f"/api/stripe/subscription-status/{device_id}", response.status_code, data)
        
        if success:
            # Check expected fields
            required_fields = ["is_pro"]
            missing_fields = [field for field in required_fields if field not in data]
            if missing_fields:
                print(f"❌ Missing required fields: {missing_fields}")
                return False
            
            # Check field types
            if not isinstance(data.get("is_pro"), bool):
                print(f"❌ is_pro should be boolean, got: {type(data.get('is_pro'))}")
                return False
                
            print("✅ Stripe subscription status check passed")
            return True
        
        return False
        
    except requests.exceptions.RequestException as e:
        print(f"❌ Request failed: {str(e)}")
        return False
    except json.JSONDecodeError as e:
        print(f"❌ Invalid JSON response: {str(e)}")
        return False

def test_sync_data_post():
    """Test POST /api/sync/data/{device_id} - Note: actual endpoint is /api/sync"""
    print_test_header("Sync Data POST")
    
    device_id = "test-device-123"
    
    # Test data payload
    test_payload = {
        "device_id": device_id,
        "data": {
            "savedTimes": [],
            "workoutSets": [],
            "settings": {}
        },
        "timestamp": int(time.time())
    }
    
    try:
        # Test the actual endpoint /api/sync
        response = requests.post(f"{API_BASE}/sync", json=test_payload, timeout=10)
        data = response.json()
        
        success = print_result("/api/sync", response.status_code, data)
        
        if success:
            # Check expected fields
            required_fields = ["success", "last_sync"]
            missing_fields = [field for field in required_fields if field not in data]
            if missing_fields:
                print(f"❌ Missing required fields: {missing_fields}")
                return False
            
            if not data.get("success"):
                print(f"❌ Sync failed: {data.get('message', 'Unknown error')}")
                return False
                
            print("✅ Sync data POST passed")
            return True
        
        return False
        
    except requests.exceptions.RequestException as e:
        print(f"❌ Request failed: {str(e)}")
        return False
    except json.JSONDecodeError as e:
        print(f"❌ Invalid JSON response: {str(e)}")
        return False

def test_sync_data_get():
    """Test GET /api/sync/data/{device_id} - Note: actual endpoint is /api/sync/{device_id}"""
    print_test_header("Sync Data GET")
    
    device_id = "test-device-123"
    
    try:
        # Test the actual endpoint /api/sync/{device_id}
        response = requests.get(f"{API_BASE}/sync/{device_id}", timeout=10)
        data = response.json()
        
        success = print_result(f"/api/sync/{device_id}", response.status_code, data)
        
        if success:
            # Check expected fields
            required_fields = ["success", "data", "last_sync"]
            missing_fields = [field for field in required_fields if field not in data]
            if missing_fields:
                print(f"❌ Missing required fields: {missing_fields}")
                return False
            
            # Check data structure
            sync_data = data.get("data", {})
            if not isinstance(sync_data, dict):
                print(f"❌ data should be object, got: {type(sync_data)}")
                return False
                
            print("✅ Sync data GET passed")
            return True
        
        return False
        
    except requests.exceptions.RequestException as e:
        print(f"❌ Request failed: {str(e)}")
        return False
    except json.JSONDecodeError as e:
        print(f"❌ Invalid JSON response: {str(e)}")
        return False

def test_delete_account():
    """Test DELETE /api/user/{device_id} - This endpoint doesn't exist in implementation"""
    print_test_header("Delete Account")
    
    device_id = "delete-test-device"
    
    try:
        response = requests.delete(f"{API_BASE}/user/{device_id}", timeout=10)
        
        if response.status_code == 404:
            print(f"❌ DELETE /api/user/{device_id}")
            print(f"   Status: 404 - Endpoint not implemented")
            print(f"   This endpoint is missing from the backend implementation")
            return False
        
        data = response.json() if response.headers.get('content-type', '').startswith('application/json') else response.text
        success = print_result(f"DELETE /api/user/{device_id}", response.status_code, data)
        
        return success
        
    except requests.exceptions.RequestException as e:
        print(f"❌ Request failed: {str(e)}")
        return False
    except json.JSONDecodeError as e:
        print(f"❌ Invalid JSON response: {str(e)}")
        return False

def test_additional_endpoints():
    """Test additional endpoints found in the implementation"""
    print_test_header("Additional Endpoints")
    
    results = []
    
    # Test root endpoint
    try:
        response = requests.get(f"{API_BASE}/", timeout=10)
        data = response.json()
        success = print_result("/api/", response.status_code, data)
        results.append(("Root endpoint", success))
    except Exception as e:
        print(f"❌ /api/ failed: {str(e)}")
        results.append(("Root endpoint", False))
    
    # Test user registration
    try:
        test_user = {"device_id": "test-registration-device", "email": "test@example.com"}
        response = requests.post(f"{API_BASE}/users/register", json=test_user, timeout=10)
        data = response.json()
        success = print_result("/api/users/register", response.status_code, data, 200)
        results.append(("User registration", success))
    except Exception as e:
        print(f"❌ /api/users/register failed: {str(e)}")
        results.append(("User registration", False))
    
    return results

def main():
    """Run all tests and provide summary"""
    print("Timer Run Backend API Test Suite")
    print(f"Testing backend at: {BACKEND_URL}")
    print(f"API base URL: {API_BASE}")
    
    # Track test results
    test_results = []
    
    # Run core tests as requested
    test_results.append(("Health Check", test_health_check()))
    test_results.append(("Stripe Subscription Status", test_stripe_subscription_status()))
    test_results.append(("Sync Data POST", test_sync_data_post()))
    test_results.append(("Sync Data GET", test_sync_data_get()))
    test_results.append(("Delete Account", test_delete_account()))
    
    # Run additional tests
    additional_results = test_additional_endpoints()
    test_results.extend(additional_results)
    
    # Print summary
    print(f"\n{'='*60}")
    print("TEST SUMMARY")
    print(f"{'='*60}")
    
    passed = 0
    failed = 0
    
    for test_name, success in test_results:
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}")
        if success:
            passed += 1
        else:
            failed += 1
    
    print(f"\nResults: {passed} passed, {failed} failed")
    
    # Critical issues found
    print(f"\n{'='*60}")
    print("CRITICAL ISSUES FOUND")
    print(f"{'='*60}")
    
    issues = []
    
    # Check for missing DELETE endpoint
    if not any(result[1] for result in test_results if result[0] == "Delete Account"):
        issues.append("❌ DELETE /api/user/{device_id} endpoint is missing from implementation")
    
    # Check for endpoint path mismatches
    issues.append("⚠️  Endpoint path mismatches:")
    issues.append("   - Review requests /api/sync/data/{device_id} but implementation has /api/sync/{device_id}")
    issues.append("   - Review requests POST /api/sync/data/{device_id} but implementation has POST /api/sync")
    
    # Check for duplicate health endpoints
    issues.append("⚠️  Duplicate health endpoints found in server.py (lines 35 and 145)")
    
    if issues:
        for issue in issues:
            print(issue)
    else:
        print("✅ No critical issues found")
    
    # Return exit code
    return 0 if failed == 0 else 1

if __name__ == "__main__":
    exit_code = main()
    sys.exit(exit_code)