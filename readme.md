# GINIX ERP

One program with its own database for the whole factory flow: customer, enquiry, quotation, sales order,
BOM per model, purchase, goods receipt and incoming inspection, stock, work orders, kit issue, stage scans,
QC by lot, packing, PDIR, invoice and dispatch.

- Version: see `release/VERSION`
- How to use every page, step by step: [docs/GINIX-ERP-User-Manual.md](docs/GINIX-ERP-User-Manual.md)

## Websites

| Site | Address | For |
| --- | --- | --- |
| Admin | http://SERVER-IP:8081 | Office: every role except Operator |
| Operator | http://SERVER-IP:8080 | Stage scans, QC by lot, Final QC and packing |

## Two ways to run it

| | This folder (development and test PC) | Installed with the setup (server) |
| --- | --- | --- |
| Started with | `start.ps1`, builds from the source code | `GINIX-ERP-Setup-VERSION.exe`, compiled program files only |
| Settings and first logins | `.env` and `LOGINS.txt` in this folder | `C:\ProgramData\GINIX-ERP` |
| Backups | `backup\`, only when you run `backup.ps1` | `C:\ProgramData\GINIX-ERP\backup`, every night at 02:00 |
| Database (Docker volume) | `ginix-erp_ginix-data` | `ginix-erp-v2-data` |

Use only one of the two on a PC. The setup stops without changing anything when it finds GINIX ERP running from this folder.
Both need Docker Desktop.

## This folder: start, stop, backup

| Do this | Command in PowerShell, in this folder |
| --- | --- |
| Start or update | `.\start.ps1` |
| Start and switch off the previous system | `.\start.ps1 -StopOld` |
| Stop | `.\stop.ps1` |
| Make a user Super Admin | `.\super-admin.ps1 USERNAME` |
| Backup | `.\backup.ps1` |
| Restore a backup | `.\restore.ps1 ginix-2026-12-14-210000.dump` |

The first start creates `.env` (passwords, ports) and `LOGINS.txt` (first logins). Keep both private.
Run `.\backup.ps1` before every update. `restore.ps1` is meant for backups made with the version that is running now;
a backup from an older version may not start afterwards.

## Server: install, update, commands

**Install:** start Docker Desktop, copy the setup .exe to the server, double-click it and answer Yes.

**Update:** do the same with the newer .exe. Do not uninstall the old version first. The setup

1. backs up the database and checks that the backup can be read,
2. starts the new version, which adds its new tables by itself,
3. compares every record from before with the database now,
4. puts the old version and its data back when something fails or is different.

The websites are closed for a few minutes. The backup from before the update stays in
`C:\ProgramData\GINIX-ERP\backup\before-update`.

Commands on the server, in a command window as administrator:

| Do this | Command |
| --- | --- |
| Show whether it runs, and the addresses | `ginix-erp status` |
| Start, stop, restart | `ginix-erp start`, `ginix-erp stop`, `ginix-erp restart` |
| Backup now | `ginix-erp backup` |
| Restore a backup, also from an older version | `ginix-erp restore FILE` |
| Make a user Super Admin | `ginix-erp super-admin USERNAME` |
| After the IP address of the server changed | `ginix-erp set-ip NEW_IP` |
| All commands | `ginix-erp help` |

## Make a new setup .exe

On the development PC, with Docker Desktop running:

1. Raise the number in `release\VERSION`.
2. `.\release\build-release.ps1` makes `release\dist\GINIX-ERP-Setup-VERSION.exe`.
3. `.\release\test-release.ps1` tests a new installation, `.\release\test-update.ps1` tests an update from 2.1.0
   (`.\release\test-update.ps1 2.0.1` from 2.0.1). Both use their own test database, never the running one.

The .exe holds compiled Python files and the website files, no Python source code.

## Roles

Every user has one role. The manual lists the pages of each role.

| Role | Can do |
| --- | --- |
| Super Admin | Everything the Admin can do, and edits or deletes any saved record |
| Admin | Everything, including users (not Super Admins) and stock correction |
| Management | Sees everything; approves quotations, sales orders, purchase requests and purchase orders |
| Sales | Customers, enquiries, quotations, sales orders, invoices |
| Purchase | Suppliers, prices, purchase requests and purchase orders |
| Store | Parts, BOM, goods receipt, bins, kit issue and returns, stock count, finished goods |
| ICQC | Incoming inspection, MSL records |
| QA Head | Approves, holds or rejects incoming lots; approves the PDIR; Final QC |
| Supervisor | Models, work orders, stages, release of cards with missing components |
| QC | Final QC, QC by lot, PDIR |
| Dispatch | Ships invoiced boxes, dispatch reports |
| Operator | Operator site only: stage scans and packing |

Invoices, quotations and selling prices are open to Sales, Management, Admin and Super Admin only. The others see the
invoice number, not the amount.

## Licence

The Admin accepts the terms and enters a licence key once. The server needs internet access to check the key.
When the licence runs out, the data can still be read, but nothing can be saved until it is renewed.

## Folders

| Folder or file | What |
| --- | --- |
| `app/` | The program (Python, Django). Database tables: `app/core/models.py`, changes to them: `app/core/migrations/` |
| `app/core/tests.py` | Automatic tests: `python manage.py test core`. They need a test database, never run them on the live one |
| `sites/admin`, `sites/operator` | The two websites (plain HTML, CSS, JavaScript) |
| `docs/` | User manual |
| `release/` | Builds and tests the setup .exe |
| `backup/` | Database backups of this PC |
| `docker-compose.yml`, `Caddyfile` | How the three containers run: database, program, web server |
