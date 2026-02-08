# Local Testing Guide

## Quick Start for Local Development

This guide helps you test the Inventory Management System on your local machine before deploying to Azure.

---

## 🎯 Prerequisites Check

Before starting, verify you have:

```powershell
# Check Node.js (should be 18+)
node --version

# Check NPM
npm --version

# Check .NET SDK (should be 8.0)
dotnet --version

# Check if Azurite is installed
azurite --version
```

If any are missing, install them from the prerequisites section in README.md.

---

## 🔧 Step-by-Step Local Setup

### Step 1: Install Azurite (Azure Storage Emulator)

```powershell
npm install -g azurite
```

### Step 2: Start Azurite in a Terminal

```powershell
# Create azurite directory if it doesn't exist
New-Item -ItemType Directory -Force -Path c:\azurite

# Start Azurite
azurite --silent --location c:\azurite
```

✅ Keep this terminal running. You should see:
```
Azurite Blob service is starting at http://127.0.0.1:10000
Azurite Queue service is starting at http://127.0.0.1:10001
Azurite Table service is starting at http://127.0.0.1:10002
```

### Step 3: Start the Backend API

**Open a NEW terminal and run:**

```powershell
# Navigate to API directory
cd "b:\OneDrive - Amity University\Desktop\hcl hack\hcl\InventoryAPI"

# Restore NuGet packages (first time only)
dotnet restore

# Run the API
dotnet run
```

✅ You should see:
```
Now listening on: http://localhost:5000
Application started. Press Ctrl+C to shut down.
```

**Test the API:**
- Open browser: http://localhost:5000/swagger
- You should see the Swagger UI with API endpoints

### Step 4: Start the Frontend

**Open a NEW terminal and run:**

```powershell
# Navigate to project root
cd "b:\OneDrive - Amity University\Desktop\hcl hack\hcl"

# Install dependencies (first time only)
npm install

# Start Angular development server
npm start
```

✅ You should see:
```
** Angular Live Development Server is listening on localhost:4200 **
```

**Access the application:**
- Open browser: http://localhost:4200
- You should see the Inventory Management dashboard

---

## 🧪 Testing the Application

### Test 1: View Dashboard
1. Navigate to http://localhost:4200
2. ✅ You should see the dashboard with stats (all zeros initially)
3. ✅ No errors in browser console (F12)

### Test 2: Add Inventory Item
1. Click **"Add New Item"** button
2. Fill in the form:
   - **Name:** "Dell Laptop"
   - **Description:** "Dell XPS 15, 16GB RAM, 512GB SSD"
   - **Category:** "Electronics"
   - **Quantity:** 10
   - **Minimum Stock:** 3
   - **Unit Price:** 1200
   - **Supplier:** "Dell Inc."
   - **Location:** "Warehouse A, Shelf 5"

3. Click **"Add Item"**
4. ✅ You should be redirected to the inventory list
5. ✅ The new item should appear in the list

### Test 3: View Item in List
1. Navigate to **"Inventory"** from the menu
2. ✅ You should see your Dell Laptop item
3. ✅ Item shows "In Stock" badge (green)
4. ✅ All details are displayed correctly

### Test 4: Stock In Operation
1. Click **"↑ Stock In"** button on the Dell Laptop card
2. Fill in the form:
   - **Quantity:** 5
   - **Reason:** "New purchase from supplier"
   - **Performed By:** "Your Name"

3. ✅ Preview should show: 10 + 5 = 15 units
4. Click **"Record Stock In"**
5. ✅ Return to inventory list
6. ✅ Quantity should now be 15

### Test 5: Stock Out Operation
1. Click **"↓ Stock Out"** button on the Dell Laptop card
2. Fill in the form:
   - **Quantity:** 7
   - **Reason:** "Sale to customer #123"
   - **Performed By:** "Your Name"

3. ✅ Preview should show: 15 - 7 = 8 units
4. Click **"Record Stock Out"**
5. ✅ Return to inventory list
6. ✅ Quantity should now be 8

### Test 6: Low Stock Alert
1. Perform stock out to bring quantity below minimum (3)
2. **Stock Out:** Quantity = 6, bringing total to 2
3. Navigate to **Dashboard**
4. ✅ **Low Stock Items** counter should show 1
5. ✅ Dell Laptop should appear in **Low Stock Alerts** section with warning badge

### Test 7: View Dashboard Stats
1. Navigate to **Dashboard**
2. ✅ **Total Items:** Should show 1
3. ✅ **Total Value:** Should show correct calculation (2 × $1200 = $2400)
4. ✅ **Low Stock Items:** Should show 1
5. ✅ **Recent Movements:** Should show your stock in/out operations

### Test 8: Update Item
1. Go to **Inventory** list
2. Click **"✏️ Edit"** on Dell Laptop
3. Update **Unit Price** to 1500
4. Click **"Update Item"**
5. ✅ Changes should be saved
6. ✅ Dashboard total value should update

### Test 9: Delete Item
1. Go to **Inventory** list
2. Click **"🗑️ Delete"** on Dell Laptop
3. Confirm deletion
4. ✅ Item should be removed from list
5. ✅ Dashboard stats should update to zeros

### Test 10: Search and Filter
1. Add multiple items with different categories
2. Use the search box to search by name
3. Use category filter dropdown
4. ✅ List should filter correctly

---

## 🔍 Verify Backend Data

### Check Azurite Tables

**Option 1: Use Azure Storage Explorer**
1. Download and install [Azure Storage Explorer](https://azure.microsoft.com/features/storage-explorer/)
2. Connect to local emulator
3. Browse **Tables** → **Inventory** and **Movements**
4. ✅ You should see your data

**Option 2: Use API Directly**
```powershell
# Get all inventory items
curl http://localhost:5000/api/inventory

# Get all movements
curl http://localhost:5000/api/movements

# Get dashboard stats
curl http://localhost:5000/api/inventory/dashboard
```

---

## 🐛 Common Issues & Solutions

### Issue: Azurite connection error

**Error:** `No such host is known`

**Solution:**
```powershell
# Stop Azurite (Ctrl+C)
# Restart with explicit host
azurite --location c:\azurite --silent --blobHost 127.0.0.1 --queueHost 127.0.0.1 --tableHost 127.0.0.1
```

### Issue: Port Already in Use

**Error:** `Address already in use`

**Solution:**
```powershell
# For port 5000 (Backend)
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# For port 4200 (Frontend)
netstat -ano | findstr :4200
taskkill /PID <PID> /F
```

### Issue: CORS Error in Browser

**Error:** `CORS policy: No 'Access-Control-Allow-Origin' header`

**Solution:**
1. Check `InventoryAPI/Program.cs`
2. Ensure CORS policy includes `http://localhost:4200`
3. Restart the API

### Issue: API Returns 404

**Error:** `Failed to load resource: net::ERR_CONNECTION_REFUSED`

**Solution:**
1. Verify API is running on port 5000
2. Check `src/app/services/inventory.service.ts`
3. Ensure `apiUrl = 'http://localhost:5000/api'`

### Issue: Angular Build Fails

**Error:** `Module not found` or `Cannot find module`

**Solution:**
```powershell
# Delete node_modules and package-lock.json
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json

# Reinstall
npm install
```

### Issue: .NET Restore Fails

**Error:** `Unable to resolve package`

**Solution:**
```powershell
# Clear NuGet cache
dotnet nuget locals all --clear

# Restore packages
dotnet restore InventoryAPI/InventoryAPI.csproj
```

---

## 📝 Pre-Deployment Checklist

Before deploying to Azure, verify all tests pass:

- [ ] ✅ Azurite is running without errors
- [ ] ✅ Backend API runs on http://localhost:5000
- [ ] ✅ Swagger UI loads at http://localhost:5000/swagger
- [ ] ✅ Frontend runs on http://localhost:4200
- [ ] ✅ Dashboard loads without errors
- [ ] ✅ Can add new inventory items
- [ ] ✅ Can perform stock in operations
- [ ] ✅ Can perform stock out operations
- [ ] ✅ Dashboard stats update correctly
- [ ] ✅ Low stock alerts work
- [ ] ✅ Can edit and delete items
- [ ] ✅ Search and filter work
- [ ] ✅ No console errors in browser (F12)
- [ ] ✅ No errors in API logs

---

## 🚀 Next Steps

Once all local tests pass:

1. **Update API URL** in `src/app/services/inventory.service.ts` for production
2. **Follow deployment guide** in `AZURE_DEPLOYMENT.md`
3. **Push to GitHub** to trigger CI/CD pipeline
4. **Test production deployment**

---

## 📊 Expected Test Results Summary

| Test | Component | Expected Result |
|------|-----------|-----------------|
| Dashboard Load | Frontend | Stats display, no errors |
| Add Item | Frontend + API | Item saved to table |
| View List | Frontend + API | Items retrieved and displayed |
| Stock In | Frontend + API | Quantity increases |
| Stock Out | Frontend + API | Quantity decreases |
| Low Stock Alert | Frontend + API | Alert shows when qty ≤ min |
| Update Item | Frontend + API | Changes saved |
| Delete Item | Frontend + API | Item removed |
| Search | Frontend | List filters correctly |
| API Endpoints | Swagger | All endpoints respond |

---

## 🎓 Testing APIs with Swagger

1. Open http://localhost:5000/swagger
2. Try these operations:

**GET /api/inventory**
- Click **"Try it out"** → **"Execute"**
- ✅ Should return array of items

**POST /api/inventory**
- Click **"Try it out"**
- Paste this JSON:
```json
{
  "name": "Test Item",
  "description": "Test Description",
  "category": "Electronics",
  "quantity": 10,
  "minimumStock": 5,
  "unitPrice": 100,
  "supplier": "Test Supplier",
  "location": "Test Location"
}
```
- Click **"Execute"**
- ✅ Should return 201 Created with item data

---

## 💡 Tips

- Keep Azurite running in a separate terminal
- Use browser developer tools (F12) to check for errors
- Monitor API logs in the terminal for debugging
- Test incrementally - don't skip tests
- Take screenshots of successful tests

---

**🎉 Happy Testing!**

If all tests pass, you're ready to deploy to Azure! See `AZURE_DEPLOYMENT.md`.
