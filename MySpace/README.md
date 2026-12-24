# MySpace on ASP.NET Core MVC

Open **MySpace.sln** in Visual Studio with the **ASP.NET and web development** workload and .NET 10 SDK. Set **MySpace.Web** as the startup project, select the **MySpace** launch profile, and press F5 or Ctrl+F5. The profile opens `http://127.0.0.1:8875/demo.html`. The public homepage is at `/` and `/index.html`.

From this folder, the equivalent commands are:

```powershell
dotnet build MySpace.sln
dotnet run --project MySpace.Web --launch-profile MySpace
```

The original application is in `../outputs/MySpace-Integrated`. The 46 existing page routes are served by MVC and Razor. The site assets remain in their original URL locations under `MySpace.Web/wwwroot`. The original scripts still handle forms, browser storage, demo sign-in and page permissions. Use the existing **Demo account** selector for the homeowner, designer, provider and admin. The new address has its own browser storage. Run the original and MVC copies in separate tabs for comparison.

## Stripe test Checkout

The MVC controller preserves the existing sandbox endpoints and uses the same test-only flow. The pages work with Stripe disabled. For a live sandbox check, set the test key in Visual Studio via **MySpace.Web → Manage User Secrets** under `Stripe:TestKey`. The existing `MYSPACE_STRIPE_TEST_KEY` environment variable also works. Test sessions are temporary and tied to the browser through HTTP-only cookies. The project's sandbox still uses client demo state and is not intended for accepting real payments.

## Database

The `MySpaceDbContext`, entity classes, and `InitialCreate` migration model the 33-table design from `../docs/database` for SQL Server. The original screen scripts use a browser cache and synchronize their demo workspace records with SQL Server. The `PersistWorkspace` migration adds `workspace_records` for this compatibility layer. Startup does not apply migrations or require a database connection.

The Development connection uses Windows authentication on `localhost` and targets `Myspacemvc`. Verify the intended SQL Server instance and use a new or empty development database. In Visual Studio, set **MySpace.Web** as the startup and Package Manager Console default project, then run:

```powershell
Update-Database -Migration PersistWorkspace -Context MySpaceDbContext
```

Both migrations are included. Review [MySpace.InitialCreate.sql](MySpace.InitialCreate.sql) for the core schema and [MySpace.PersistWorkspace.sql](MySpace.PersistWorkspace.sql) for the incremental migration.

After applying the migration, start MySpace from Visual Studio on the same origin you used for the demo, open **Demo Workspace**, and load the sample data or save a change from one of the workspace screens. This transfers eligible records already in that browser. Query SQL Server to verify the save:

```sql
SELECT storage_key, DATALENGTH(json_value) AS data_bytes
FROM [Myspacemvc].[dbo].[workspace_records]
WHERE json_value IS NOT NULL
ORDER BY storage_key;
```

Saved designs, expenses, requests, messages, project workbench data, demo payment records, notifications, reuse and support records use workspace storage. My Home and Room Details use dbo.rooms through the shared workspace endpoint. Login credentials, account storage, sessions, remembered email and temporary selections stay outside synchronization. Workspace isolation is by an HTTP-only browser cookie, so demo roles in one workspace share its records. The remaining domain tables can be connected one feature at a time. This demo does not use individual SQL accounts for authentication.

Screen synchronization and offline retry were checked in Chrome with simulated responses. Live persistence was verified separately through the running Visual Studio instance connected to Myspacemvc.

See [Inventory.md](Inventory.md) for the source inventory and **Visual-QA/** for desktop and mobile screenshots.



## Rooms in SQL Server

Restart the updated MVC application and open the site with the same browser profile and address used to create existing rooms. On the first successful load, MySpace imports the previous `myspace_rooms` snapshot into `dbo.rooms` once per workspace. The old snapshot is retained for comparison and is no longer updated. New and edited rooms read from and write to `dbo.rooms` without a schema change. The room name, type, measurements, and budget map to physical columns. The browser room ID and other screen-specific fields remain in `design_preferences`. A scoped technical owner row preserves the room ownership foreign key without copying any demo password.

```sql
SELECT id, name, room_type, width_m, length_m, height_m, budget_fils
FROM [Myspacemvc].[dbo].[rooms]
WHERE name = N'Alma';
```

## MVC and SQL regression checks

- Checked 46 page routes and 120 local references. Restored the missing Arabic walkthrough and updated its demo instructions.
- Tested registration, membership, AI design saving, reuse moderation, and sign-in and sign-out across the demo roles. Tested all 14 admin module routes.
- Ran homeowner → designer and homeowner → provider workflows on the running Visual Studio instance. Verified request and quote handling, profile approval, appointment scheduling, PDF/image sharing, delivery revision, final confirmation, review, and targeted notifications.
- Verified real SQL persistence through the running application's EF-backed workspace endpoint. The initial demo created 16 data groups. A room created through the UI was returned by SQL and restored after clearing localStorage while keeping the workspace cookie. Final request, project, workbench, review, and notification records matched the UI state.
- Tested Stripe checkout and payment-status reflection with simulated provider responses. The run did not charge money or verify a live Stripe checkout.
- BrowserLink was excluded from the application JavaScript assertion after the Visual Studio debugging script failed independently of the site.



## Room Planner

Use the AI Design navigation link to choose a room and compare preset furnishing options. The planner uses saved room details and shows the original photo as a reference. Save an option to open it again in My Projects.
