# E-Commerce Platform for Cyber Range Lab

This is an internal e-commerce platform built specifically for the Cyber Range lab. It features a React frontend and a Node.js/Express backend connected to a MariaDB database.

## Prerequisites
- Windows Server environment
- IIS (Internet Information Services) installed
- Node.js installed
- MariaDB Server accessible at `192.168.100.20:3306`

---

## 1. Database Setup
Execute the generated `database/schema.sql` file against your MariaDB server to initialize tables and dummy products.

## 2. Windows Node.js Setup
1. Download Node.js MSI installer from [nodejs.org](https://nodejs.org/).
2. Run the installer and ensure it's added to the System PATH.
3. Open PowerShell as Administrator and verify:
   ```ps
   node -v
   npm -v
   ```

## 3. Backend Setup (Persistent API via PM2/NSSM)
1. Navigate to the backend folder:
   ```ps
   cd backend
   npm install
   ```
2. For global persistent deployment, use **PM2**:
   ```ps
   npm install -g pm2
   pm2 start server.js --name "ECommerce-API"
   pm2 startup
   pm2 save
   ```
   *Alternatively*, if you strictly want to use NSSM, download NSSM, run `nssm install ECommerce-API`, and set the `Path` to the Node executable and `Arguments` to `server.js`.

## 4. Frontend Build
Navigate to the frontend folder and build the production React files:
```ps
cd ../frontend
npm install
npm run build
```
This generates a `dist` folder natively.

## 5. IIS Setup & Deployment (Reverse Proxy)

### Deploying the React App
Copy everything inside `frontend/dist` and paste it into `C:\inetpub\wwwroot` (ensure old default IIS files are cleared).

### Setting up the Reverse Proxy for `/api`
We need IIS to route API calls directly to Node.js.
1. Download and install **Application Request Routing (ARR)** and **URL Rewrite** modules for IIS via the Web Platform Installer or Microsoft site.
2. In IIS Manager, select your server node, open **Application Request Routing Cache**, and check "Enable proxy" under Server Proxy Settings.
3. In `C:\inetpub\wwwroot`, create or update a `web.config` file with the following:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<configuration>
    <system.webServer>
        <rewrite>
            <rules>
                <rule name="ReverseProxy_API" stopProcessing="true">
                    <match url="^api/(.*)" />
                    <action type="Rewrite" url="http://localhost:3000/api/{R:1}" />
                </rule>
                <rule name="React_Routing" stopProcessing="true">
                    <match url=".*" />
                    <conditions logicalGrouping="MatchAll">
                        <add input="{REQUEST_FILENAME}" matchType="IsFile" negate="true" />
                        <add input="{REQUEST_FILENAME}" matchType="IsDirectory" negate="true" />
                        <add input="{REQUEST_URI}" pattern="^/api/" negate="true" />
                    </conditions>
                    <action type="Rewrite" url="/" />
                </rule>
            </rules>
        </rewrite>
    </system.webServer>
</configuration>
```

## 6. Firewall Configuration
Ensure the WebServer can only communicate with the DB on port 3306.
Run the following in an Admin PowerShell on the WebServer:
```ps
New-NetFirewallRule -DisplayName "Allow Outbound to MariaDB" -Direction Outbound -Action Allow -Protocol TCP -RemotePort 3306 -RemoteAddress 192.168.100.20
# Optional depending on strictly isolated lab networks: Block everything else out
```

## 7. Minimal Test Plan Checklist
- [ ] User can Register successfully.
- [ ] User can Login.
- [ ] Products load on the dashboard.
- [ ] Cart increments properly when clicking "Add to Cart".
- [ ] Checkout completes without errors.
- [ ] Query MariaDB `orders` and `order_items` tables via HeidiSQL/CLI to verify the correct user checkout persistence.
