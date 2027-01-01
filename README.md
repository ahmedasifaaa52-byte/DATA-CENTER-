# CloudGuard – Data Center Monitoring System

**Course:** ITP (Introduction to Programming) Lab Project, IMDD ke saath
**University:** Sir Syed University of Engineering & Technology (SSUET), Telecommunication Engineering Department
**Semester / Batch / Section:** ______ / ______ / ______
**Submitted To:** ______

| Name | Roll No |
|---|---|
| ______ | ______ |
| ______ | ______ |
| ______ | ______ |
| ______ | ______ |

---

## Fehrist

**Miss ke liye**
- [0. Miss ki requirements](#0-miss-ki-requirements)

**Report template ke 10 topics**
1. [Problem Domain](#1-problem-domain)
2. [Proposed Treatment](#2-proposed-treatment)
3. [Plan of Work](#3-plan-of-work)
4. [Project Scheduling](#4-project-scheduling)
5. [Software aur Hardware Specifications](#5-software-aur-hardware-specifications)
6. [UML Diagrams](#6-uml-diagrams)
7. [User Interaction aur Features](#7-user-interaction-aur-features)
8. [Graphical User Interface](#8-graphical-user-interface)
9. [User Guide](#9-user-guide)
10. [Conclusion](#10-conclusion)

**Samajhne aur viva ke liye**
- [11. Backend kaise kaam karta hai](#11-backend-kaise-kaam-karta-hai)
- [12. Har C file aur har function](#12-har-c-file-aur-har-function)
- [13. Hisaab ke formulas](#13-hisaab-ke-formulas)
- [14. Real industry mein kaise kaam aayega](#14-real-industry-mein-kaise-kaam-aayega)
- [15. Core concepts (zero se)](#15-core-concepts-zero-se)
- [16. Miss ke mumkin sawal](#16-miss-ke-mumkin-sawal)
- [17. Miss ko demo kaise dein](#17-miss-ko-demo-kaise-dein)
- [18. Limitations (sach sach)](#18-limitations-sach-sach)

---

## 0. Miss ki requirements

| Requirement | Is project mein | Baqi kaam |
|---|---|---|
| UI wala, presentable project | Website: login, dashboard aur baqi pages | — |
| Kaam karta hua backend | C program | — |
| ITP concepts par sawal | Section 12, 15, 16 | Har member parhe |
| Lab file mukammal | — | Team ko khud mukammal karni hai |
| Report 15–20 pages, sahi formatting | Is README ke section 1–10 se banegi | Word file banani hai |
| Spiral binding | — | Section A: black file, Section B: blue file |
| IMDD ke UML diagrams | Section 6 | Ms. Ayesha ya Ms. Hania se confirm karein ke kaunse chahiye |
| Demo ke din | Project, report aur lab file saath lana hai | — |

---

## 1. Problem Domain

**Data Center** aisa kamra ya building hota hai jahan bohot saare computer (servers) din raat chalte hain. Banks, websites, apps aur university portal inhi par chalte hain.

Data center ko 24 ghante nigrani chahiye:

- aik server band ho jaye to service ruk sakti hai,
- cooling kharab ho jaye to garmi se machines kharab ho sakti hain,
- disk bhar jaye to naya data save nahi hota,
- bijli limit se barh jaye to supply trip ho sakti hai,
- firewall band ho ya ghalat port khula ho to hacker andar aa sakta hai.

Aadmi har cheez har waqt khud check nahi kar sakta.

## 2. Proposed Treatment

**CloudGuard** sab readings aik jagah dikhata hai, masla khud pakarta hai aur batata hai ke **kya karna hai**.

| Hissa | Bana kis mein | Kaam |
|---|---|---|
| **Backend** | C language | Data rakhta hai, hisaab karta hai, alarms banata hai |
| **Frontend** | HTML, CSS, JavaScript | Wahi data screen par dikhata hai |

> **Zaroori baat:** Saari readings **simulated** hain. Project kisi asli server, sensor ya network se juda hua nahi hai.

## 3. Plan of Work

| # | Marhala | Kya hua |
|---|---|---|
| 1 | Proposal | Idea aur pages tay kiye |
| 2 | Setup | GCC (MSYS2) aur folder structure |
| 3 | Backend | Servers, network, storage, power, cooling, alarms, reports, maintenance |
| 4 | Frontend | Har module ka page, light/dark mode, responsive design |
| 5 | Live data | Dataset se har second nayi readings |
| 6 | Behtari | Performance graph, AI Rating, network security, settings page |
| 7 | Testing aur documentation | Pages check karna, README, report |

**Team mein kaam ki taqseem** (apne mutabiq badlein):

| Member | Files | Topic |
|---|---|---|
| 1: ______ | `main.c`, `settings.h` | Servers, menu, limits |
| 2: ______ | `network.h`, `security.h`, `storage.h` | Network, security, storage |
| 3: ______ | `power.h`, `cooling.h`, `maintenance.h` | Bijli, cooling, marammat |
| 4: ______ | `alarms.h`, `reports.h`, `dataset.h`, `sim.h`, `live.h` | Alarms, reports, AI rating, live data |

## 4. Project Scheduling

Asli tareekhein yahan khud likhein:

| Marhala | Shuru | Khatam | Kis ne |
|---|---|---|---|
| Proposal | ______ | ______ | ______ |
| Backend (C) | ______ | ______ | ______ |
| Frontend | ______ | ______ | ______ |
| Testing | ______ | ______ | ______ |
| Report aur lab file | ______ | ______ | ______ |

## 5. Software aur Hardware Specifications

### Software

| Cheez | Istemal |
|---|---|
| Windows 10 ya 11 | Operating system (C code `conio.h` aur `windows.h` use karta hai) |
| GCC (MSYS2) | C compile karna |
| VS Code | Code likhna |
| Chrome ya Edge | Website chalana |
| amCharts 5, Chart.js | Graphs (project ke andar rakhi hain) |
| Lucide icons, Inter aur JetBrains Mono fonts | Design |

### Hardware (kam az kam, andaza)

| Cheez | Zaroorat |
|---|---|
| Processor | Koi bhi dual core |
| RAM | 4 GB |
| Khali jagah | Taqreeban 10 MB project ke liye, GCC alag |
| Internet | Zaroorat nahi |

## 6. UML Diagrams

> Ye diagrams GitHub par, ya VS Code mein Mermaid extension ke saath, tasveer ban kar dikhte hain.

### 6.1 Use Case Diagram

```mermaid
flowchart LR
    Admin((Administrator))
    Admin --> U1([Login karna])
    Admin --> U2([Dashboard dekhna])
    Admin --> U3([Server add, search, delete])
    Admin --> U4([Network device on ya off])
    Admin --> U5([Alarm dekhna aur mark karna])
    Admin --> U6([Chiller on ya off])
    Admin --> U7([Port khulna ya band karna])
    Admin --> U8([Report banana])
    Admin --> U9([Maintenance task dena])
```

### 6.2 Activity Diagram (program kaise chalta hai)

```mermaid
flowchart TD
    A([Start]) --> B[.txt files se data arrays mein parho]
    B --> C[Dataset se AI model train karo]
    C --> D[Website ki .js files likho]
    D --> E{Key dabi?}
    E -- Nahi --> F[Nayi readings, alarms, .js files] --> G[1 second ruko] --> E
    E -- Haan --> H[Menu dikhao]
    H --> I{Choice}
    I -- 0 --> J([End])
    I -- 21 --> E
    I -- baqi --> K[Kaam karo, file mein save, website update] --> H
```

### 6.3 Class Diagram (C ke structures)

C mein class nahi hoti, is liye ye `struct` dikhata hai.

```mermaid
classDiagram
    class Server { name; ip; cpu; memory; temperature; online }
    class Device { name; ip; type; uptime; online }
    class Volume { name; total; used }
    class Task { id; device; day; month; year; tech; status; work }
    class Alarm { name; type; value; acked }
    class Port { number; service; open; risky }
    class Event { time; ip; type; port; blocked }
    class Row { cpu; memory; network; inlet; cooling; pue; level }
    Alarm ..> Server : banta hai
    Alarm ..> Device : banta hai
    Alarm ..> Volume : banta hai
    Alarm ..> Task : overdue
    Event ..> Port : kis port par
    Event ..> Device : firewall rokta hai
    Server ..> Row : readings leta hai
```

### 6.4 Sequence Diagram (chiller band karne par)

```mermaid
sequenceDiagram
    actor Admin
    participant C as C Program
    participant F as Files
    participant W as Website
    Admin->>C: Option 16, chiller 1
    C->>F: cooling.txt save
    C->>C: cooling load aur alarms ka hisaab
    C->>F: coolingdata.js, alarmdata.js
    W->>F: har second data parhta hai
    F-->>W: naya data
    W-->>Admin: fan ruka hua, naya alarm
```

## 7. User Interaction aur Features

User do jagah se kaam karta hai:

- **C program (terminal):** data add karna, badalna, delete karna.
- **Website:** dekhna, search, filter, export aur print.

| Page | Kya dikhata hai |
|---|---|
| Login | Demo login screen |
| Dashboard | Poore data center ka khulasa, Performance graph, health, PUE, AI Rating |
| Servers | Har server ka CPU, RAM, temperature aur status; search, filter, CSV export |
| Network → Overview | Switches, firewall, access point aur topology ka naqsha |
| Network → Security | Security score, firewall, roke gaye hamle, ports |
| Storage | Volumes kitne bhare hain |
| Power & Energy | Bijli (Watt), units (kWh), bill aur CO2 |
| Cooling | Chillers (chalte fan), heat map, **What-If Simulator** |
| Alarms | Masle aur har masle ka **Smart Mashwara** |
| Reports | Health score, sab se zaroori 3 kaam, print |
| Maintenance | Marammat ke kaam, tareekh, technician |
| Settings | Limits, notifications, devices, users, API keys, audit log (**demo**, browser mein save) |

**Khaas features**

- **Cooling What-If Simulator:** batata hai ke 1 ya 2 chillers kharab hon to room kitne minute mein garam hoga aur kaun se servers band karne chahiye.
- **AI Rating:** dataset se seekh kar data center ki efficiency High, Medium ya Low batata hai.
- **Network Security:** khule risky port aur band firewall se score girta hai.

## 8. Graphical User Interface

Report mein yahan screenshots lagayen (Windows + Shift + S):

1. Login
2. Dashboard (light aur dark)
3. Performance graph
4. Servers
5. Network Overview
6. Network Security
7. Storage
8. Power & Energy
9. Cooling
10. Alarms
11. Reports
12. Maintenance
13. Settings
14. C program ka menu

**Design ke usool:** saada background, aik accent rang, status ke rang sirf status ke liye, aik jaise icons, barabar spacing, mobile par bhi chalne wala.

## 9. User Guide

### Pehli dafa (ya code badalne ke baad)

```powershell
cd CloudGuard\backend
gcc main.c -o cloudguard.exe
```

Purani `cloudguard.exe` ki window khuli ho to pehle band karein, warna compile nahi hogi.

### Chalana

`start.bat` par double click karein: website aur C program dono khul jate hain.

Ya alag alag: `backend` folder mein `.\cloudguard.exe`, aur `frontend\index.html` par double click.

> Program **`backend` folder se hi** chalayen, warna files nahi milengi.

| Email | Password |
|---|---|
| admin@cloudguard.com | admin123 |

### Live Mode

Program chalte hi Live Mode shuru hota hai. Menu ke liye koi bhi key dabayen. `21` se Live Mode dobara chalu hota hai.

### Menu

| Number | Kaam |
|---|---|
| 1 | Sab servers dikhana |
| 2 | Server add |
| 3 | Server search |
| 4 | Server delete |
| 5 | Network devices dikhana |
| 6 | Device add |
| 7 | Device on/off |
| 8 | Alarms dikhana |
| 9 | Alarm "dekh liya" mark karna |
| 10 | Storage dikhana |
| 11 | Volume add |
| 12 | Used space badalna |
| 13 | Power report |
| 14 | Power limit aur bijli ka rate badalna |
| 15 | Cooling status |
| 16 | Chiller on/off |
| 17 | Report banana (`report.txt`) |
| 18 | Alarm ki limits badalna (CPU, temperature, storage) |
| 19 | Maintenance task add |
| 20 | Task ka status badalna |
| 21 | Live Mode |
| 22 | Network security dikhana |
| 23 | Port open/close |
| 0 | Band karna |

### Performance graph

**Live** mein **All, CPU, Memory, Storage, Network** se line chunein (Network Gbps mein, scale daayen taraf). **6 Months** sample data dikhata hai. Mouse le jane par value aur waqt dikhta hai. Upar wale scrollbar ya mouse ke pahiye se zoom karein.

## 10. Conclusion

CloudGuard mein data center ki nigrani ka poora nizam C ke bunyadi concepts se banaya gaya hai: structures, arrays, loops, if-else, switch, functions aur file handling. Website us data ko aasaan tareeqe se dikhati hai. Readings abhi simulated hain; asli sensors, database aur web server jor kar ise asli istemal ki taraf le jaya ja sakta hai.

---

## 11. Backend kaise kaam karta hai

### Aik line mein

> C program `.txt` files se data parhta hai, hisaab karta hai, aur nateeja `.js` files mein likhta hai. Website un files ko parh kar screen banati hai.

### Input → Process → Output

```
 .txt files + dataset.csv  ──►  C program  ──►  .js files  ──►  Website
        (Input)                 (Process)        (Output)        (dikhana)
```

### Program shuru hone par (`main` ke andar, isi tarteeb se)

1. `srand(time(NULL))`: random numbers har dafa alag hon.
2. **Load:** `loadSettings`, `loadData`, `loadDevices`, `loadSecurity`, `loadVolumes`, `loadPower`, `loadCooling`, `loadTasks`. Har function apni file `while` loop se parh kar **array** bharta hai.
3. `trainModel`: dataset se AI Rating ke average nikaalta hai.
4. **Write:** har module apni `.js` file likhta hai (`writeWebData`, `writeAlarmData`, waghera).
5. `liveMode`: har second nayi readings.
6. Key dabne par `do-while` menu, aur `switch` se chuna hua kaam.

### Live Mode ka aik chakkar (har 1 second)

1. `changeReadings`: har server ki CPU aur memory dataset ki row ki taraf thori si barhti ya ghatti hai, taake graph smooth rahe. Temperature CPU ke peeche chalta hai. Kabhi kabhi achanak load ya naya security hamla aata hai.
2. `updateWebsite`: alarms dobara bante hain aur sari `.js` files likhi jati hain.
3. `Sleep(1000)`.

Key dabne par Live Mode se pehle wala data wapas rakh diya jata hai, is liye farzi readings `.txt` files mein save nahi hoti.

### Misaal: menu se server add karne par

1. User `2` likhta hai, `switch` `addServer()` bulata hai.
2. Naam `findServer` se check hota hai (`strcmp`), ke pehle se to nahi.
3. Values parhi jati hain aur `if` se range check hoti hai.
4. `servers[count] = s; count++;`
5. `saveData` file `servers.txt` aur `data.js` likhta hai.
6. Menu ke baad alarms, power aur cooling ka hisaab dobara hota hai.
7. Website agle second naya server dikhati hai.

### Website data kaise parhti hai

- C program JSON jaisa data `.js` file mein likhta hai, jaise `var servers = [ {...}, {...} ];`
- **`.json` kyun nahi?** Double click se khuli HTML file ko browser `.json` parhne nahi deta.
- `js/common.js` har second ye files dobara load karta hai aur badlaav ho to screen update karta hai. Page reload nahi hota.

### Rasta aik taraf ka hai

Website C program ko koi command **nahi** bhejti. Data badalne ke liye C menu use hota hai. Website par Add Server ka button sirf ye batata hai. Is ke liye C mein server (sockets) banana parega, jo abhi **bana nahi**.

## 12. Har C file aur har function

Sirf `main.c` compile hoti hai. Baqi `.h` files us mein `#include` hoti hain.

### `main.c` — servers aur menu
`struct Server`, `servers[50]`, `count`.

| Function | Kaam |
|---|---|
| `loadData` | `servers.txt` parhna |
| `getStatus` | Online, Warning, Critical ya Offline batana (`if-else`) |
| `writeWebData` | `data.js` likhna |
| `saveData` | `servers.txt` mein save |
| `readNumber` | User se sirf number lena |
| `showOne`, `showAll` | Server screen par dikhana |
| `findServer` | Naam se dhoondna, na mile to -1 |
| `addServer`, `searchServer`, `deleteServer` | Add, dhoondna, delete (delete mein baad wale aik qadam peeche) |
| `main` | Load, write, live mode, menu |

### `settings.h` — alarm ki limits

| Function | Kaam |
|---|---|
| `loadSettings` | `settings.txt` parhna |
| `writeSettingsData` | `settingsdata.js` |
| `changeSettings` | CPU, temperature ya storage ki limit badalna |

### `network.h` — network devices
`struct Device`, `devices[50]`.

| Function | Kaam |
|---|---|
| `typeName` | Type number ka naam (`switch`) |
| `loadDevices`, `saveDevices` | `devices.txt` |
| `writeDeviceData` | `netdata.js` |
| `showDevices`, `findDevice` | Dikhana, dhoondna |
| `addDevice`, `changeDevice` | Add, on/off |

### `security.h` — network security
`struct Port`, `struct Event`, `netPorts[6]`, `events[8]`.

| Function | Kaam |
|---|---|
| `attackName` | Hamle ka naam (`switch`) |
| `firewallOn` | Koi firewall online hai? (loop) |
| `addEvent` | Naya farzi hamla, Blocked ya Passed |
| `securityScore` | 100 mein se score |
| `loadSecurity` | `security.txt` parhna aur chand events |
| `writeSecurityData` | `securitydata.js` |
| `showSecurity`, `changePort` | Dikhana, port open/close |

Hamla tab **Passed** hota hai jab firewall band ho, ya khule risky port par password wala hamla ho. Score: har khule risky port par 15, firewall band par 40 katte hain.

### `storage.h` — storage
`struct Volume`, `volumes[20]`.

| Function | Kaam |
|---|---|
| `usedPercent`, `volumeStatus` | Kitna bhara, Healthy/Warning/Critical |
| `loadVolumes`, `saveVolumes` | `storage.txt` |
| `writeStorageData` | `storagedata.js` |
| `showVolumes`, `findVolume`, `addVolume`, `changeUsed` | Dikhana, dhoondna, add, used badalna |

### `power.h` — bijli

| Function | Kaam |
|---|---|
| `serverPower` | Aik server ki Watt |
| `itPower` | Sab servers ka jor (`for`) |
| `totalPower` | IT load × PUE |
| `loadPower` | `power.txt` |
| `writePowerData` | `powerdata.js`: bill, CO2, AI Rating |
| `showPower`, `changePowerSettings` | Dikhana, limit aur rate badalna |

### `cooling.h` — cooling
`chillerOn[3]`.

| Function | Kaam |
|---|---|
| `workingChillers` | Kitne chiller chalu |
| `coolingLoad`, `outletTemp` | Load % aur outlet temperature |
| `minutesToOverheat` | Kitne minute mein overheat |
| `shutdownPlan` | Kaun se servers band karein |
| `loadCooling` | `cooling.txt` |
| `writeCoolingData` | `coolingdata.js`, 3, 2, 1, 0 chillers ki halat |
| `showCooling`, `changeChiller` | Dikhana, on/off |

### `maintenance.h` — marammat
`struct Task`, `tasks[100]`.

| Function | Kaam |
|---|---|
| `dateNumber`, `todayNumber` | Tareekh ko number banana taake compare ho |
| `isOverdue`, `taskStatus` | Der ho gayi?, status |
| `underMaintenance` | In Progress ho to us device ke alarm band |
| `loadTasks`, `saveTasks` | `maintenance.txt` |
| `writeTaskData` | `maintenancedata.js` |
| `safeText` | Quote aur backslash hatana |
| `addTask`, `changeTask` | Task add, status badalna |

### `alarms.h` — alarms
`struct Alarm`, `alarms[100]`.

| Function | Kaam |
|---|---|
| `alarmLevel`, `alarmMessage`, `alarmAdvice` | Type number se level, masla, mashwara (`switch`) |
| `addAlarm` | Array mein alarm daalna |
| `makeAlarms` | Servers, devices, storage, power, cooling, tasks check karna |
| `loadAcked`, `saveAcked` | Dekhe hue alarms (`acked.txt`) |
| `writeAlarmData` | `alarmdata.js` |
| `showAlarms`, `acknowledgeAlarm` | Dikhana, mark karna |

| Type | Alarm | Level |
|---|---|---|
| 1 | Server Offline | Critical |
| 2 | High CPU | Critical |
| 3 | High Temperature | Critical |
| 4 | Usage High | Warning |
| 5 | Device Offline | Critical |
| 6 | Storage Full | Critical |
| 7 | Storage High | Warning |
| 8 | Power Usage High | Warning |
| 9 | Chiller Offline | Critical |
| 10 | Cooling Overload | Critical |
| 11 | Maintenance Overdue | Warning |

### `reports.h` — report

| Function | Kaam |
|---|---|
| `countLevel`, `healthScore` | Alarms ginna, 100 mein se score |
| `topAlarms` | Sab se zaroori 3 |
| `reportRows` | Report ke numbers |
| `writeReportData` | `reportdata.js` |
| `makeReport` | `report.txt` |

### `dataset.h` — dataset aur AI Rating
`dataset.csv`: 10,000 rows ka synthetic **Green AI dataset**.

| Function | Kaam |
|---|---|
| `readRow` | Agli row parhna (`fgets`, `sscanf`) |
| `trainModel` | High, Medium, Low ka average PUE, cooling efficiency, inlet temperature |
| `predict` | Abhi ki halat jis average ke sab se qareeb ho |

Is tareeqe ko **nearest centroid classifier** kehte hain. Isi dataset par check karne se taqreeban 89% jawab sahi aate hain. Weights bhi isi data par chune gaye, is liye naye data par kam ho sakta hai.

### `sim.h` — graphs ke numbers

| Function | Kaam |
|---|---|
| `limit`, `jitter` | Value had mein rakhna, thora upar neeche |
| `push`, `pushLong` | Array ko aik qadam khiskana, naya point aakhir mein (30 aur 300 points) |
| `addPoint` | Abhi ki halat ka naya point |
| `writeList`, `writeSimData` | `livedata.js` |

### `live.h` — Live Mode

| Function | Kaam |
|---|---|
| `moveTowards` | Value ko target ki taraf aik qadam |
| `changeReadings` | Nayi readings |
| `updateWebsite` | Sari `.js` files |
| `liveMode` | `while (!_kbhit())` loop, phir asli data wapas |

### Data files

| File | Aik line ka format |
|---|---|
| `servers.txt` | naam IP cpu ram temperature online(1/0) |
| `devices.txt` | naam IP type(1-5) uptime(din) online |
| `storage.txt` | naam total(TB) used(TB) |
| `power.txt` | limit(Watt) rate(Rs) |
| `cooling.txt` | teeno chillers (1 = ON) |
| `settings.txt` | cpu, temperature, storage ki warning aur critical limit |
| `maintenance.txt` | id device din mahina saal technician status kaam |
| `security.txt` | chhe ports: 1 khula, 0 band (port badalne par banti hai) |
| `acked.txt` | dekhe hue alarms |

---

## 13. Hisaab ke formulas

Ye sab **andaze** hain jo project ke liye tay kiye gaye hain.

### Server status (default limits)

| Status | Shart |
|---|---|
| Offline | server band hai |
| Critical | CPU 90% ya zyada, ya temperature 45°C ya zyada |
| Warning | CPU 70% ya zyada, ya temperature 40°C ya zyada |
| Online | baqi sab |

### Power

```
Aik server (Watt)  = 200 + CPU% × 3          (band server = 0)
IT Load            = sab servers ka jor
Total Power        = IT Load × PUE           (PUE aam halat mein 1.47)
Energy per din     = Total × 24 / 1000       (kWh)
Bill per din       = Energy × rate
CO2 per din        = Energy × 0.5            (kg)
```

Misaal: CPU 50% wala server = 200 + 150 = **350 W**.

### Cooling

Usool: jitni bijli lagti hai, taqreeban utni hi garmi banti hai.

```
Aik chiller        = 2000 W garmi nikaalta hai
Cooling Load %     = Total Power × 100 / (chalte chillers × 2000)
Outlet temperature = Inlet + Load / 10       (zyada se zyada 40; inlet aam halat mein 18)
Extra garmi        = Total Power − chalte chillers × 2000
Overheat (minute)  = (45 − Outlet) × 500 / Extra garmi
```

**Shutdown plan:** sab se zyada bijli wala server pehle chuna jata hai, phir us se agla, jab tak extra garmi poori na ho jaye.

### Report ka Health Score

```
Score = 100 − (Critical alarms × 10) − (Warning alarms × 5)     (kam se kam 0)
```

Dashboard wali "Health %" alag cheez hai: wo Online aur Warning servers ka hissa hai.

---

## 14. Real industry mein kaise kaam aayega

Aise systems ko **DCIM** (Data Center Infrastructure Management) ya monitoring tools kehte hain. Mashhoor misaalein: **Nagios, Zabbix, PRTG** aur **Schneider EcoStruxure**.

### Kis ke kaam aata hai

| Jagah | Faida |
|---|---|
| Banks | ATM aur online banking band na ho |
| Hospitals | Mareezon ka record hamesha mile |
| Telecom companies | Network ke maslay jaldi pakre jayen |
| Cloud aur hosting companies | Customers ki websites chalti rahen |
| Universities | Portal aur LMS band na ho |

### Faide

- **Downtime kam:** masla barhne se pehle pata chal jata hai.
- **Nuqsan se bachao:** garmi se machines kharab nahi hoti.
- **Bijli ki bachat:** pata chalta hai ke kaun sa server kitni bijli le raha hai.
- **Planning:** storage bharne se pehle nayi disk li ja sakti hai.

### Hamara project aur asli system

| Cheez | CloudGuard (abhi) | Asli industry |
|---|---|---|
| Readings | Farzi (simulation) | Sensors aur protocols (SNMP, IPMI, Redfish) |
| Storage | Text files | Database |
| Website | Local files | Web server, kahin se bhi access |
| Alerts | Sirf screen par | Email, SMS, phone call |
| Login | Demo password | Mehfooz authentication aur alag alag roles |
| Mashwara | if-else / switch ke usool | Kai tools AI/ML se anomaly aur prediction bhi karte hain |

Asli banane ke liye sab se pehle farzi readings ki jagah asli sensor ya server ka data lana hoga.

---

## 15. Core concepts (zero se)

### 15.1 Data Center ki bunyadi cheezein

| Lafz | Aasaan matlab |
|---|---|
| Server | Taqatwar computer jo doosron ko service deta hai |
| Rack | Lohe ki almari jis mein servers lagte hain |
| IP Address | Network par machine ka pata |
| CPU | Computer ka dimagh; % batata hai kitna masroof hai |
| RAM | Chalte kaam ki arzi memory |
| Storage | Data hamesha rakhne ki jagah (TB) |
| Switch | Aik network mein machines ko jorta hai |
| Firewall | Ghair zaroori ya khatarnak traffic rokta hai |
| Access Point | Wi-Fi deta hai |
| Chiller | Data center ko thanda rakhne wali machine |
| UPS | Bijli jane par battery backup |
| kW / kWh | kW = abhi kitni taqat lag rahi hai; kWh = waqt ke saath kitni kharch hui (1 unit) |
| Uptime | Kitni der se bina ruke chal raha hai |

### 15.2 C language

#### Program ka dhancha

```c
#include <stdio.h>      // printf, scanf ke liye

int main()              // program yahan se shuru hota hai
{
    printf("Salam\n");
    return 0;           // sab theek khatam hua
}
```

#### Variables aur data types

Variable aik dabba hai jis mein value rakhte hain.

```c
int count = 0;          // poora number
float energy;           // point wala number
char name[20];          // lafz (characters ki qatar)
```

#### Input aur output

```c
printf("CPU:%d%%\n", cpu);     // screen par likhna (%d = number, %s = lafz)
scanf("%19s", name);           // user se parhna (19 = zyada se zyada harf)
```

#### Operators

| Qism | Nishan |
|---|---|
| Hisaab | `+ - * / %` (`%` = baqi) |
| Muqabla | `== != > < >= <=` |
| Mantiq | `&&` (aur), `\|\|` (ya), `!` (ulta) |

`int` mein taqseem ke baad point wala hissa hat jata hai, is liye percent mein pehle `* 100` karte hain: `used * 100 / total`.

#### if-else (faisla)

```c
if (servers[i].online == 0)
    return "Offline";
else if (servers[i].cpu >= cpuCritical)
    return "Critical";
else
    return "Online";
```

Chhota roop (ternary): `chillerOn[i] ? "ON" : "OFF"`

*Kahan:* server, storage aur task ka status.

#### switch (kai raaste)

```c
switch (choice) {
case 1: showAll(); break;
case 2: addServer(); break;
default: printf("Ghalat choice.\n");
}
```

`break` na likhein to agla case bhi chal jata hai.

*Kahan:* main menu, alarm ke message aur mashware, device ki qism.

#### Loops (dohrana)

```c
// for: jab ginti maloom ho
for (i = 0; i < count; i++)
    showOne(i);

// while: jab tak shart sach ho
while (!_kbhit()) { changeReadings(); }

// do-while: kam se kam aik dafa zaroor chale
do { /* menu */ } while (choice != 0);
```

`break` loop se bahar nikalta hai, `continue` agle chakkar par le jata hai.

*Kahan:* `for` har list par, `while` files parhne aur Live Mode mein, `do-while` menu mein.

#### Arrays (qatar)

Aik hi qism ki bohot si values. Ginti **0** se shuru hoti hai.

```c
int chillerOn[3] = {1, 1, 1};           // 1D array
int series[GRAPH_COUNT][GRAPH_POINTS];  // 2D array (har graph ki aik line)
```

#### Strings

C mein lafz characters ka array hota hai jo `'\0'` par khatam hota hai.

```c
strcmp(a, b) == 0      // dono lafz barabar hain
strcpy(x.note, "-");   // lafz copy karna
sprintf(name, "Chiller-%d", i + 1);   // lafz banana
```

#### Structures (struct)

Alag alag qism ki maloomat aik naam ke neeche.

```c
struct Server {
    char name[20];
    char ip[20];
    int cpu;
    int memory;
    int temperature;
    int online;
};

struct Server servers[50];   // 50 servers ka array
servers[0].cpu = 24;         // dot (.) se andar ki cheez
```

*Kahan:* `Server`, `Device`, `Volume`, `Task`, `Alarm`.

#### Functions

Kaam ka aik tukra jise naam se baar baar bula sakte hain.

```c
int serverPower(int i)          // int = wapas kya dega
{
    if (servers[i].online == 0)
        return 0;
    return 200 + servers[i].cpu * 3;
}
```

- `void` wala function kuch wapas nahi deta.
- `int readNumber();` jaisi line **prototype** hai: compiler ko pehle se batana ke ye function mojood hai.

#### Pointers (bunyadi)

Pointer kisi cheez ka **address** rakhta hai.

```c
FILE *file;               // file ka pointer
char *getStatus(int i);   // lafz ka address wapas deta hai
&servers[count].cpu       // scanf ko batata hai value kahan rakhni hai
```

#### File handling

Program band ho to arrays khali ho jate hain, is liye data file mein rakhte hain.

```c
FILE *file = fopen("servers.txt", "r");   // "r" parhna, "w" naya likhna
if (file == NULL)                         // file na mile to
    return;
fscanf(file, "...");                      // parhna
fprintf(file, "...");                     // likhna
fclose(file);                             // band karna zaroori
```

#### Header files, #define, enum, static

```c
#include "power.h"          // apni file ka code yahan shamil karo
#define CHILLER_POWER 2000  // naam wali pakki value
enum { G_CPU, G_MEMORY };   // G_CPU = 0, G_MEMORY = 1
static int in = 16;         // function khatam hone ke baad bhi value yaad rahe
```

#### Time, random aur Windows ke functions

| Function | Kaam |
|---|---|
| `time()`, `localtime()` | Aaj ki tareekh (overdue task ke liye) |
| `srand()`, `rand()` | Farzi random numbers |
| `_kbhit()`, `_getch()` | Key dabi ya nahi (Live Mode) |
| `Sleep(1000)` | 1 second rukna |

#### Ghalat input se bachao

`readNumber()` check karta hai ke user ne number hi likha hai, aur har jagah had (range) check hoti hai, jaise CPU 0 se 100 ke darmiyan.

### 15.3 Website ke concepts

| Cheez | Kaam |
|---|---|
| HTML | Page ka dhancha (headings, tables, buttons) |
| CSS | Rang, size, layout, animation, responsive design |
| JavaScript | Data screen par daalna, buttons chalana |
| Chart.js | Chhote graphs aur network, power, storage ke graphs |
| amCharts 5 | Dashboard ka bara Performance graph |
| Lucide | Icons |
| localStorage | Browser mein theme aur Live ki setting yaad rakhna |

---

## 16. Miss ke mumkin sawal

**Project kya karta hai?** Data center ke servers, network, storage, bijli aur cooling ki nigrani, masle pakarna aur mashwara dena.

**Backend kis mein hai?** C mein. Website HTML, CSS aur JavaScript mein.

**Kaun kaun se lab concepts use hue?** for, while, do-while, if-else, switch, arrays, 2D arrays, strings, structures, functions, pointers, file handling.

**Struct kyun?** Aik server ki alag alag qism ki maloomat aik naam ke neeche rakhne ke liye.

**Array kyun?** Bohot saare servers ko aik naam aur index se sambhalne ke liye.

**`for` aur `while` mein farq?** `for` jab ginti maloom ho (har server), `while` jab shart par chalna ho (file khatam hone tak).

**`do-while` kyun?** Menu kam se kam aik dafa dikhana hai.

**`switch` aur `if-else` mein farq?** `switch` aik number ki tay values par, `if-else` kisi bhi shart par, jaise `cpu >= 90`.

**Functions ka faida?** Code dobara nahi likhna parta aur parhna aasaan hota hai.

**Header files kyun?** Har module alag, team mein kaam bant sake.

**Pointer kahan hai?** `FILE *file`, `char *getStatus()`, aur `scanf`/`fscanf` mein `&`.

**Data kahan save hota hai?** `.txt` files mein. Database nahi.

**Website aur C kaise judte hain?** C `.js` files likhta hai, website parhti hai. Rasta aik taraf ka hai.

**Program band ho to data?** Files mein rehta hai aur agli dafa load hota hai.

**Data asli hai?** Nahi. Synthetic dataset se simulate hota hai.

**AI kahan hai?** AI Rating: har level ka average seekhta hai aur sab se qareebi level batata hai. "Smart Mashwara" aur shutdown plan rule-based hain.

**Security wale hamle asli hain?** Nahi, farzi hain. Asli network scan nahi hota.

**Settings page ki limits se alarm badalte hain?** Nahi, wo demo page hai. Asli limits menu option 18 se badalti hain.

**Maintenance Mode?** Jis device par kaam In Progress ho, us ke alarm band rehte hain.

**Shutdown plan kaise banta hai?** Loop sab se zyada bijli wala server chunta hai jab tak extra garmi poori na ho.

## 17. Miss ko demo kaise dein

**Pehle se:** program compile karein (section 9) aur demo do dafa practice karein.

1. `start.bat` chalayen. Website aur C window saath saath rakhein.
2. Dono mein live data badalta hua dikhayen.
3. Koi key dabayen, menu aa jayega.
4. Menu se website badlein:

| Menu | Website par |
|---|---|
| `2` server add | Servers page par naya server |
| `16`, phir `1` | Cooling page par fan ruk gaya |
| `7`, phir `FW-01` | Network → Security ka score gir gaya |
| `18` CPU limit kam karein | Kai servers "Warning" |
| `17` report | `backend\report.txt` |

5. Code dikhayen: `struct Server`, menu ka `switch`, `getStatus()` ka `if-else`, `loadData()` ki file handling.
6. Chiller, firewall aur limits wapas theek karein, phir `21`.

## 18. Limitations (sach sach)

- Readings, hamle aur dataset simulated/synthetic hain.
- Website se C ka data add ya badal nahi sakte.
- Settings page demo hai: data sirf browser mein, test alert aur ping farzi.
- Login sirf demo hai, asli security nahi.
- Kuch buttons sirf dikhawe ke hain: time filters (1h, 6h, ...), upar wala search, Quick Access, server detail ke tabs.
- Servers page par rack, OS, location, storage aur uptime, aur network page ke interfaces aur packets farzi hain.
- Limits: 50 servers, 50 devices, 20 volumes, 100 tasks.
- C menu mein naam mein space nahi likh sakte.
- C program sirf Windows par chalta hai.

### Aage kya ho sakta hai

- C mein web server, taake website se add aur remove ho sake
- Asli computer ka CPU aur RAM parhna
- Database, email/SMS alerts, masle ki peshgoi
