# Azure Deployment Guide
## Inventory Management System - Angular + .NET Web API + Azure Table Storage

This guide provides step-by-step instructions for deploying your Inventory Management System to Microsoft Azure using free-tier services and GitHub Actions for CI/CD.

---

## 📋 Table of Contents
1. [Architecture Overview](#architecture-overview)
2. [Prerequisites](#prerequisites)
3. [Local Testing](#local-testing)
4. [Azure Resources Setup](#azure-resources-setup)
5. [GitHub Repository Configuration](#github-repository-configuration)
6. [GitHub Actions Deployment](#github-actions-deployment)
7. [Post-Deployment Configuration](#post-deployment-configuration)
8. [Testing the Deployment](#testing-the-deployment)
9. [Troubleshooting](#troubleshooting)

---

## 🏗️ Architecture Overview

```
Browser
   ↓
Angular Frontend → Azure Static Web Apps (Free Tier)
   ↓
.NET Web API → Azure App Service (F1 - Free Tier)
   ↓
Azure Table Storage (Free Tier)
```

**Repository:** https://github.com/Sid770/inventory1

---

## ✅ Prerequisites

Before starting, ensure you have:

- [ ] **Azure Account** (Azure for Students preferred - provides $100 credit)
- [ ] **GitHub Account** with access to: https://github.com/Sid770/inventory1
- [ ] **Node.js** (v18 or later) installed
- [ ] **.NET SDK 8.0** installed
- [ ] **Azure CLI** installed ([Download here](https://docs.microsoft.com/en-us/cli/azure/install-azure-cli))
- [ ] **Git** installed

---

## 🧪 Local Testing

### Step 1: Test Frontend Locally

```powershell
# Navigate to the project directory
cd "b:\OneDrive - Amity University\Desktop\hcl hack\hcl"

# Install dependencies
npm install

# Start the Angular development server
npm start
```

✅ **Verify:** Open http://localhost:4200 in your browser. You should see the Inventory dashboard.

### Step 2: Test Backend Locally

For local development, the backend uses Azure Storage Emulator (Azurite).

**Install Azurite:**
```powershell
npm install -g azurite
```

**Start Azurite:**
```powershell
# In a new terminal
azurite --silent --location c:\azurite --debug c:\azurite\debug.log
```

**Run the API:**
```powershell
# Navigate to the API directory
cd "b:\OneDrive - Amity University\Desktop\hcl hack\hcl\InventoryAPI"

# Restore dependencies
dotnet restore

# Run the API
dotnet run
```

✅ **Verify:** 
- API Swagger UI: http://localhost:5000/swagger
- Test endpoint: http://localhost:5000/api/inventory

### Step 3: Test End-to-End Integration

1. Keep both frontend (port 4200) and backend (port 5000) running
2. Open http://localhost:4200
3. Try these operations:
   - ✅ View dashboard
   - ✅ Add a new inventory item
   - ✅ Perform stock in/out operations
   - ✅ View low stock alerts

---

## ☁️ Azure Resources Setup

### Step 1: Create Azure Storage Account

1. **Login to Azure Portal** ([portal.azure.com](https://portal.azure.com))

2. **Create Storage Account:**
   - Click **"Create a resource"** → Search for **"Storage account"**
   - Click **"Create"**
   
   **Configuration:**
   - **Subscription:** Your Azure subscription
   - **Resource Group:** Create new → `inventory-rg`
   - **Storage account name:** `inventorystoragesid` (must be globally unique)
   - **Region:** Choose closest region (e.g., `East US`)
   - **Performance:** **Standard**
   - **Redundancy:** **LRS (Locally-redundant storage)** - Free tier
   
   - Click **"Review + create"** → **"Create"**

3. **Create Tables:**
   
   Once deployment is complete:
   - Go to your storage account
   - Navigate to **"Tables"** under "Data storage"
   - Click **"+ Table"**
   - Create two tables:
     - `Inventory`
     - `Movements`

4. **Get Connection String:**
   
   - In your storage account, go to **"Access keys"**
   - Copy **"Connection string"** under key1
   - Save this - you'll need it later as: `YOUR_STORAGE_CONNECTION_STRING`

---

### Step 2: Create Azure App Service (Backend)

1. **Create App Service:**
   - Click **"Create a resource"** → **"Web App"**
   
   **Configuration:**
   - **Subscription:** Your Azure subscription
   - **Resource Group:** `inventory-rg` (use existing)
   - **Name:** `inventory-api-sid` (must be globally unique)
   - **Publish:** **Code**
   - **Runtime stack:** **.NET 8 (LTS)**
   - **Operating System:** **Windows**
   - **Region:** Same as storage account
   
   **App Service Plan:**
   - Click **"Create new"**
   - **Name:** `inventory-plan`
   - **Pricing plan:** **F1 (Free)** - Important!
   
   - Click **"Review + create"** → **"Create"**

2. **Configure App Settings:**
   
   Once deployment completes:
   - Go to your App Service: `inventory-api-sid`
   - Navigate to **"Configuration"** under Settings
   - Click **"+ New connection string"**
   
   **Add Connection String:**
   - **Name:** `AzureTableStorage`
   - **Value:** Paste your storage connection string from Step 1.4
   - **Type:** **Custom**
   - Click **"OK"**
   
   - Click **"Save"** at the top
   - Click **"Continue"** when prompted

3. **Enable CORS:**
   
   - In your App Service, navigate to **"CORS"** under API section
   - Add allowed origins (we'll update this after deploying frontend):
     - `http://localhost:4200` (for local testing)
     - `https://YOUR-STATIC-WEB-APP-URL.azurestaticapps.net` (add after Step 3)
   - Check **"Enable Access-Control-Allow-Credentials"**
   - Click **"Save"**

---

### Step 3: Create Azure Static Web App (Frontend)

1. **Create Static Web App:**
   - Click **"Create a resource"** → **"Static Web App"**
   
   **Basics:**
   - **Subscription:** Your Azure subscription
   - **Resource Group:** `inventory-rg` (use existing)
   - **Name:** `inventory-frontend-sid`
   - **Plan type:** **Free**
   - **Region:** Closest region
   
   **Deployment:**
   - **Source:** **GitHub**
   - Click **"Sign in with GitHub"** and authorize
   - **Organization:** `Sid770`
   - **Repository:** `inventory1`
   - **Branch:** `main` (or your default branch)
   
   **Build Details:**
   - **Build Presets:** **Angular**
   - **App location:** `/` (root)
   - **Api location:** (leave blank)
   - **Output location:** `dist/hcl/browser`
   
   - Click **"Review + create"** → **"Create"**

2. **Get Static Web App URL:**
   
   - After deployment, go to your Static Web App resource
   - Copy the **URL** (something like: `https://happy-flower-xxx.azurestaticapps.net`)
   - Save this as: `YOUR_FRONTEND_URL`

3. **Update Backend CORS:**
   
   - Go back to your App Service (backend)
   - Navigate to **"CORS"**
   - Add your Static Web App URL: `YOUR_FRONTEND_URL`
   - Click **"Save"**

---

## 🔧 GitHub Repository Configuration

### Step 1: Update API URL in Frontend

Before pushing to GitHub, update the API URL in your Angular service:

**File:** `src/app/services/inventory.service.ts`

```typescript
private apiUrl = 'https://inventory-api-sid.azurewebsites.net/api'; // Update with your API URL
```

### Step 2: Add GitHub Secrets

1. Go to your GitHub repository: https://github.com/Sid770/inventory1
2. Navigate to **"Settings"** → **"Secrets and variables"** → **"Actions"**
3. Click **"New repository secret"** and add the following:

**Secret 1: Azure Publish Profile (Backend)**
- **Name:** `AZURE_WEBAPP_PUBLISH_PROFILE`
- **Value:** 
  1. Go to your App Service in Azure Portal
  2. Click **"Get publish profile"** at the top
  3. Open the downloaded `.PublishSettings` file
  4. Copy the entire XML content
  5. Paste as secret value

**Secret 2: Azure Static Web Apps Token**
- **Name:** `AZURE_STATIC_WEB_APPS_API_TOKEN`
- **Value:**
  1. Go to your Static Web App in Azure Portal
  2. Navigate to **"Configuration"** → **"Overview"**
  3. Copy the **"Deployment token"**
  4. Paste as secret value

---

## 🚀 GitHub Actions Deployment

### Step 1: Create GitHub Actions Workflow

Create the workflow file in your repository:

**File:** `.github/workflows/azure-deploy.yml`

```yaml
name: Deploy to Azure

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]
  workflow_dispatch:

env:
  AZURE_WEBAPP_NAME: inventory-api-sid    # Your App Service name
  AZURE_WEBAPP_PACKAGE_PATH: './InventoryAPI'
  DOTNET_VERSION: '8.0.x'
  NODE_VERSION: '20.x'

jobs:
  build-and-deploy-backend:
    runs-on: windows-latest
    name: Build and Deploy Backend
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup .NET
        uses: actions/setup-dotnet@v3
        with:
          dotnet-version: ${{ env.DOTNET_VERSION }}

      - name: Restore dependencies
        run: dotnet restore ${{ env.AZURE_WEBAPP_PACKAGE_PATH }}

      - name: Build
        run: dotnet build ${{ env.AZURE_WEBAPP_PACKAGE_PATH }} --configuration Release --no-restore

      - name: Publish
        run: dotnet publish ${{ env.AZURE_WEBAPP_PACKAGE_PATH }} --configuration Release --no-build --output './api-publish'

      - name: Deploy to Azure Web App
        uses: azure/webapps-deploy@v2
        with:
          app-name: ${{ env.AZURE_WEBAPP_NAME }}
          publish-profile: ${{ secrets.AZURE_WEBAPP_PUBLISH_PROFILE }}
          package: './api-publish'

  build-and-deploy-frontend:
    runs-on: ubuntu-latest
    name: Build and Deploy Frontend
    steps:
      - name: Checkout code
        uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Build Angular app
        run: npm run build --

 prod

      - name: Deploy to Azure Static Web Apps
        uses: Azure/static-web-apps-deploy@v1
        with:
          azure_static_web_apps_api_token: ${{ secrets.AZURE_STATIC_WEB_APPS_API_TOKEN }}
          repo_token: ${{ secrets.GITHUB_TOKEN }}
          action: 'upload'
          app_location: '/'
          api_location: ''
          output_location: 'dist/hcl/browser'
```

### Step 2: Commit and Push

```powershell
# Add all files
git add .

# Commit changes
git commit -m "Add Azure deployment configuration"

# Push to GitHub
git push origin main
```

### Step 3: Monitor Deployment

1. Go to your GitHub repository
2. Click on **"Actions"** tab
3. Watch the deployment workflow run
4. Both backend and frontend should deploy successfully

---

## ⚙️ Post-Deployment Configuration

### Update Environment Variables

If your API URL changed, update it in the Angular service and redeploy:

**File:** `src/app/services/inventory.service.ts`
```typescript
private apiUrl = 'https://inventory-api-sid.azurewebsites.net/api';
```

Then commit and push:
```powershell
git add src/app/services/inventory.service.ts
git commit -m "Update API URL for production"
git push origin main
```

---

## 🧪 Testing the Deployment

### Step 1: Test Backend API

Visit your API URL in a browser:
- **Swagger UI:** `https://inventory-api-sid.azurewebsites.net/swagger`
- **Test endpoint:** `https://inventory-api-sid.azurewebsites.net/api/inventory`

✅ Should return `[]` (empty array) initially

### Step 2: Test Frontend

Visit your Static Web App URL:
- **URL:** `https://happy-flower-xxx.azurestaticapps.net`

Test full application flow:
1. ✅ Dashboard loads without errors
2. ✅ Add a new inventory item
3. ✅ View the item in the list
4. ✅ Perform stock in operation
5. ✅ Perform stock out operation
6. ✅ Check low stock alerts

### Step 3: Verify Data in Azure Storage

1. Go to Azure Portal → Your Storage Account
2. Navigate to **"Storage browser"** → **"Tables"**
3. Click on **"Inventory"** table
4. You should see your test items

---

## 🐛 Troubleshooting

### Issue: App Service URL not responding (404 or timeout)

**Symptoms:**
- URL like `https://your-app.azurewebsites.net/swagger` shows "This site can't be reached" or 404
- App deployed successfully but not accessible

**Solution:**

**Step 1: Check if App is Running**
1. Go to Azure Portal → Your App Service
2. Check **Overview** page:
   - Status should be **"Running"** (green light)
   - If **"Stopped"**, click **"Start"**

**Step 2: Check Deployment Status**
1. Go to **"Deployment Center"** in your App Service
2. Check if deployment completed successfully
3. Look for any error messages in deployment logs

**Step 3: Check Application Logs**
1. Go to **"Log stream"** under Monitoring
2. Wait for logs to appear (may take 30-60 seconds)
3. Look for errors like:
   ```
   Failed to load configuration
   Connection string not found
   Application startup exception
   ```

**Step 4: Verify Configuration**
1. Go to **"Configuration"** → **"Connection strings"**
2. Ensure `AzureTableStorage` exists with correct value
3. Go to **"Configuration"** → **"General settings"**
4. Check:
   - **Stack:** .NET 8 (or .NET 10 if using that)
   - **Platform:** 64 Bit
   - **Always On:** Off (not available in F1 tier)

**Step 5: Check Swagger Configuration**
1. For production, ensure Program.cs has:
```csharp
if (app.Environment.IsDevelopment() || app.Environment.IsProduction())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}
```

**Step 6: Restart the App Service**
1. Go to **Overview**
2. Click **"Restart"** at the top
3. Wait 2-3 minutes
4. Try accessing the URL again

**Step 7: Check for Build Errors**
1. Go to **"Console"** under Development Tools
2. Navigate to site folder: `cd site/wwwroot`
3. Check if `InventoryAPI.dll` exists: `dir`
4. If files are missing, redeploy

**Step 8: Test Basic Endpoint**
- Try the root URL first: `https://your-app.azurewebsites.net`
- Then try: `https://your-app.azurewebsites.net/api/inventory`
- Finally try: `https://your-app.azurewebsites.net/swagger`

**Step 9: Check KUDU Console**
1. Go to: `https://your-app.scm.azurewebsites.net`
2. Navigate to **Debug Console** → **CMD**
3. Go to `site/wwwroot`
4. Verify all application files are present

**Common Fixes:**
- **If 404 on all endpoints:** Application didn't deploy correctly. Redeploy.
- **If Swagger works but API doesn't:** CORS or routing issue.
- **If nothing works:** Check if using correct .NET version in App Service settings.

### Issue: Frontend shows CORS error

**Solution:**
1. Go to your App Service → **CORS**
2. Add your Static Web App URL
3. Click **Save** and wait 2-3 minutes

### Issue: Backend returns 500 error

**Solution:**
1. Check App Service logs:
   - Go to App Service → **"Log stream"**
2. Verify connection string:
   - Go to **"Configuration"** → **Connection strings**
   - Ensure `AzureTableStorage` is set correctly

### Issue: Tables not found

**Solution:**
1. Verify tables exist in Storage Account
2. Table names are case-sensitive: `Inventory` and `Movements`
3. Check connection string points to correct storage account

### Issue: GitHub Actions deployment fails

**Solution:**
1. Verify secrets are set correctly
2. Check workflow file syntax
3. Review Actions logs for specific errors
4. Ensure resource names match in workflow file

### Issue: API not responding

**Solution:**
1. Check App Service is running:
   - Go to App Service → **"Overview"**
   - Status should be **"Running"**
2. Restart the App Service if needed
3. Check **"Diagnose and solve problems"**

---

## 📊 Cost Management

All services used are **FREE TIER**:

| Service | Free Tier Limits |
|---------|-----------------|
| Azure Static Web Apps | 100 GB bandwidth/month |
| Azure App Service (F1) | 60 CPU minutes/day, 1 GB RAM |
| Azure Table Storage | First 12 months free, then pay-as-you-go (very cheap) |

**💡 Tip:** Set up Azure Cost Alerts to monitor spending.

---

## 🔄 Continuous Deployment

Whenever you push to the `main` branch, GitHub Actions will:
1. ✅ Automatically build the backend
2. ✅ Deploy to Azure App Service
3. ✅ Build the frontend
4. ✅ Deploy to Azure Static Web Apps

---

## 📚 Additional Resources

- [Azure Static Web Apps Documentation](https://docs.microsoft.com/en-us/azure/static-web-apps/)
- [Azure App Service Documentation](https://docs.microsoft.com/en-us/azure/app-service/)
- [Azure Table Storage Documentation](https://docs.microsoft.com/en-us/azure/storage/tables/)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)

---

## 🎉 Congratulations!

Your Inventory Management System is now deployed to Azure with full CI/CD pipeline!

**🌐 Live URLs:**
- Frontend: `https://happy-flower-xxx.azurestaticapps.net`
- Backend API: `https://inventory-api-sid.azurewebsites.net`
- Swagger: `https://inventory-api-sid.azurewebsites.net/swagger`

---

## 📝 Quick Reference Commands

```powershell
# Local Development
npm start                          # Start frontend (port 4200)
azurite                           # Start storage emulator
dotnet run --project InventoryAPI  # Start backend (port 5000)

# Azure CLI
az login                          # Login to Azure
az account show                   # Show current subscription
az webapp list                    # List all web apps
az staticwebapp list              # List static web apps

# Git Commands
git status                        # Check status
git add .                         # Stage all changes
git commit -m "message"           # Commit changes
git push origin main              # Deploy to Azure (triggers CI/CD)
```

---

**Created:** February 2026  
**Repository:** https://github.com/Sid770/inventory1  
**Support:** Check Issues tab in GitHub repository
