#include <stdio.h>
#include <string.h>
#include <time.h>

/* Aik server ki maloomat */
struct Server {
    char name[20];
    char ip[20];
    int cpu;
    int memory;
    int temperature;
    int online;   /* 1 = online, 0 = offline */
};

struct Server servers[50];  /* zyada se zyada 50 servers */
int count = 0;              /* abhi kitne servers hain */

#include "settings.h"

/* File se servers parhna */
void loadData()
{
    FILE *file = fopen("servers.txt", "r");

    if (file == NULL)
        return;

    while (count < 50 && fscanf(file, "%19s %19s %d %d %d %d",
           servers[count].name, servers[count].ip,
           &servers[count].cpu, &servers[count].memory,
           &servers[count].temperature, &servers[count].online) == 6) {
        count++;
    }

    fclose(file);
}

/* Server ki halat maloom karna */
char *getStatus(int i)
{
    if (servers[i].online == 0)
        return "Offline";
    else if (servers[i].cpu >= cpuCritical || servers[i].temperature >= tempCritical)
        return "Critical";
    else if (servers[i].cpu >= cpuWarning || servers[i].temperature >= tempWarning)
        return "Warning";
    else
        return "Online";
}

/* Website ke liye data.js banana */
void writeWebData()
{
    int i;
    FILE *file = fopen("../frontend/js/data.js", "w");

    if (file == NULL) {
        printf("data.js nahi bani! Program backend folder se chalao.\n");
        return;
    }

    fprintf(file, "var servers = [\n");

    for (i = 0; i < count; i++) {
        fprintf(file, "  {name: \"%s\", ip: \"%s\", cpu: %d, memory: %d, ",
                servers[i].name, servers[i].ip,
                servers[i].cpu, servers[i].memory);
        fprintf(file, "temperature: %d, status: \"%s\"},\n",
                servers[i].temperature, getStatus(i));
    }

    fprintf(file, "];\n");
    fclose(file);
}

/* Servers file mein save karna */
void saveData()
{
    int i;
    FILE *file = fopen("servers.txt", "w");

    if (file == NULL) {
        printf("File save nahi hui!\n");
        return;
    }

    for (i = 0; i < count; i++) {
        fprintf(file, "%s %s %d %d %d %d\n",
                servers[i].name, servers[i].ip,
                servers[i].cpu, servers[i].memory,
                servers[i].temperature, servers[i].online);
    }

    fclose(file);
    writeWebData();   /* website ka data bhi update karo */
}

/* User se number lena */
int readNumber()
{
    int number;

    if (scanf("%d", &number) != 1) {
        scanf("%*s");   /* ghalat input hata do */
        return -1;
    }

    return number;
}

/* Aik server ki line dikhana */
void showOne(int i)
{
    printf("%s  %s  CPU:%d%%  RAM:%d%%  Temp:%dC  ",
           servers[i].name, servers[i].ip, servers[i].cpu,
           servers[i].memory, servers[i].temperature);
    printf("%s\n", getStatus(i));
}

void showAll()
{
    int i;

    if (count == 0)
        printf("Koi server nahi hai.\n");

    for (i = 0; i < count; i++)
        showOne(i);
}

/* Naam se server dhoondna. Na mile to -1 */
int findServer(char name[])
{
    int i;

    for (i = 0; i < count; i++) {
        if (strcmp(servers[i].name, name) == 0)
            return i;
    }

    return -1;
}

void addServer()
{
    struct Server s;

    if (count == 50) {
        printf("List full hai.\n");
        return;
    }

    printf("Naam (bina space): ");
    scanf("%19s", s.name);

    if (findServer(s.name) != -1) {
        printf("Ye naam pehle se hai.\n");
        return;
    }

    printf("IP Address: ");
    scanf("%19s", s.ip);
    printf("CPU (0-100): ");
    s.cpu = readNumber();
    printf("RAM (0-100): ");
    s.memory = readNumber();
    printf("Temperature: ");
    s.temperature = readNumber();
    printf("Online? (1 = haan, 0 = nahi): ");
    s.online = readNumber();

    if (s.cpu < 0 || s.cpu > 100 || s.memory < 0 || s.memory > 100 ||
        s.temperature < 0 || s.online < 0 || s.online > 1) {
        printf("Ghalat value, server add nahi hua.\n");
        return;
    }

    servers[count] = s;
    count++;
    saveData();
    printf("Server add ho gaya.\n");
}

void searchServer()
{
    char name[20];
    int i;

    printf("Server ka naam: ");
    scanf("%19s", name);
    i = findServer(name);

    if (i == -1)
        printf("Server nahi mila.\n");
    else
        showOne(i);
}

void deleteServer()
{
    char name[20];
    int i;

    printf("Server ka naam: ");
    scanf("%19s", name);
    i = findServer(name);

    if (i == -1) {
        printf("Server nahi mila.\n");
        return;
    }

    /* baad wale servers ko aik qadam peeche lao */
    for (; i < count - 1; i++)
        servers[i] = servers[i + 1];

    count--;
    saveData();
    printf("Server delete ho gaya.\n");
}

#include "dataset.h"
#include "network.h"
#include "security.h"
#include "storage.h"
#include "power.h"
#include "cooling.h"
#include "maintenance.h"
#include "alarms.h"
#include "reports.h"
#include "sim.h"
#include "live.h"

int main()
{
    int choice;

    srand((unsigned) time(NULL));
    loadSettings();
    loadData();
    loadDevices();
    loadSecurity();
    loadVolumes();
    loadPower();
    loadCooling();
    loadTasks();
    trainModel();
    writeStorageData();
    writeDeviceData();
    writeSecurityData();
    writePowerData();
    writeCoolingData();
    writeSettingsData();
    writeTaskData();
    writeAlarmData();
    writeReportData();
    addPoint();
    writeSimData();
    writeWebData();

    liveMode();   /* program chalte hi data khud banne lagta hai */

    do {
        printf("\n===== CloudGuard =====\n");
        printf("1. Show all servers\n");
        printf("2. Add server\n");
        printf("3. Search server\n");
        printf("4. Delete server\n");
        printf("5. Show network devices\n");
        printf("6. Add network device\n");
        printf("7. Device on/off\n");
        printf("8. Show alarms\n");
        printf("9. Acknowledge alarm\n");
        printf("10. Show storage\n");
        printf("11. Add volume\n");
        printf("12. Change used space\n");
        printf("13. Show power report\n");
        printf("14. Change power limit and rate\n");
        printf("15. Show cooling status\n");
        printf("16. Chiller on/off\n");
        printf("17. Make report\n");
        printf("18. Change settings\n");
        printf("19. Add maintenance task\n");
        printf("20. Change task status\n");
        printf("21. LIVE MODE (dobara chalu karo)\n");
        printf("22. Show network security\n");
        printf("23. Open/close a port\n");
        printf("0. Exit\n");
        printf("Choice: ");
        choice = readNumber();

        if (feof(stdin))
            break;

        switch (choice) {
        case 1: showAll(); break;
        case 2: addServer(); break;
        case 3: searchServer(); break;
        case 4: deleteServer(); break;
        case 5: showDevices(); break;
        case 6: addDevice(); break;
        case 7: changeDevice(); break;
        case 8: showAlarms(); break;
        case 9: acknowledgeAlarm(); break;
        case 10: showVolumes(); break;
        case 11: addVolume(); break;
        case 12: changeUsed(); break;
        case 13: showPower(); break;
        case 14: changePowerSettings(); break;
        case 15: showCooling(); break;
        case 16: changeChiller(); break;
        case 17: makeReport(); break;
        case 18: changeSettings(); writeWebData(); writeStorageData(); break;
        case 19: addTask(); break;
        case 20: changeTask(); break;
        case 21: liveMode(); break;
        case 22: showSecurity(); break;
        case 23: changePort(); break;
        case 0: printf("Allah Hafiz!\n"); break;
        default: printf("Ghalat choice.\n");
        }

        writePowerData();
        writeCoolingData();
        writeSettingsData();
        writeTaskData();
        writeSecurityData();
        writeAlarmData();   /* har kaam ke baad alarms update */
        writeReportData();
        addPoint();
        writeSimData();
    } while (choice != 0);

    return 0;
}
